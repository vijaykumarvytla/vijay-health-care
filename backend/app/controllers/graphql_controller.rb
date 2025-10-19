class GraphqlController < ApplicationController
  skip_before_action :authenticate_request

  def execute
    variables = prepare_variables(params[:variables])
    query = params[:query]
    operation_name = params[:operationName]

    # Try to get current_user from token if provided
    current_user_from_token = nil
    if request.headers['Authorization']
      token = request.headers['Authorization'].split(' ').last
      decoded = JsonWebToken.decode(token) rescue nil
      current_user_from_token = User.find_by(id: decoded[:user_id]) if decoded
    end

    context = {
      current_user: current_user_from_token
    }
    result = HealthcarePlatformSchema.execute(query, variables: variables, context: context, operation_name: operation_name)
    render json: result
  rescue StandardError => e
    raise e unless Rails.env.development?
    handle_error_in_development(e)
  end

  private

  def prepare_variables(variables_param)
    case variables_param
    when String
      if variables_param.present?
        JSON.parse(variables_param) || {}
      else
        {}
      end
    when Hash
      variables_param
    when ActionController::Parameters
      variables_param.to_unsafe_hash
    when nil
      {}
    else
      raise ArgumentError, "Unexpected parameter: #{variables_param}"
    end
  end

  def handle_error_in_development(e)
    logger.error e.message
    logger.error e.backtrace.join("\n")

    render json: { errors: [{ message: e.message, backtrace: e.backtrace }], data: {} }, status: 500
  end
end
