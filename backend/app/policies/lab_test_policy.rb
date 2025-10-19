class LabTestPolicy < ApplicationPolicy
  def index?
    user.present?
  end

  def show?
    user.admin? ||
    user.can_order_lab_tests? ||
    user.can_complete_lab_tests? ||
    (user.doctor? && record.ordered_by_id == user.id)
  end

  def create?
    user.admin? || user.can_order_lab_tests?
  end

  def update?
    user.admin? || user.can_complete_lab_tests?
  end

  def destroy?
    user.admin?
  end

  def complete?
    user.admin? || user.can_complete_lab_tests?
  end

  def upload_results?
    user.admin? || user.can_complete_lab_tests?
  end

  def view_results?
    user.admin? ||
    user.doctor? ||
    user.lab_technician? ||
    (record.ordered_by_id == user.id)
  end

  class Scope < Scope
    def resolve
      if user.admin?
        scope.all
      elsif user.doctor?
        scope.where(ordered_by_id: user.id)
      elsif user.lab_technician?
        scope.all
      else
        scope.none
      end
    end
  end
end
