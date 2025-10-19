module Mutations
  module MedicalRecords
    class UpdateMedicalRecord < BaseMutation
      description "Update an existing medical record"

      argument :id, ID, required: true
      argument :record_date, String, required: false
      argument :symptoms, String, required: false
      argument :diagnosis, String, required: false
      argument :treatment_plan, String, required: false
      argument :notes, String, required: false
      argument :vitals, GraphQL::Types::JSON, required: false

      field :medical_record, Types::MedicalRecordType, null: true
      field :errors, [String], null: false

      def resolve(id:, **attributes)
        medical_record = MedicalRecord.find_by(id: id)

        unless medical_record
          return {
            medical_record: nil,
            errors: ["Medical record not found"]
          }
        end

        if medical_record.update(attributes.compact)
          {
            medical_record: medical_record,
            errors: []
          }
        else
          {
            medical_record: nil,
            errors: medical_record.errors.full_messages
          }
        end
      end
    end
  end
end
