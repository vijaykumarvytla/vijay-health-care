class AppointmentPolicy < ApplicationPolicy
  def index?
    user.present?
  end

  def show?
    user.admin? ||
    user.can_manage_appointments? ||
    record.doctor_id == user.id
  end

  def create?
    user.admin? || user.can_manage_appointments?
  end

  def update?
    user.admin? ||
    user.can_manage_appointments? ||
    (user.doctor? && record.doctor_id == user.id)
  end

  def destroy?
    user.admin? || user.receptionist?
  end

  def cancel?
    user.admin? ||
    user.receptionist? ||
    (user.doctor? && record.doctor_id == user.id)
  end

  class Scope < Scope
    def resolve
      if user.admin? || user.receptionist?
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
