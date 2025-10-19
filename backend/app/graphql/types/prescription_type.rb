module Types
  class PrescriptionType < Types::BaseObject
    field :id, ID, null: false
    field :patient, Types::PatientType, null: false
    field :doctor, Types::UserType, null: false
    field :medical_record, Types::MedicalRecordType, null: true
    field :medication_name, String, null: false
    field :dosage, String, null: false
    field :frequency, String, null: false
    field :duration_days, Integer, null: true
    field :instructions, String, null: true
    field :status, String, null: false
    field :prescribed_at, GraphQL::Types::ISO8601DateTime, null: false
    field :dispensed_at, GraphQL::Types::ISO8601DateTime, null: true
    field :dispensed_by, Types::UserType, null: true
    field :days_remaining, Integer, null: true
    field :active, Boolean, null: false
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false
    field :medication_administrations, [Types::MedicationAdministrationType], null: true

    def active
      object.active?
    end
  end
end
