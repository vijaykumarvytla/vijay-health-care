class MedicalRecordPolicy < ApplicationPolicy
  def index?
    user.can_access_patient_records?
  end

  def show?
    user.admin? || user.can_access_patient_records?
  end

  def create?
    user.admin? || user.doctor?
  end

  def update?
    user.admin? || (user.doctor? && record.doctor_id == user.id) || user.nurse?
  end

  def destroy?
    user.admin?
  end

  def update_vitals?
    user.admin? || user.nurse? || user.doctor?
  end

  def attach_documents?
    user.admin? || user.doctor? || user.nurse?
  end

  class Scope < Scope
    def resolve
      if user.admin?
        scope.all
      elsif user.doctor?
        scope.where(doctor_id: user.id)
      elsif user.nurse?
        scope.all
      else
        scope.none
      end
    end
  end
end
