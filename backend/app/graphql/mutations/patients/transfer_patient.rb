module Mutations
  module Patients
    class TransferPatient < BaseMutation
      description "Transfer a patient to a new primary doctor"

      argument :patient_id, ID, required: true
      argument :new_doctor_id, ID, required: true
      argument :reason, String, required: false

      field :patient, Types::PatientType, null: true
      field :errors, [String], null: false

      def resolve(patient_id:, new_doctor_id:, reason: nil)
        patient = Patient.find_by(id: patient_id)
        new_doctor = User.find_by(id: new_doctor_id)

        unless patient
          return {
            patient: nil,
            errors: ["Patient not found"]
          }
        end

        unless new_doctor
          return {
            patient: nil,
            errors: ["Doctor not found"]
          }
        end

        unless new_doctor.doctor? || new_doctor.admin?
          return {
            patient: nil,
            errors: ["New doctor must have doctor role"]
          }
        end

        old_doctor = patient.primary_doctor
        patient.primary_doctor = new_doctor

        if patient.save
          {
            patient: patient,
            errors: []
          }
        else
          {
            patient: nil,
            errors: patient.errors.full_messages
          }
        end
      end
    end
  end
end
