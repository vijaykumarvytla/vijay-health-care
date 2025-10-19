module Mutations
  module MedicalRecords
    class DeleteMedicalRecord < BaseMutation
      description "Delete a medical record"

      argument :id, ID, required: true

      field :success, Boolean, null: false
      field :errors, [String], null: false

      def resolve(id:)
        medical_record = MedicalRecord.find_by(id: id)

        unless medical_record
          return {
            success: false,
            errors: ["Medical record not found"]
          }
        end

        if medical_record.destroy
          {
            success: true,
            errors: []
          }
        else
          {
            success: false,
            errors: medical_record.errors.full_messages
          }
        end
      end
    end
  end
end
