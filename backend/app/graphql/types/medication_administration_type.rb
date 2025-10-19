module Types
  class MedicationAdministrationType < Types::BaseObject
    field :id, ID, null: false
    field :prescription, Types::PrescriptionType, null: false
    field :patient, Types::PatientType, null: false
    field :administered_by, Types::UserType, null: false
    field :administered_at, GraphQL::Types::ISO8601DateTime, null: false
    field :dosage_given, String, null: false
    field :route, String, null: true
    field :status, String, null: false
    field :notes, String, null: true
    field :refusal_reason, String, null: true
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false
    field :updated_at, GraphQL::Types::ISO8601DateTime, null: false
  end
end
