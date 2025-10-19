class AddPrimaryDoctorToPatients < ActiveRecord::Migration[7.1]
  def change
    add_column :patients, :primary_doctor_id, :integer
    add_index :patients, :primary_doctor_id
    add_foreign_key :patients, :users, column: :primary_doctor_id
  end
end
