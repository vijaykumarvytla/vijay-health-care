class TransferRequest < ApplicationRecord
  # Associations
  belongs_to :patient
  belongs_to :from_doctor, class_name: 'User'
  belongs_to :to_doctor, class_name: 'User'

  # Enums
  enum status: {
    pending: 0,
    accepted: 1,
    rejected: 2,
    cancelled: 3
  }

  # Validations
  validates :patient, :from_doctor, :to_doctor, :status, presence: true
  validate :doctors_must_be_different
  validate :to_doctor_must_be_doctor_role

  # Scopes
  scope :pending_for_doctor, ->(doctor_id) { where(to_doctor_id: doctor_id, status: :pending) }
  scope :sent_by_doctor, ->(doctor_id) { where(from_doctor_id: doctor_id) }
  scope :recent, -> { order(created_at: :desc) }

  private

  def doctors_must_be_different
    if from_doctor_id == to_doctor_id
      errors.add(:to_doctor, 'cannot be the same as current doctor')
    end
  end

  def to_doctor_must_be_doctor_role
    if to_doctor && !to_doctor.doctor? && !to_doctor.admin?
      errors.add(:to_doctor, 'must have doctor role')
    end
  end
end
