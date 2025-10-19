module Types
  class CareNoteType < Types::BaseObject
    field :id, ID, null: false
    field :patient, Types::PatientType, null: false
    field :created_by, Types::UserType, null: false
    field :note_type, String, null: false
    field :category, String, null: true
    field :content, String, null: false
    field :priority, String, null: false
    field :shift, String, null: true
    field :flagged_for_next_shift, Boolean, null: false
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false
    field :updated_at, GraphQL::Types::ISO8601DateTime, null: false
  end
end
