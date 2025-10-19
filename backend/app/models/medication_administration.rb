class MedicationAdministration < ApplicationRecord
  belongs_to :prescription
  belongs_to :patient
  belongs_to :administered_by, class_name: 'User'

  enum status: {
    administered: 0,
    refused: 1,
    held: 2,
    missed: 3
  }

  validates :dosage_given, presence: true
  validates :administered_at, presence: true
  validates :refusal_reason, presence: true, if: -> { refused? }

  scope :today, -> { where('DATE(administered_at) = ?', Date.today) }
  scope :by_patient, ->(patient_id) { where(patient_id: patient_id) }
  scope :by_prescription, ->(prescription_id) { where(prescription_id: prescription_id) }
end
