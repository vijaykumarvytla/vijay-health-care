module Mutations
  module Appointments
    class CreateAppointment < BaseMutation
      description "Create a new appointment"

      # Input arguments
      argument :patient_id, ID, required: true
      argument :doctor_id, ID, required: true
      argument :scheduled_at, String, required: true
      argument :duration_minutes, Integer, required: false
      argument :status, String, required: false
      argument :appointment_type, String, required: false
      argument :reason, String, required: false
      argument :notes, String, required: false

      field :appointment, Types::AppointmentType, null: true
      field :errors, [String], null: false

      def resolve(**args)
        appointment = Appointment.new(**args)

        if appointment.save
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
      end
    end
  end
end
