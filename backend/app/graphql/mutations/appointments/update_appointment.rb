module Mutations
  module Appointments
    class UpdateAppointment < BaseMutation
      description "Update an existing appointment"

      # Input arguments
      argument :id, ID, required: true
      argument :patient_id, ID, required: false
      argument :doctor_id, ID, required: false
      argument :scheduled_at, String, required: false
      argument :duration_minutes, Integer, required: false
      argument :status, String, required: false
      argument :appointment_type, String, required: false
      argument :reason, String, required: false
      argument :notes, String, required: false

      field :appointment, Types::AppointmentType, null: true
      field :errors, [String], null: false

      def resolve(id:, **args)
        appointment = Appointment.find(id)

        if appointment.update(**args)
          {
            appointment: appointment,
            errors: []
          }
        else
          {
            appointment: nil,
            errors: appointment.errors.full_messages
          }
        end
      rescue ActiveRecord::RecordNotFound
        {
          appointment: nil,
          errors: ["Appointment not found"]
        }
      end
    end
  end
end
