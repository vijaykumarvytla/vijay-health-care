class CreateAppointments < ActiveRecord::Migration[7.1]
  def change
    create_table :appointments do |t|
      t.references :patient, null: false, foreign_key: true
      t.references :doctor, null: false, foreign_key: { to_table: :users }
      t.datetime :scheduled_at, null: false
      t.integer :duration_minutes, default: 30
      t.integer :status, default: 0
      t.string :appointment_type
      t.text :reason
      t.text :notes
      t.references :created_by, foreign_key: { to_table: :users }

      t.timestamps
    end

    add_index :appointments, :scheduled_at
    add_index :appointments, :status
  end
end
