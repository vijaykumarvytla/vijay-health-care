class PatientPolicy < ApplicationPolicy
  def index?
    user.present?
  end

  def show?
    user.admin? || user.can_access_patient_records? || user.can_manage_appointments?
  end

  def create?
    user.admin? || user.receptionist?
  end

  def update?
    user.admin? || user.receptionist? || user.doctor?
  end

  def destroy?
    user.admin?
  end

  class Scope < Scope
    def resolve
      if user.admin?
        scope.all
      elsif user.doctor?
        # Doctors can see their patients
        scope.joins(:appointments).where(appointments: { doctor_id: user.id }).distinct
      elsif user.nurse? || user.receptionist?
        # Nurses and receptionists can see all patients
        scope.all
      elsif user.lab_technician?
        # Lab techs can see patients with lab tests
        scope.joins(:lab_tests).distinct
      elsif user.pharmacist?
        # Pharmacists can see patients with prescriptions
        scope.joins(:prescriptions).distinct
      else
        scope.none
      end
    end
  end
end
