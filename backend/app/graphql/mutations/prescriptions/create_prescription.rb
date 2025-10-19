module Mutations
  module Prescriptions
    class CreatePrescription < BaseMutation
      description "Create a new prescription"

      argument :patient_id, ID, required: true
      argument :doctor_id, ID, required: true
      argument :medication_name, String, required: true
      argument :dosage, String, required: true
      argument :frequency, String, required: true
      argument :duration_days, Integer, required: true
      argument :instructions, String, required: false
      argument :prescribed_at, String, required: true

      field :prescription, Types::PrescriptionType, null: true
      field :errors, [String], null: false

      def resolve(**attributes)
        prescription = Prescription.new(
          status: 'pending',
          **attributes
        )

        if prescription.save
          {
            prescription: prescription,
            errors: []
          }
        else
          {
            prescription: nil,
            errors: prescription.errors.full_messages
          }
        end
      end
    end
  end
end
