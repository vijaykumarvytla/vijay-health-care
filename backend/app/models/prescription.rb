class Prescription < ApplicationRecord
  # Associations
  belongs_to :patient
  belongs_to :doctor, class_name: 'User'
  belongs_to :medical_record, optional: true
  belongs_to :dispensed_by, class_name: 'User', optional: true
  has_many :medication_administrations, dependent: :destroy

  # Enums
  enum status: {
    pending: 0,
    dispensed: 1,
    completed: 2,
    cancelled: 3
  }

  # Validations
  validates :patient, :doctor, :medication_name, :dosage, :frequency, :prescribed_at, presence: true
  validate :doctor_must_be_authorized
  validate :dispenser_must_be_pharmacist, if: :dispensed_by

  # Scopes
  scope :pending_prescriptions, -> { where(status: :pending) }
  scope :active, -> { where(status: [:pending, :dispensed]) }
  scope :for_patient, ->(patient_id) { where(patient_id: patient_id) }
  scope :recent, -> { order(prescribed_at: :desc) }

  # Methods
  def dispense(pharmacist:)
    return false unless pharmacist.can_dispense_medication?

    update(
      status: :dispensed,
      dispensed_by: pharmacist,
      dispensed_at: Time.current
    )
  end

  def days_remaining
    return 0 unless dispensed_at && duration_days

    end_date = dispensed_at + duration_days.days
    (end_date.to_date - Date.today).to_i
  end

  def active?
    (pending? || dispensed?) && (duration_days.nil? || days_remaining > 0)
  end

  private

  def doctor_must_be_authorized
    if doctor && !doctor.can_prescribe?
      errors.add(:doctor, 'is not authorized to prescribe medication')
    end
  end

  def dispenser_must_be_pharmacist
    if dispensed_by && !dispensed_by.can_dispense_medication?
      errors.add(:dispensed_by, 'must be a pharmacist')
    end
  end
end
