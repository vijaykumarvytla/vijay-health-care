module Types
  class MutationType < Types::BaseObject
    description "The mutation root of this schema"

    # Patient mutations
    field :create_patient, mutation: Mutations::Patients::CreatePatient
    field :update_patient, mutation: Mutations::Patients::UpdatePatient
    field :delete_patient, mutation: Mutations::Patients::DeletePatient
    field :transfer_patient, mutation: Mutations::Patients::TransferPatient

    # Appointment mutations
    field :create_appointment, mutation: Mutations::Appointments::CreateAppointment
    field :update_appointment, mutation: Mutations::Appointments::UpdateAppointment
    field :delete_appointment, mutation: Mutations::Appointments::DeleteAppointment

    # Medical record mutations
    field :create_medical_record, mutation: Mutations::MedicalRecords::CreateMedicalRecord
    field :update_medical_record, mutation: Mutations::MedicalRecords::UpdateMedicalRecord
    field :delete_medical_record, mutation: Mutations::MedicalRecords::DeleteMedicalRecord

    # Prescription mutations
    field :create_prescription, mutation: Mutations::Prescriptions::CreatePrescription
    field :update_prescription, mutation: Mutations::Prescriptions::UpdatePrescription
    field :delete_prescription, mutation: Mutations::Prescriptions::DeletePrescription
    field :dispense_prescription, mutation: Mutations::Prescriptions::Dispense

    # Lab tests mutations
    field :order_lab_test, mutation: Mutations::LabTests::OrderLabTest
    field :upload_lab_results, mutation: Mutations::LabTests::UploadResults

    # Medication administration mutations
    field :administer_medication, mutation: Mutations::AdministerMedication

    # Care notes mutations
    field :create_care_note, mutation: Mutations::CareNotes::CreateCareNote

    # Transfer requests mutations
    field :create_transfer_request, mutation: Mutations::TransferRequests::CreateTransferRequest
    field :respond_to_transfer_request, mutation: Mutations::TransferRequests::RespondToTransferRequest

    # User management mutations
    field :create_user, mutation: Mutations::Users::CreateUser
    field :update_user, mutation: Mutations::Users::UpdateUser
    field :deactivate_user, mutation: Mutations::Users::DeactivateUser
  end
end
