module Types
  class MedicalRecordType < Types::BaseObject
    field :id, ID, null: false
    field :patient, Types::PatientType, null: false
    field :doctor, Types::UserType, null: false
    field :appointment, Types::AppointmentType, null: true
    field :diagnosis, String, null: true
    field :symptoms, String, null: true
    field :treatment_plan, String, null: true
    field :notes, String, null: true
    field :vitals, GraphQL::Types::JSON, null: true
    field :record_date, GraphQL::Types::ISO8601DateTime, null: false
    field :prescriptions, [Types::PrescriptionType], null: false
    field :documents, [Types::FileType], null: false
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false

    # Vital sign fields
    field :blood_pressure, String, null: true
    field :heart_rate, Integer, null: true
    field :temperature, Float, null: true

    def documents
      object.documents.map do |file|
        {
          filename: file.filename.to_s,
          url: Rails.application.routes.url_helpers.rails_blob_path(file, only_path: true),
          content_type: file.content_type,
          byte_size: file.byte_size
        }
      end
    end
  end
end
