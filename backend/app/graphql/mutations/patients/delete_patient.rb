module Mutations
  module Patients
    class DeletePatient < BaseMutation
      description "Delete a patient"

      argument :id, ID, required: true

      field :success, Boolean, null: false
      field :errors, [String], null: false

      def resolve(id:)
        patient = Patient.find_by(id: id)

        unless patient
          return {
            success: false,
            errors: ["Patient not found"]
          }
        end

        if patient.destroy
          {
            success: true,
            errors: []
          }
        else
          {
            success: false,
            errors: patient.errors.full_messages
          }
        end
      end
    end
  end
end
