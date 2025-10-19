class ApplicationController < ActionController::API
  before_action :authenticate_request
  attr_reader :current_user

  include Pundit::Authorization

  rescue_from Pundit::NotAuthorizedError, with: :user_not_authorized

  private

  def authenticate_request
    header = request.headers['Authorization']
    token = header.split(' ').last if header

    if token
      decoded = JsonWebToken.decode(token)

      if decoded
        @current_user = User.find_by(id: decoded[:user_id])

        unless @current_user && @current_user.active?
          render json: { error: 'Unauthorized' }, status: :unauthorized
        end
      else
        render json: { error: 'Invalid token' }, status: :unauthorized
      end
    else
      render json: { error: 'Missing token' }, status: :unauthorized
    end
  end

  def user_not_authorized
    render json: { error: 'You are not authorized to perform this action' }, status: :forbidden
  end
end
