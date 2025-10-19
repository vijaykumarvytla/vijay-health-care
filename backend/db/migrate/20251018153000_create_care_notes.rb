class CreateCareNotes < ActiveRecord::Migration[7.1]
  def change
    create_table :care_notes do |t|
      t.references :patient, null: false, foreign_key: true
      t.references :created_by, null: false, foreign_key: { to_table: :users }
      t.integer :note_type, default: 0 # observation, activity, assessment, incident, handoff
      t.string :category # vital_signs, medication, nutrition, mobility, hygiene, behavior, pain, wound_care, other
      t.text :content, null: false
      t.integer :priority, default: 0 # routine, important, urgent
      t.string :shift # morning, afternoon, night
      t.boolean :flagged_for_next_shift, default: false
      t.timestamps
    end

    add_index :care_notes, [:patient_id, :created_at]
    add_index :care_notes, :note_type
    add_index :care_notes, :priority
    add_index :care_notes, :flagged_for_next_shift
  end
end
