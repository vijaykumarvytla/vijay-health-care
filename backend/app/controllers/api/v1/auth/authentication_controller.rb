module Api
  module V1
    module Auth
      class AuthenticationController < ApplicationController
      skip_before_action :authenticate_request, only: [:login, :refresh]

      # POST /api/v1/auth/login
      def login
        user = User.find_by(email: params[:email])

        if user&.valid_password?(params[:password])
          if user.active?
            token = JsonWebToken.encode(user_id: user.id)
            refresh_token = JsonWebToken.encode({ user_id: user.id }, 7.days.from_now)

            render json: {
              token: token,
              refresh_token: refresh_token,
              exp: 24.hours.from_now.to_i,
              user: user_data(user)
            }, status: :ok
          else
            render json: { error: 'User account is inactive' }, status: :unauthorized
          end
        else
          render json: { error: 'Invalid email or password' }, status: :unauthorized
        end
      end

      # POST /api/v1/auth/refresh
      def refresh
        refresh_token = request.headers['Refresh-Token']

        if refresh_token
          decoded = JsonWebToken.decode(refresh_token)

          if decoded
            user = User.find_by(id: decoded[:user_id])

            if user && user.active?
              new_token = JsonWebToken.encode(user_id: user.id)

              render json: {
                token: new_token,
                exp: 24.hours.from_now.to_i,
                user: user_data(user)
              }, status: :ok
            else
              render json: { error: 'Invalid refresh token' }, status: :unauthorized
            end
          else
            render json: { error: 'Invalid refresh token' }, status: :unauthorized
          end
        else
          render json: { error: 'Refresh token not provided' }, status: :unauthorized
        end
      end

      # GET /api/v1/auth/me
      def me
        render json: user_data(current_user), status: :ok
      end

      private

      def user_data(user)
        {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          full_name: user.full_name,
          role: user.role,
          employee_id: user.employee_id,
          department: user.department,
          phone_number: user.phone_number,
          can_access_patient_records: user.can_access_patient_records?,
          can_prescribe: user.can_prescribe?,
          can_order_lab_tests: user.can_order_lab_tests?,
          can_dispense_medication: user.can_dispense_medication?,
          can_manage_appointments: user.can_manage_appointments?,
          can_complete_lab_tests: user.can_complete_lab_tests?
        }
      end
      end
    end
  end
end
