class PrescriptionPolicy < ApplicationPolicy
  def index?
    user.present?
  end

  def show?
    user.admin? ||
    user.pharmacist? ||
    (user.doctor? && record.doctor_id == user.id)
  end

  def create?
    user.admin? || user.can_prescribe?
  end

  def update?
    user.admin? || (user.doctor? && record.doctor_id == user.id && record.pending?)
  end

  def destroy?
    user.admin?
  end

  def dispense?
    user.admin? || user.can_dispense_medication?
  end

  class Scope < Scope
    def resolve
      if user.admin?
        scope.all
      elsif user.doctor?
        scope.where(doctor_id: user.id)
      elsif user.pharmacist?
        scope.where(status: [:pending, :dispensed])
      else
        scope.none
      end
    end
  end
end
