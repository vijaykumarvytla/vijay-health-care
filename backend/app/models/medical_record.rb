class MedicalRecord < ApplicationRecord
  # Associations
  belongs_to :patient
  belongs_to :doctor, class_name: 'User'
  belongs_to :appointment, optional: true
  has_many :prescriptions, dependent: :nullify
  has_many_attached :documents # For medical reports, images, etc.

  # Validations
  validates :patient, :doctor, :record_date, presence: true
  validate :doctor_must_be_authorized

  # Scopes
  scope :recent, -> { order(record_date: :desc) }
  scope :for_patient, ->(patient_id) { where(patient_id: patient_id) }
  scope :by_doctor, ->(doctor_id) { where(doctor_id: doctor_id) }

  # Methods
  def add_vitals(vitals_data)
    self.vitals ||= {}
    self.vitals.merge!(vitals_data.merge(recorded_at: Time.current))
    save
  end

  def blood_pressure
    vitals&.dig('blood_pressure')
  end

  def heart_rate
    vitals&.dig('heart_rate')
  end

  def temperature
    vitals&.dig('temperature')
  end

  def attach_document(file)
    documents.attach(file)
  end

  private

  def doctor_must_be_authorized
    if doctor && !doctor.can_access_patient_records?
      errors.add(:doctor, 'is not authorized to create medical records')
    end
  end
end
