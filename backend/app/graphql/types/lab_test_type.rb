module Types
  class LabTestType < Types::BaseObject
    field :id, ID, null: false
    field :patient, Types::PatientType, null: false
    field :ordered_by, Types::UserType, null: false
    field :technician, Types::UserType, null: true
    field :test_type, String, null: false
    field :status, String, null: false
    field :instructions, String, null: true
    field :results, GraphQL::Types::JSON, null: true
    field :notes, String, null: true
    field :ordered_at, GraphQL::Types::ISO8601DateTime, null: false
    field :completed_at, GraphQL::Types::ISO8601DateTime, null: true
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false

    # File attachments
    field :result_files, [Types::FileType], null: false

    def result_files
      object.result_files.map do |file|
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
