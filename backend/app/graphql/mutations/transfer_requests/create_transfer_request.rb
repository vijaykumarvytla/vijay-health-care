module Mutations
  module TransferRequests
    class CreateTransferRequest < BaseMutation
      description "Request to transfer a patient to another doctor"

      argument :patient_id, ID, required: true
      argument :to_doctor_id, ID, required: true
      argument :reason, String, required: false

      field :transfer_request, Types::TransferRequestType, null: true
      field :errors, [String], null: false

      def resolve(patient_id:, to_doctor_id:, reason: nil)
        patient = Patient.find_by(id: patient_id)
        to_doctor = User.find_by(id: to_doctor_id)
        from_doctor = context[:current_user]

        unless patient
          return { transfer_request: nil, errors: ["Patient not found"] }
        end

        unless to_doctor
          return { transfer_request: nil, errors: ["Doctor not found"] }
        end

        unless from_doctor
          return { transfer_request: nil, errors: ["You must be logged in"] }
        end

        # Check if there's already a pending request
        existing_request = TransferRequest.find_by(
          patient_id: patient_id,
          to_doctor_id: to_doctor_id,
          status: :pending
        )

        if existing_request
          return { transfer_request: nil, errors: ["A pending transfer request already exists for this patient"] }
        end

        transfer_request = TransferRequest.new(
          patient: patient,
          from_doctor: from_doctor,
          to_doctor: to_doctor,
          reason: reason,
          status: :pending
        )

        if transfer_request.save
          { transfer_request: transfer_request, errors: [] }
        else
          { transfer_request: nil, errors: transfer_request.errors.full_messages }
        end
      end
    end
  end
end
