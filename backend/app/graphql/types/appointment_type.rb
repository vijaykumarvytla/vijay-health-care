module Types
  class AppointmentType < Types::BaseObject
    field :id, ID, null: false
    field :patient, Types::PatientType, null: false
    field :doctor, Types::UserType, null: false
    field :created_by, Types::UserType, null: true
    field :scheduled_at, GraphQL::Types::ISO8601DateTime, null: false
    field :duration_minutes, Integer, null: false
    field :end_time, GraphQL::Types::ISO8601DateTime, null: false
    field :status, String, null: false
    field :appointment_type, String, null: true
    field :reason, String, null: true
    field :notes, String, null: true
    field :medical_record, Types::MedicalRecordType, null: true
    field :can_be_modified, Boolean, null: false
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false

    def can_be_modified
      object.can_be_modified?
    end
  end
end
