class Patient < ApplicationRecord
  # Associations
  belongs_to :primary_doctor, class_name: 'User', optional: true
  has_many :appointments, dependent: :destroy
  has_many :medical_records, dependent: :destroy
  has_many :prescriptions, dependent: :destroy
  has_many :lab_tests, dependent: :destroy
  has_many :care_notes, dependent: :destroy
  has_many :doctors, through: :appointments

  # Serialize allergies as JSON for MySQL
  serialize :allergies, JSON

  # Validations
  validates :first_name, :last_name, :date_of_birth, :patient_id, presence: true
  validates :patient_id, uniqueness: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true

  # Callbacks
  before_validation :generate_patient_id, on: :create
  before_save :ensure_allergies_is_array

  # Scopes
  scope :active_patients, -> { where(active: true) }
  scope :search_by_name, ->(name) {
    where("CONCAT(first_name, ' ', last_name) LIKE ?", "%#{name}%")
  }

  # Methods
  def full_name
    "#{first_name} #{last_name}"
  end

  def age
    return nil unless date_of_birth

    today = Date.today
    age = today.year - date_of_birth.year
    age -= 1 if today < date_of_birth + age.years
    age
  end

  def latest_medical_record
    medical_records.order(record_date: :desc).first
  end

  def active_prescriptions
    prescriptions.where(status: [:pending, :dispensed])
                .where('prescribed_at >= ?', 30.days.ago)
  end

  private

  def generate_patient_id
    self.patient_id ||= "P#{Time.now.to_i}#{rand(1000..9999)}"
  end

  def ensure_allergies_is_array
    self.allergies = [] if allergies.nil?
    self.allergies = allergies.is_a?(Array) ? allergies : []
  end
end
