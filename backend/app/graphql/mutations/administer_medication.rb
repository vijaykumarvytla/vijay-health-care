module Mutations
  class AdministerMedication < BaseMutation
    description "Administer or record a medication"

    field :medication_administration, Types::MedicationAdministrationType, null: true
    field :errors, [String], null: false

    argument :prescription_id, ID, required: true
    argument :patient_id, ID, required: true
    argument :dosage_given, String, required: true
    argument :route, String, required: false
    argument :status, String, required: false
    argument :notes, String, required: false
    argument :refusal_reason, String, required: false

    def resolve(prescription_id:, patient_id:, dosage_given:, route: nil, status: 'administered', notes: nil, refusal_reason: nil)
      current_user = context[:current_user]

      unless current_user&.nurse? || current_user&.doctor?
        return {
          medication_administration: nil,
          errors: ['Only nurses and doctors can administer medications']
        }
      end

      prescription = Prescription.find_by(id: prescription_id)
      unless prescription
        return {
          medication_administration: nil,
          errors: ['Prescription not found']
        }
      end

      # Create medication administration record
      medication_administration = MedicationAdministration.new(
        prescription: prescription,
        patient_id: patient_id,
        administered_by: current_user,
        administered_at: Time.current,
        dosage_given: dosage_given,
        route: route,
        status: status,
        notes: notes,
        refusal_reason: refusal_reason
      )

      if medication_administration.save
        {
          medication_administration: medication_administration,
          errors: []
        }
      else
        {
          medication_administration: nil,
          errors: medication_administration.errors.full_messages
        }
      end
    end
  end
end
