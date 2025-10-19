module Types
  class QueryType < Types::BaseObject
    description "The query root of this schema"

    # Current user query
    field :current_user, Types::UserType, null: true,
      description: "Get the currently authenticated user"

    def current_user
      context[:current_user]
    end

    # Users queries
    field :users, [Types::UserType], null: false do
      argument :role, String, required: false
      description "Get all users, optionally filtered by role"
    end

    def users(role: nil)
      scope = User.all
      scope = scope.where(role: role) if role
      scope
    end

    # Patients queries
    field :patients, [Types::PatientType], null: false,
      description: "Get all patients"

    def patients
      current_user = context[:current_user]

      # If user is a doctor, only show patients they have appointments with
      if current_user&.doctor?
        Patient.joins(:appointments).where(appointments: { doctor_id: current_user.id }).distinct
      else
        # Admin, receptionist, and other roles can see all patients
        Patient.all
      end
    end

    field :patient, Types::PatientType, null: true do
      argument :id, ID, required: true
      description "Get a specific patient by ID"
    end

    def patient(id:)
      Patient.find_by(id: id)
    end

    # Appointments queries
    field :appointments, [Types::AppointmentType], null: false do
      argument :doctor_id, ID, required: false
      argument :patient_id, ID, required: false
      argument :today, Boolean, required: false
      argument :upcoming, Boolean, required: false
      argument :limit, Integer, required: false
      description "Get appointments with optional filters"
    end

    def appointments(doctor_id: nil, patient_id: nil, today: false, upcoming: false, limit: nil)
      scope = Appointment.all

      scope = scope.for_doctor(doctor_id) if doctor_id
      scope = scope.for_patient(patient_id) if patient_id

      if today
        scope = scope.where('DATE(scheduled_at) = ?', Date.today)
      elsif upcoming
        scope = scope.where('scheduled_at > ?', Time.current)
                     .where(status: [:scheduled, :confirmed])
                     .order(scheduled_at: :asc)
      end

      scope = scope.limit(limit) if limit
      scope
    end

    field :appointment, Types::AppointmentType, null: true do
      argument :id, ID, required: true
      description "Get a specific appointment by ID"
    end

    def appointment(id:)
      Appointment.find_by(id: id)
    end

    # Medical records queries
    field :medical_records, [Types::MedicalRecordType], null: false do
      argument :doctor_id, ID, required: false
      argument :patient_id, ID, required: false
      argument :limit, Integer, required: false
      description "Get medical records with optional filters"
    end

    def medical_records(doctor_id: nil, patient_id: nil, limit: nil)
      scope = MedicalRecord.all.order(record_date: :desc)

      scope = scope.where(doctor_id: doctor_id) if doctor_id
      scope = scope.where(patient_id: patient_id) if patient_id
      scope = scope.limit(limit) if limit

      scope
    end

    field :medical_record, Types::MedicalRecordType, null: true do
      argument :id, ID, required: true
      description "Get a specific medical record by ID"
    end

    def medical_record(id:)
      MedicalRecord.find_by(id: id)
    end

    # Prescriptions queries
    field :prescriptions, [Types::PrescriptionType], null: false do
      argument :patient_id, ID, required: false
      argument :doctor_id, ID, required: false
      argument :status, String, required: false
      argument :limit, Integer, required: false
      description "Get prescriptions with optional filters"
    end

    def prescriptions(patient_id: nil, doctor_id: nil, status: nil, limit: nil)
      scope = Prescription.all.order(prescribed_at: :desc)

      scope = scope.where(patient_id: patient_id) if patient_id
      scope = scope.where(doctor_id: doctor_id) if doctor_id
      scope = scope.where(status: status) if status
      scope = scope.limit(limit) if limit

      scope
    end

    field :prescription, Types::PrescriptionType, null: true do
      argument :id, ID, required: true
      description "Get a specific prescription by ID"
    end

    def prescription(id:)
      Prescription.find_by(id: id)
    end

    # Today's prescriptions for patients with appointments
    field :todays_prescriptions, [Types::PrescriptionType], null: false,
      description: "Get active prescriptions for today's appointments"

    def todays_prescriptions
      # Get today's appointments
      today_start = Time.current.beginning_of_day
      today_end = Time.current.end_of_day

      # Find patients with appointments today
      patient_ids = Appointment.where(scheduled_at: today_start..today_end).pluck(:patient_id).uniq

      # Get their active prescriptions
      Prescription.where(patient_id: patient_ids)
                  .where(status: [:pending, :dispensed])
                  .order(prescribed_at: :desc)
    end

    # Lab tests queries
    field :lab_tests, [Types::LabTestType], null: false do
      argument :ordered_by, ID, required: false
      argument :patient_id, ID, required: false
      argument :status, String, required: false
      argument :limit, Integer, required: false
      description "Get lab tests with optional filters"
    end

    def lab_tests(ordered_by: nil, patient_id: nil, status: nil, limit: nil)
      scope = LabTest.all.order(ordered_at: :desc)

      scope = scope.where(ordered_by_id: ordered_by) if ordered_by
      scope = scope.where(patient_id: patient_id) if patient_id
      scope = scope.where(status: status) if status
      scope = scope.limit(limit) if limit

      scope
    end

    field :lab_test, Types::LabTestType, null: true do
      argument :id, ID, required: true
      description "Get a specific lab test by ID"
    end

    def lab_test(id:)
      LabTest.find_by(id: id)
    end

    # Care notes queries
    field :care_notes, [Types::CareNoteType], null: false do
      argument :patient_id, ID, required: false
      argument :category, String, required: false
      argument :priority, String, required: false
      argument :flagged, Boolean, required: false
      argument :today_only, Boolean, required: false
      argument :limit, Integer, required: false
      description "Get care notes with optional filters"
    end

    def care_notes(patient_id: nil, category: nil, priority: nil, flagged: nil, today_only: false, limit: nil)
      scope = CareNote.all.order(created_at: :desc)

      scope = scope.where(patient_id: patient_id) if patient_id
      scope = scope.where(category: category) if category
      scope = scope.where(priority: priority) if priority
      scope = scope.where(flagged_for_next_shift: true) if flagged
      scope = scope.today if today_only
      scope = scope.limit(limit) if limit

      scope
    end

    # Transfer requests queries
    field :transfer_requests, [Types::TransferRequestType], null: false do
      argument :status, String, required: false
      argument :to_doctor_id, ID, required: false
      argument :from_doctor_id, ID, required: false
      description "Get transfer requests with optional filters"
    end

    def transfer_requests(status: nil, to_doctor_id: nil, from_doctor_id: nil)
      scope = TransferRequest.all.order(created_at: :desc)
      scope = scope.where(status: status) if status
      scope = scope.where(to_doctor_id: to_doctor_id) if to_doctor_id
      scope = scope.where(from_doctor_id: from_doctor_id) if from_doctor_id
      scope
    end

    field :pending_transfer_requests, [Types::TransferRequestType], null: false,
      description: "Get pending transfer requests for current doctor"

    def pending_transfer_requests
      current_user = context[:current_user]
      return [] unless current_user
      TransferRequest.pending_for_doctor(current_user.id)
    end
  end
end
