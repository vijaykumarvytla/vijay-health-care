class CreatePatients < ActiveRecord::Migration[7.1]
  def change
    create_table :patients do |t|
      t.string :first_name, null: false
      t.string :last_name, null: false
      t.date :date_of_birth, null: false
      t.string :gender
      t.string :blood_type
      t.string :phone_number
      t.string :email
      t.text :address
      t.string :emergency_contact_name
      t.string :emergency_contact_phone
      t.string :insurance_provider
      t.string :insurance_policy_number
      t.text :allergies  # Store as JSON string or comma-separated
      t.text :medical_history
      t.boolean :active, default: true
      t.string :patient_id, null: false

      t.timestamps
    end

    add_index :patients, :patient_id, unique: true
    add_index :patients, :email
    add_index :patients, [:last_name, :first_name]
  end
end
