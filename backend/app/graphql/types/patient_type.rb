module Types
  class PatientType < Types::BaseObject
    field :id, ID, null: false
    field :patient_id, String, null: false
    field :first_name, String, null: false
    field :last_name, String, null: false
    field :full_name, String, null: false
    field :date_of_birth, GraphQL::Types::ISO8601Date, null: false
    field :age, Integer, null: true
    field :gender, String, null: true
    field :blood_type, String, null: true
    field :phone_number, String, null: true
    field :email, String, null: true
    field :address, String, null: true
    field :emergency_contact_name, String, null: true
    field :emergency_contact_phone, String, null: true
    field :insurance_provider, String, null: true
    field :insurance_policy_number, String, null: true
    field :allergies, [String], null: false
    field :medical_history, String, null: true
    field :active, Boolean, null: false
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false

    # Associations
    field :primary_doctor, Types::UserType, null: true
    field :appointments, [Types::AppointmentType], null: false
    field :medical_records, [Types::MedicalRecordType], null: false
    field :prescriptions, [Types::PrescriptionType], null: false
    field :lab_tests, [Types::LabTestType], null: false
    field :active_prescriptions, [Types::PrescriptionType], null: false
    field :latest_medical_record, Types::MedicalRecordType, null: true
  end
end
