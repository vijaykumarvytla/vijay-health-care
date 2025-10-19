class CreateMedicalRecords < ActiveRecord::Migration[7.1]
  def change
    create_table :medical_records do |t|
      t.references :patient, null: false, foreign_key: true
      t.references :doctor, null: false, foreign_key: { to_table: :users }
      t.references :appointment, foreign_key: true
      t.text :diagnosis
      t.text :symptoms
      t.text :treatment_plan
      t.text :notes
      t.json :vitals  # MySQL 5.7+ supports JSON type
      t.datetime :record_date, null: false

      t.timestamps
    end

    add_index :medical_records, :record_date
  end
end
