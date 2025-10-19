class CreateTransferRequests < ActiveRecord::Migration[7.1]
  def change
    create_table :transfer_requests do |t|
      t.references :patient, null: false, foreign_key: true
      t.references :from_doctor, null: false, foreign_key: { to_table: :users }
      t.references :to_doctor, null: false, foreign_key: { to_table: :users }
      t.integer :status, default: 0, null: false
      t.text :reason
      t.text :rejection_reason
      t.timestamps
    end

    add_index :transfer_requests, [:patient_id, :status]
    add_index :transfer_requests, [:to_doctor_id, :status]
  end
end
