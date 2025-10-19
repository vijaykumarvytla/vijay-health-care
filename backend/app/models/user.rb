# == Schema Information
#
# Table name: users
#
#  id                     :bigint           not null, primary key
#  email                  :string           not null
#  encrypted_password     :string           not null
#  first_name             :string           not null
#  last_name              :string           not null
#  phone_number           :string
#  role                   :integer          default("receptionist"), not null
#  active                 :boolean          default(TRUE)
#  employee_id            :string
#  license_number         :string
#  department             :string
#

class User < ApplicationRecord
  # Include default devise modules
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :trackable, :validatable

  # Enums for roles
  enum role: {
    receptionist: 0,
    nurse: 1,
    lab_technician: 2,
    pharmacist: 3,
    doctor: 4,
    admin: 5
  }

  # Associations
  has_many :appointments_as_doctor, class_name: 'Appointment', foreign_key: 'doctor_id'
  has_many :created_appointments, class_name: 'Appointment', foreign_key: 'created_by_id'
  has_many :medical_records, foreign_key: 'doctor_id'
  has_many :prescribed_prescriptions, class_name: 'Prescription', foreign_key: 'doctor_id'
  has_many :dispensed_prescriptions, class_name: 'Prescription', foreign_key: 'dispensed_by_id'
  has_many :ordered_lab_tests, class_name: 'LabTest', foreign_key: 'ordered_by_id'
  has_many :completed_lab_tests, class_name: 'LabTest', foreign_key: 'technician_id'

  # Validations
  validates :first_name, :last_name, :email, presence: true
  validates :email, uniqueness: true
  validates :employee_id, uniqueness: true, allow_nil: true
  validates :role, presence: true

  # Scopes
  scope :active_users, -> { where(active: true) }
  scope :doctors, -> { where(role: :doctor) }
  scope :nurses, -> { where(role: :nurse) }

  # Methods
  def full_name
    "#{first_name} #{last_name}"
  end

  def can_access_patient_records?
    doctor? || nurse? || admin?
  end

  def can_prescribe?
    doctor? || admin?
  end

  def can_order_lab_tests?
    doctor? || admin?
  end

  def can_dispense_medication?
    pharmacist? || admin?
  end

  def can_manage_appointments?
    receptionist? || doctor? || nurse? || admin?
  end

  def can_complete_lab_tests?
    lab_technician? || admin?
  end
end
