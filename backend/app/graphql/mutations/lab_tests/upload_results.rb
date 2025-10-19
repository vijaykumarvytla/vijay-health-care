module Mutations
  module LabTests
    class UploadResults < BaseMutation
      description "Upload lab test results (Lab Technician only)"

      argument :lab_test_id, ID, required: true
      argument :results_data, GraphQL::Types::JSON, required: false
      argument :notes, String, required: false
      argument :file_data, String, required: false  # Base64 encoded file
      argument :filename, String, required: false

      field :lab_test, Types::LabTestType, null: true
      field :errors, [String], null: false

      def resolve(lab_test_id:, results_data: nil, notes: nil, file_data: nil, filename: nil)
        lab_test = LabTest.find(lab_test_id)

        # Authorization check
        unless context[:current_user]&.can_complete_lab_tests?
          return {
            lab_test: nil,
            errors: ["You are not authorized to upload lab results"]
          }
        end

        # Authorize with Pundit
        authorize lab_test, :upload_results?

        # Handle file upload if provided
        files_to_attach = []
        if file_data.present? && filename.present?
          begin
            decoded_file = Base64.decode64(file_data)
            files_to_attach << {
              io: StringIO.new(decoded_file),
              filename: filename
            }
          rescue => e
            return {
              lab_test: nil,
              errors: ["File upload error: #{e.message}"]
            }
          end
        end

        # Use results_data if provided, otherwise create default
        data_to_save = results_data || { notes: notes, uploaded_at: Time.current.iso8601 }

        if lab_test.complete_test(
          technician: context[:current_user],
          results_data: data_to_save,
          files: files_to_attach
        )
          lab_test.update(notes: notes) if notes.present?

          {
            lab_test: lab_test.reload,
            errors: []
          }
        else
          {
            lab_test: nil,
            errors: lab_test.errors.full_messages
          }
        end
      rescue Pundit::NotAuthorizedError
        {
          lab_test: nil,
          errors: ["You are not authorized to perform this action"]
        }
      end

      private

      def authorize(record, query)
        policy = LabTestPolicy.new(context[:current_user], record)
        raise Pundit::NotAuthorizedError unless policy.public_send(query)
      end
    end
  end
end
