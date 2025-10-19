module Mutations
  module LabTests
    class OrderLabTest < BaseMutation
      description "Order a lab test for a patient"

      field :lab_test, Types::LabTestType, null: true
      field :errors, [String], null: false

      argument :patient_id, ID, required: true
      argument :test_type, String, required: true
      argument :instructions, String, required: false

      def resolve(patient_id:, test_type:, instructions: nil)
        current_user = context[:current_user]

        unless current_user&.doctor?
          return {
            lab_test: nil,
            errors: ['Only doctors can order lab tests']
          }
        end

        patient = Patient.find_by(id: patient_id)
        unless patient
          return {
            lab_test: nil,
            errors: ['Patient not found']
          }
        end

        lab_test = LabTest.new(
          patient: patient,
          ordered_by: current_user,
          test_type: test_type,
          instructions: instructions,
          ordered_at: Time.current,
          status: :pending
        )

        if lab_test.save
          {
            lab_test: lab_test,
            errors: []
          }
        else
          {
            lab_test: nil,
            errors: lab_test.errors.full_messages
          }
        end
      end
    end
  end
end
