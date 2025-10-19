module Mutations
  module Prescriptions
    class Dispense < BaseMutation
      description "Dispense a prescription (Pharmacist only)"

      argument :prescription_id, ID, required: true

      field :prescription, Types::PrescriptionType, null: true
      field :errors, [String], null: false

      def resolve(prescription_id:)
        prescription = Prescription.find(prescription_id)

        # Authorization check
        unless context[:current_user]&.can_dispense_medication?
          return {
            prescription: nil,
            errors: ["You are not authorized to dispense medications"]
          }
        end

        # Authorize with Pundit
        authorize prescription, :dispense?

        if prescription.dispense(pharmacist: context[:current_user])
          {
            prescription: prescription.reload,
            errors: []
          }
        else
          {
            prescription: nil,
            errors: prescription.errors.full_messages
          }
        end
      rescue Pundit::NotAuthorizedError
        {
          prescription: nil,
          errors: ["You are not authorized to perform this action"]
        }
      end

      private

      def authorize(record, query)
        policy = PrescriptionPolicy.new(context[:current_user], record)
        raise Pundit::NotAuthorizedError unless policy.public_send(query)
      end
    end
  end
end
