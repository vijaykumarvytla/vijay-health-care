module Mutations
  module MedicalRecords
    class CreateMedicalRecord < BaseMutation
      description "Create a new medical record"

      argument :patient_id, ID, required: true
      argument :doctor_id, ID, required: true
      argument :record_date, String, required: true
      argument :symptoms, String, required: false
      argument :diagnosis, String, required: false
      argument :treatment_plan, String, required: false
      argument :notes, String, required: false
      argument :vitals, GraphQL::Types::JSON, required: false

      field :medical_record, Types::MedicalRecordType, null: true
      field :errors, [String], null: false

      def resolve(**attributes)
        medical_record = MedicalRecord.new(**attributes)

        if medical_record.save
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
