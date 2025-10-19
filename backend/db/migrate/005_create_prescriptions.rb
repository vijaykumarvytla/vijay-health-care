class CreatePrescriptions < ActiveRecord::Migration[7.1]
  def change
    create_table :prescriptions do |t|
      t.references :patient, null: false, foreign_key: true
      t.references :doctor, null: false, foreign_key: { to_table: :users }
      t.references :medical_record, foreign_key: true
      t.string :medication_name, null: false
      t.string :dosage, null: false
      t.string :frequency, null: false
      t.integer :duration_days
      t.text :instructions
      t.integer :status, default: 0
      t.datetime :prescribed_at, null: false
      t.datetime :dispensed_at
      t.references :dispensed_by, foreign_key: { to_table: :users }

      t.timestamps
    end

    add_index :prescriptions, :status
    add_index :prescriptions, :prescribed_at
  end
end
