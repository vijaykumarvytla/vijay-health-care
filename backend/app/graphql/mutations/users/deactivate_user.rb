module Mutations
  module Users
    class DeactivateUser < BaseMutation
      description "Deactivate or reactivate a user/staff member (Admin only)"

      argument :id, ID, required: true

      field :user, Types::UserType, null: true
      field :errors, [String], null: false

      def resolve(id:)
        # Authorization check - only admins can deactivate users
        unless context[:current_user]&.admin?
          return {
            user: nil,
            errors: ["You are not authorized to deactivate users"]
          }
        end

        user = User.find(id)

        # Toggle active status
        new_status = !user.active

        if user.update(active: new_status)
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
      rescue => e
        {
          user: nil,
          errors: ["Failed to update user status: #{e.message}"]
        }
      end
    end
  end
end
