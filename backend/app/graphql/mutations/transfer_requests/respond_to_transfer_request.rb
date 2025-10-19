module Mutations
  module TransferRequests
    class RespondToTransferRequest < BaseMutation
      description "Accept or reject a transfer request"

      argument :transfer_request_id, ID, required: true
      argument :action, String, required: true  # "accept" or "reject"
      argument :rejection_reason, String, required: false

      field :transfer_request, Types::TransferRequestType, null: true
      field :errors, [String], null: false

      def resolve(transfer_request_id:, action:, rejection_reason: nil)
        transfer_request = TransferRequest.find_by(id: transfer_request_id)
        current_user = context[:current_user]

        unless transfer_request
          return { transfer_request: nil, errors: ["Transfer request not found"] }
        end

        unless current_user
          return { transfer_request: nil, errors: ["You must be logged in"] }
        end

        # Only the receiving doctor can respond
        unless transfer_request.to_doctor_id == current_user.id || current_user.admin?
          return { transfer_request: nil, errors: ["You are not authorized to respond to this transfer request"] }
        end

        unless transfer_request.pending?
          return { transfer_request: nil, errors: ["This transfer request has already been #{transfer_request.status}"] }
        end

        case action.downcase
        when "accept"
          # Transfer all upcoming appointments for this patient from the requesting doctor to the receiving doctor
          upcoming_appointments = Appointment.where(
            patient_id: transfer_request.patient_id,
            doctor_id: transfer_request.from_doctor_id
          ).where('scheduled_at > ?', Time.current)

          # Filter to only scheduled and confirmed appointments
          upcoming_appointments = upcoming_appointments.select { |apt| apt.scheduled? || apt.confirmed? }

          # Transfer all appointments in a transaction
          begin
            ActiveRecord::Base.transaction do
              upcoming_appointments.each do |appointment|
                appointment.update!(doctor_id: transfer_request.to_doctor_id)
              end
              transfer_request.update!(status: :accepted)
            end
            { transfer_request: transfer_request, errors: [] }
          rescue StandardError => e
            { transfer_request: nil, errors: ["Failed to transfer appointments: #{e.message}"] }
          end
        when "reject"
          transfer_request.status = :rejected
          transfer_request.rejection_reason = rejection_reason
          if transfer_request.save
            { transfer_request: transfer_request, errors: [] }
          else
            { transfer_request: nil, errors: transfer_request.errors.full_messages }
          end
        else
          { transfer_request: nil, errors: ["Invalid action. Must be 'accept' or 'reject'"] }
        end
      end
    end
  end
end
