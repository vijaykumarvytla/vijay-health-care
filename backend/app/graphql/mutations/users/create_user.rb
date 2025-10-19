module Mutations
  module Users
    class CreateUser < BaseMutation
      description "Create a new user/staff member (Admin only)"

      argument :email, String, required: true
      argument :password, String, required: true
      argument :first_name, String, required: true
      argument :last_name, String, required: true
      argument :role, String, required: true
      argument :phone_number, String, required: false
      argument :employee_id, String, required: false
      argument :license_number, String, required: false
      argument :department, String, required: false

      field :user, Types::UserType, null: true
      field :errors, [String], null: false

      def resolve(email:, password:, first_name:, last_name:, role:,
                  phone_number: nil, employee_id: nil, license_number: nil, department: nil)

        # Authorization check - only admins can create users
        unless context[:current_user]&.admin?
          return {
            user: nil,
            errors: ["You are not authorized to create users"]
          }
        end

        # Create new user
        user = User.new(
          email: email,
          password: password,
          password_confirmation: password,
          first_name: first_name,
          last_name: last_name,
          role: role.downcase,
          phone_number: phone_number,
          employee_id: employee_id,
          license_number: license_number,
          department: department,
          active: true
        )

        if user.save
          {
            user: user,
            errors: []
          }
        else
          {
            user: nil,
            errors: user.errors.full_messages
          }
        end
      rescue ArgumentError => e
        {
          user: nil,
          errors: ["Invalid role: #{role}. Must be one of: receptionist, nurse, lab_technician, pharmacist, doctor, admin"]
        }
      rescue => e
        {
          user: nil,
          errors: ["Failed to create user: #{e.message}"]
        }
      end
    end
  end
end
