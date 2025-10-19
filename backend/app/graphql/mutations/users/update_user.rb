module Mutations
  module Users
    class UpdateUser < BaseMutation
      description "Update a user/staff member (Admin only)"

      argument :id, ID, required: true
      argument :email, String, required: false
      argument :password, String, required: false
      argument :first_name, String, required: false
      argument :last_name, String, required: false
      argument :role, String, required: false
      argument :phone_number, String, required: false
      argument :employee_id, String, required: false
      argument :license_number, String, required: false
      argument :department, String, required: false

      field :user, Types::UserType, null: true
      field :errors, [String], null: false

      def resolve(id:, **attributes)
        # Authorization check - only admins can update users
        unless context[:current_user]&.admin?
          return {
            user: nil,
            errors: ["You are not authorized to update users"]
          }
        end

        user = User.find(id)

        # Remove nil values from attributes
        update_attrs = attributes.compact

        # Convert role to lowercase if present
        update_attrs[:role] = update_attrs[:role].downcase if update_attrs[:role]

        # Handle password update
        if update_attrs[:password].present?
          update_attrs[:password_confirmation] = update_attrs[:password]
        else
          update_attrs.delete(:password)
        end

        if user.update(update_attrs)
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
      rescue ActiveRecord::RecordNotFound
        {
          user: nil,
          errors: ["User not found"]
        }
      rescue ArgumentError => e
        {
          user: nil,
          errors: ["Invalid role. Must be one of: receptionist, nurse, lab_technician, pharmacist, doctor, admin"]
        }
      rescue => e
        {
          user: nil,
          errors: ["Failed to update user: #{e.message}"]
        }
      end
    end
  end
end
