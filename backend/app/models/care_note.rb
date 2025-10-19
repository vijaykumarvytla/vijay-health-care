class CareNote < ApplicationRecord
  belongs_to :patient
  belongs_to :created_by, class_name: 'User'

  enum note_type: {
    observation: 0,
    activity: 1,
    assessment: 2,
    incident: 3,
    handoff: 4
  }

  enum priority: {
    routine: 0,
    important: 1,
    urgent: 2
  }

  CATEGORIES = %w[
    vital_signs
    medication
    nutrition
    mobility
    hygiene
    behavior
    pain
    wound_care
    respiratory
    cardiovascular
    neurological
    skin_integrity
    elimination
    sleep
    emotional_status
    other
  ].freeze

  SHIFTS = %w[morning afternoon night].freeze

  validates :content, presence: true, length: { minimum: 3, maximum: 2000 }
  validates :category, inclusion: { in: CATEGORIES }, allow_nil: true
  validates :shift, inclusion: { in: SHIFTS }, allow_nil: true

  scope :for_patient, ->(patient_id) { where(patient_id: patient_id) }
  scope :today, -> { where('DATE(created_at) = ?', Date.today) }
  scope :this_shift, ->(shift) { where(shift: shift) }
  scope :flagged, -> { where(flagged_for_next_shift: true) }
  scope :by_priority, ->(priority) { where(priority: priority) }
  scope :by_category, ->(category) { where(category: category) }
  scope :recent, -> { order(created_at: :desc) }

  # Auto-detect shift based on creation time
  before_validation :set_shift, if: :shift_blank?

  private

  def shift_blank?
    shift.blank?
  end

  def set_shift
    hour = Time.current.hour
    self.shift = case hour
                 when 7..14
                   'morning'
                 when 15..22
                   'afternoon'
                 else
                   'night'
                 end
  end
end
