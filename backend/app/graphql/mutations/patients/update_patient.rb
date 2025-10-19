module Mutations
  module Patients
    class UpdatePatient < BaseMutation
      description "Update an existing patient"

      # Input arguments
      argument :id, ID, required: true
      argument :full_name, String, required: false
      argument :first_name, String, required: false
      argument :last_name, String, required: false
      argument :date_of_birth, String, required: false
      argument :gender, String, required: false
      argument :blood_type, String, required: false
      argument :phone_number, String, required: false
      argument :email, String, required: false
      argument :address, String, required: false
      argument :emergency_contact_name, String, required: false
      argument :emergency_contact_phone, String, required: false
      argument :medical_history, String, required: false
      argument :allergies, String, required: false
      argument :insurance_provider, String, required: false
      argument :insurance_policy_number, String, required: false
      argument :primary_doctor_id, ID, required: false

      field :patient, Types::PatientType, null: true
      field :errors, [String], null: false

      def resolve(id:, **args)
        # Handle full_name by splitting it into first_name and last_name
        if args[:full_name].present?
          names = args[:full_name].strip.split(/\s+/, 2)
          args[:first_name] = names[0]
          # If only one name provided, use "." as placeholder for last name
          args[:last_name] = names[1].present? ? names[1] : "."
          args.delete(:full_name)
        end

        # Convert allergies string to array if present
        if args[:allergies].present?
          args[:allergies] = args[:allergies].split(',').map(&:strip)
        end

        patient = Patient.find(id)

        if patient.update(**args)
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
      rescue ActiveRecord::RecordNotFound
        {
          patient: nil,
          errors: ["Patient not found"]
        }
      end
    end
  end
end
