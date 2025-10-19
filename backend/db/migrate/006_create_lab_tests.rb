class CreateLabTests < ActiveRecord::Migration[7.1]
  def change
    create_table :lab_tests do |t|
      t.references :patient, null: false, foreign_key: true
      t.references :ordered_by, null: false, foreign_key: { to_table: :users }
      t.references :technician, foreign_key: { to_table: :users }
      t.string :test_type, null: false
      t.integer :status, default: 0
      t.text :instructions
      t.json :results  # MySQL 5.7+ supports JSON type
      t.text :notes
      t.datetime :ordered_at, null: false
      t.datetime :completed_at

      t.timestamps
    end

    add_index :lab_tests, :status
    add_index :lab_tests, :test_type
  end
end
