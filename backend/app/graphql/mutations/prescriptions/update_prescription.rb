module Mutations
  module Prescriptions
    class UpdatePrescription < BaseMutation
      description "Update an existing prescription"

      argument :id, ID, required: true
      argument :medication_name, String, required: false
      argument :dosage, String, required: false
      argument :frequency, String, required: false
      argument :duration_days, Integer, required: false
      argument :instructions, String, required: false
      argument :status, String, required: false

      field :prescription, Types::PrescriptionType, null: true
      field :errors, [String], null: false

      def resolve(id:, **attributes)
        prescription = Prescription.find_by(id: id)

        unless prescription
          return {
            prescription: nil,
            errors: ["Prescription not found"]
          }
        end

        if prescription.update(attributes.compact)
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
