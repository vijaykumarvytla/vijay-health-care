module Mutations
  module Prescriptions
    class DeletePrescription < BaseMutation
      description "Delete a prescription"

      argument :id, ID, required: true

      field :success, Boolean, null: false
      field :errors, [String], null: false

      def resolve(id:)
        prescription = Prescription.find_by(id: id)

        unless prescription
          return {
            success: false,
            errors: ["Prescription not found"]
          }
        end

        if prescription.destroy
          {
            success: true,
            errors: []
          }
        else
          {
            success: false,
            errors: prescription.errors.full_messages
          }
        end
      end
    end
  end
end
