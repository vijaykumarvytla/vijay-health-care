class CreateMedicationAdministrations < ActiveRecord::Migration[7.1]
  def change
    create_table :medication_administrations do |t|
      t.references :prescription, null: false, foreign_key: true
      t.references :patient, null: false, foreign_key: true
      t.references :administered_by, null: false, foreign_key: { to_table: :users }
      t.datetime :administered_at, null: false
      t.string :dosage_given, null: false
      t.string :route # oral, IV, IM, subcutaneous, etc.
      t.integer :status, default: 0 # administered, refused, held, etc.
      t.text :notes
      t.text :refusal_reason
      t.timestamps
    end

    add_index :medication_administrations, [:prescription_id, :administered_at]
    add_index :medication_administrations, [:patient_id, :administered_at]
    add_index :medication_administrations, :status
  end
end
