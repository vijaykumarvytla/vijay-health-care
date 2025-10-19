module Mutations
  module Appointments
    class DeleteAppointment < BaseMutation
      description "Delete an appointment"

      argument :id, ID, required: true

      field :success, Boolean, null: false
      field :errors, [String], null: false

      def resolve(id:)
        appointment = Appointment.find_by(id: id)

        unless appointment
          return {
            success: false,
            errors: ["Appointment not found"]
          }
        end

        if appointment.destroy
          {
            success: true,
            errors: []
          }
        else
          {
            success: false,
            errors: appointment.errors.full_messages
          }
        end
      end
    end
  end
end
