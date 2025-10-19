module Types
  class TransferRequestType < Types::BaseObject
    field :id, ID, null: false
    field :patient, Types::PatientType, null: false
    field :from_doctor, Types::UserType, null: false
    field :to_doctor, Types::UserType, null: false
    field :status, String, null: false
    field :reason, String, null: true
    field :rejection_reason, String, null: true
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false
    field :updated_at, GraphQL::Types::ISO8601DateTime, null: false

    # Custom resolver to ensure status is always returned as a string
    def status
      object.status.to_s
    end
  end
end
