module Mutations
  module CareNotes
    class CreateCareNote < BaseMutation
      description "Create a new care note"

      field :care_note, Types::CareNoteType, null: true
      field :errors, [String], null: false

      argument :patient_id, ID, required: true
      argument :note_type, String, required: false
      argument :category, String, required: false
      argument :content, String, required: true
      argument :priority, String, required: false
      argument :flagged_for_next_shift, Boolean, required: false

      def resolve(patient_id:, content:, note_type: 'observation', category: nil, priority: 'routine', flagged_for_next_shift: false)
        current_user = context[:current_user]

        unless current_user
          return {
            care_note: nil,
            errors: ['You must be logged in to create care notes']
          }
        end

        patient = Patient.find_by(id: patient_id)
        unless patient
          return {
            care_note: nil,
            errors: ['Patient not found']
          }
        end

        care_note = CareNote.new(
          patient: patient,
          created_by: current_user,
          note_type: note_type,
          category: category,
          content: content,
          priority: priority,
          flagged_for_next_shift: flagged_for_next_shift
        )

        if care_note.save
          {
            care_note: care_note,
            errors: []
          }
        else
          {
            care_note: nil,
            errors: care_note.errors.full_messages
          }
        end
      end
    end
  end
end
