# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.1].define(version: 2025_10_18_175322) do
  create_table "active_storage_attachments", force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.string "service_name", null: false
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "appointments", force: :cascade do |t|
    t.integer "patient_id", null: false
    t.integer "doctor_id", null: false
    t.datetime "scheduled_at", null: false
    t.integer "duration_minutes", default: 30
    t.integer "status", default: 0
    t.string "appointment_type"
    t.text "reason"
    t.text "notes"
    t.integer "created_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["created_by_id"], name: "index_appointments_on_created_by_id"
    t.index ["doctor_id"], name: "index_appointments_on_doctor_id"
    t.index ["patient_id"], name: "index_appointments_on_patient_id"
    t.index ["scheduled_at"], name: "index_appointments_on_scheduled_at"
    t.index ["status"], name: "index_appointments_on_status"
  end

  create_table "care_notes", force: :cascade do |t|
    t.integer "patient_id", null: false
    t.integer "created_by_id", null: false
    t.integer "note_type", default: 0
    t.string "category"
    t.text "content", null: false
    t.integer "priority", default: 0
    t.string "shift"
    t.boolean "flagged_for_next_shift", default: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["created_by_id"], name: "index_care_notes_on_created_by_id"
    t.index ["flagged_for_next_shift"], name: "index_care_notes_on_flagged_for_next_shift"
    t.index ["note_type"], name: "index_care_notes_on_note_type"
    t.index ["patient_id", "created_at"], name: "index_care_notes_on_patient_id_and_created_at"
    t.index ["patient_id"], name: "index_care_notes_on_patient_id"
    t.index ["priority"], name: "index_care_notes_on_priority"
  end

  create_table "lab_tests", force: :cascade do |t|
    t.integer "patient_id", null: false
    t.integer "ordered_by_id", null: false
    t.integer "technician_id"
    t.string "test_type", null: false
    t.integer "status", default: 0
    t.text "instructions"
    t.json "results"
    t.text "notes"
    t.datetime "ordered_at", null: false
    t.datetime "completed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["ordered_by_id"], name: "index_lab_tests_on_ordered_by_id"
    t.index ["patient_id"], name: "index_lab_tests_on_patient_id"
    t.index ["status"], name: "index_lab_tests_on_status"
    t.index ["technician_id"], name: "index_lab_tests_on_technician_id"
    t.index ["test_type"], name: "index_lab_tests_on_test_type"
  end

  create_table "medical_records", force: :cascade do |t|
    t.integer "patient_id", null: false
    t.integer "doctor_id", null: false
    t.integer "appointment_id"
    t.text "diagnosis"
    t.text "symptoms"
    t.text "treatment_plan"
    t.text "notes"
    t.json "vitals"
    t.datetime "record_date", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["appointment_id"], name: "index_medical_records_on_appointment_id"
    t.index ["doctor_id"], name: "index_medical_records_on_doctor_id"
    t.index ["patient_id"], name: "index_medical_records_on_patient_id"
    t.index ["record_date"], name: "index_medical_records_on_record_date"
  end

  create_table "medication_administrations", force: :cascade do |t|
    t.integer "prescription_id", null: false
    t.integer "patient_id", null: false
    t.integer "administered_by_id", null: false
    t.datetime "administered_at", null: false
    t.string "dosage_given", null: false
    t.string "route"
    t.integer "status", default: 0
    t.text "notes"
    t.text "refusal_reason"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["administered_by_id"], name: "index_medication_administrations_on_administered_by_id"
    t.index ["patient_id", "administered_at"], name: "idx_on_patient_id_administered_at_0112166b81"
    t.index ["patient_id"], name: "index_medication_administrations_on_patient_id"
    t.index ["prescription_id", "administered_at"], name: "idx_on_prescription_id_administered_at_6ab6b8cd66"
    t.index ["prescription_id"], name: "index_medication_administrations_on_prescription_id"
    t.index ["status"], name: "index_medication_administrations_on_status"
  end

  create_table "patients", force: :cascade do |t|
    t.string "first_name", null: false
    t.string "last_name", null: false
    t.date "date_of_birth", null: false
    t.string "gender"
    t.string "blood_type"
    t.string "phone_number"
    t.string "email"
    t.text "address"
    t.string "emergency_contact_name"
    t.string "emergency_contact_phone"
    t.string "insurance_provider"
    t.string "insurance_policy_number"
    t.text "allergies"
    t.text "medical_history"
    t.boolean "active", default: true
    t.string "patient_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "primary_doctor_id"
    t.index ["email"], name: "index_patients_on_email"
    t.index ["last_name", "first_name"], name: "index_patients_on_last_name_and_first_name"
    t.index ["patient_id"], name: "index_patients_on_patient_id", unique: true
    t.index ["primary_doctor_id"], name: "index_patients_on_primary_doctor_id"
  end

  create_table "prescriptions", force: :cascade do |t|
    t.integer "patient_id", null: false
    t.integer "doctor_id", null: false
    t.integer "medical_record_id"
    t.string "medication_name", null: false
    t.string "dosage", null: false
    t.string "frequency", null: false
    t.integer "duration_days"
    t.text "instructions"
    t.integer "status", default: 0
    t.datetime "prescribed_at", null: false
    t.datetime "dispensed_at"
    t.integer "dispensed_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["dispensed_by_id"], name: "index_prescriptions_on_dispensed_by_id"
    t.index ["doctor_id"], name: "index_prescriptions_on_doctor_id"
    t.index ["medical_record_id"], name: "index_prescriptions_on_medical_record_id"
    t.index ["patient_id"], name: "index_prescriptions_on_patient_id"
    t.index ["prescribed_at"], name: "index_prescriptions_on_prescribed_at"
    t.index ["status"], name: "index_prescriptions_on_status"
  end

  create_table "transfer_requests", force: :cascade do |t|
    t.integer "patient_id", null: false
    t.integer "from_doctor_id", null: false
    t.integer "to_doctor_id", null: false
    t.integer "status", default: 0, null: false
    t.text "reason"
    t.text "rejection_reason"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["from_doctor_id"], name: "index_transfer_requests_on_from_doctor_id"
    t.index ["patient_id", "status"], name: "index_transfer_requests_on_patient_id_and_status"
    t.index ["patient_id"], name: "index_transfer_requests_on_patient_id"
    t.index ["to_doctor_id", "status"], name: "index_transfer_requests_on_to_doctor_id_and_status"
    t.index ["to_doctor_id"], name: "index_transfer_requests_on_to_doctor_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "email", null: false
    t.string "encrypted_password", null: false
    t.string "first_name", null: false
    t.string "last_name", null: false
    t.string "phone_number"
    t.integer "role", default: 0, null: false
    t.boolean "active", default: true
    t.string "employee_id"
    t.string "license_number"
    t.string "department"
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.integer "sign_in_count", default: 0
    t.datetime "current_sign_in_at"
    t.datetime "last_sign_in_at"
    t.string "current_sign_in_ip"
    t.string "last_sign_in_ip"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["employee_id"], name: "index_users_on_employee_id", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
    t.index ["role"], name: "index_users_on_role"
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "appointments", "patients"
  add_foreign_key "appointments", "users", column: "created_by_id"
  add_foreign_key "appointments", "users", column: "doctor_id"
  add_foreign_key "care_notes", "patients"
  add_foreign_key "care_notes", "users", column: "created_by_id"
  add_foreign_key "lab_tests", "patients"
  add_foreign_key "lab_tests", "users", column: "ordered_by_id"
  add_foreign_key "lab_tests", "users", column: "technician_id"
  add_foreign_key "medical_records", "appointments"
  add_foreign_key "medical_records", "patients"
  add_foreign_key "medical_records", "users", column: "doctor_id"
  add_foreign_key "medication_administrations", "patients"
  add_foreign_key "medication_administrations", "prescriptions"
  add_foreign_key "medication_administrations", "users", column: "administered_by_id"
  add_foreign_key "patients", "users", column: "primary_doctor_id"
  add_foreign_key "prescriptions", "medical_records"
  add_foreign_key "prescriptions", "patients"
  add_foreign_key "prescriptions", "users", column: "dispensed_by_id"
  add_foreign_key "prescriptions", "users", column: "doctor_id"
  add_foreign_key "transfer_requests", "patients"
  add_foreign_key "transfer_requests", "users", column: "from_doctor_id"
  add_foreign_key "transfer_requests", "users", column: "to_doctor_id"
end
