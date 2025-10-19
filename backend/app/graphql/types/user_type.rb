module Types
  class UserType < Types::BaseObject
    field :id, ID, null: false
    field :email, String, null: false
    field :first_name, String, null: false
    field :last_name, String, null: false
    field :full_name, String, null: false
    field :phone_number, String, null: true
    field :role, String, null: false
    field :active, Boolean, null: false
    field :employee_id, String, null: true
    field :license_number, String, null: true
    field :department, String, null: true
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false
    field :updated_at, GraphQL::Types::ISO8601DateTime, null: false

    # Permissions
    field :can_access_patient_records, Boolean, null: false
    field :can_prescribe, Boolean, null: false
    field :can_order_lab_tests, Boolean, null: false
    field :can_dispense_medication, Boolean, null: false
    field :can_manage_appointments, Boolean, null: false
    field :can_complete_lab_tests, Boolean, null: false

    def can_access_patient_records
      object.can_access_patient_records?
    end

    def can_prescribe
      object.can_prescribe?
    end

    def can_order_lab_tests
      object.can_order_lab_tests?
    end

    def can_dispense_medication
      object.can_dispense_medication?
    end

    def can_manage_appointments
      object.can_manage_appointments?
    end

    def can_complete_lab_tests
      object.can_complete_lab_tests?
    end
  end
end
