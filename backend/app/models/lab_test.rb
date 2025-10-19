class LabTest < ApplicationRecord
  # Associations
  belongs_to :patient
  belongs_to :ordered_by, class_name: 'User'
  belongs_to :technician, class_name: 'User', optional: true
  has_many_attached :result_files # For lab result PDFs, images, etc.

  # Enums
  enum status: {
    pending: 0,
    in_progress: 1,
    completed: 2,
    cancelled: 3
  }

  # Validations
  validates :patient, :ordered_by, :test_type, :ordered_at, presence: true
  validate :ordered_by_must_be_authorized
  validate :technician_must_be_lab_tech, if: :technician

  # Scopes
  scope :pending_tests, -> { where(status: :pending) }
  scope :completed_tests, -> { where(status: :completed) }
  scope :for_patient, ->(patient_id) { where(patient_id: patient_id) }
  scope :recent, -> { order(ordered_at: :desc) }

  # Methods
  def complete_test(technician:, results_data:, files: [])
    return false unless technician.can_complete_lab_tests?

    transaction do
      self.technician = technician
      self.results = results_data
      self.completed_at = Time.current
      self.status = :completed

      # Attach result files
      files.each { |file| result_files.attach(file) } if files.any?

      save!
    end
  end

  def add_result_file(file)
    result_files.attach(file)
  end

  def upload_results(results_data:, files: [])
    transaction do
      self.results = results_data
      files.each { |file| result_files.attach(file) } if files.any?
      save!
    end
  end

  def mark_in_progress(technician)
    return false unless technician.can_complete_lab_tests?

    update(status: :in_progress, technician: technician)
  end

  private

  def ordered_by_must_be_authorized
    if ordered_by && !ordered_by.can_order_lab_tests?
      errors.add(:ordered_by, 'is not authorized to order lab tests')
    end
  end

  def technician_must_be_lab_tech
    if technician && !technician.can_complete_lab_tests?
      errors.add(:technician, 'must be a lab technician')
    end
  end
end
