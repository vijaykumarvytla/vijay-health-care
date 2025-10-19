class Appointment < ApplicationRecord
  # Associations
  belongs_to :patient
  belongs_to :doctor, class_name: 'User'
  belongs_to :created_by, class_name: 'User', optional: true
  has_one :medical_record, dependent: :nullify

  # Enums
  enum status: {
    scheduled: 0,
    confirmed: 1,
    in_progress: 2,
    completed: 3,
    cancelled: 4,
    no_show: 5
  }

  # Validations
  validates :scheduled_at, :doctor, :patient, presence: true
  validates :duration_minutes, numericality: { greater_than: 0 }
  validate :doctor_must_be_doctor_role
  validate :no_scheduling_conflicts

  # Scopes
  scope :upcoming, -> { where('scheduled_at > ?', Time.current).order(:scheduled_at) }
  scope :past, -> { where('scheduled_at <= ?', Time.current).order(scheduled_at: :desc) }
  scope :today, -> { where(scheduled_at: Time.current.beginning_of_day..Time.current.end_of_day) }
  scope :for_doctor, ->(doctor_id) { where(doctor_id: doctor_id) }
  scope :for_patient, ->(patient_id) { where(patient_id: patient_id) }

  # Methods
  def end_time
    scheduled_at + duration_minutes.minutes
  end

  def can_be_modified?
    scheduled? || confirmed?
  end

  def conflicts_with?(other_appointment)
    return false if other_appointment == self
    return false if doctor_id != other_appointment.doctor_id

    (scheduled_at < other_appointment.end_time) && (end_time > other_appointment.scheduled_at)
  end

  private

  def doctor_must_be_doctor_role
    if doctor && !doctor.doctor? && !doctor.admin?
      errors.add(:doctor, 'must have doctor role')
    end
  end

  def no_scheduling_conflicts
    return unless doctor && scheduled_at && duration_minutes

    # Find conflicting appointments for the same doctor
    conflicting = Appointment.for_doctor(doctor_id)
                            .where.not(id: id)
                            .where(status: [:scheduled, :confirmed, :in_progress])
                            .select { |apt| conflicts_with?(apt) }

    if conflicting.any?
      errors.add(:scheduled_at, 'conflicts with another appointment')
    end
  end
end
