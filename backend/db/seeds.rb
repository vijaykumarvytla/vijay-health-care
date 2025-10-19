# Clear existing data
puts "Clearing existing data..."
User.destroy_all
Patient.destroy_all
Appointment.destroy_all
MedicalRecord.destroy_all
Prescription.destroy_all
LabTest.destroy_all

puts "Creating users..."

# Create Admin
admin = User.create!(
  email: 'admin@healthcare.com',
  password: 'admin123',
  password_confirmation: 'admin123',
  first_name: 'Admin',
  last_name: 'User',
  role: :admin,
  employee_id: 'ADM001',
  department: 'Administration',
  active: true
)

# Create Doctors
doctor1 = User.create!(
  email: 'doctor@healthcare.com',
  password: 'doctor123',
  password_confirmation: 'doctor123',
  first_name: 'John',
  last_name: 'Smith',
  role: :doctor,
  employee_id: 'DOC001',
  license_number: 'MD123456',
  department: 'General Medicine',
  phone_number: '555-0101',
  active: true
)

doctor2 = User.create!(
  email: 'doctor2@healthcare.com',
  password: 'doctor123',
  password_confirmation: 'doctor123',
  first_name: 'Sarah',
  last_name: 'Johnson',
  role: :doctor,
  employee_id: 'DOC002',
  license_number: 'MD789012',
  department: 'Cardiology',
  phone_number: '555-0102',
  active: true
)

# Create Nurses
nurse = User.create!(
  email: 'nurse@healthcare.com',
  password: 'nurse123',
  password_confirmation: 'nurse123',
  first_name: 'Emily',
  last_name: 'Davis',
  role: :nurse,
  employee_id: 'NRS001',
  license_number: 'RN456789',
  department: 'General Ward',
  phone_number: '555-0201',
  active: true
)

# Create Lab Technician
lab_tech = User.create!(
  email: 'labtech@healthcare.com',
  password: 'labtech123',
  password_confirmation: 'labtech123',
  first_name: 'Michael',
  last_name: 'Brown',
  role: :lab_technician,
  employee_id: 'LAB001',
  department: 'Laboratory',
  phone_number: '555-0301',
  active: true
)

# Create Pharmacist
pharmacist = User.create!(
  email: 'pharmacist@healthcare.com',
  password: 'pharmacist123',
  password_confirmation: 'pharmacist123',
  first_name: 'Lisa',
  last_name: 'Wilson',
  role: :pharmacist,
  employee_id: 'PHR001',
  license_number: 'RPH987654',
  department: 'Pharmacy',
  phone_number: '555-0401',
  active: true
)

# Create Receptionist
receptionist = User.create!(
  email: 'receptionist@healthcare.com',
  password: 'receptionist123',
  password_confirmation: 'receptionist123',
  first_name: 'Anna',
  last_name: 'Martinez',
  role: :receptionist,
  employee_id: 'REC001',
  department: 'Front Desk',
  phone_number: '555-0501',
  active: true
)

puts "Created #{User.count} users"

# Create Patients
puts "Creating patients..."

patients = []
10.times do |i|
  patients << Patient.create!(
    first_name: Faker::Name.first_name,
    last_name: Faker::Name.last_name,
    date_of_birth: Faker::Date.birthday(min_age: 18, max_age: 90),
    gender: ['Male', 'Female'].sample,
    blood_type: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].sample,
    phone_number: Faker::PhoneNumber.phone_number,
    email: Faker::Internet.email,
    address: Faker::Address.full_address,
    emergency_contact_name: Faker::Name.name,
    emergency_contact_phone: Faker::PhoneNumber.phone_number,
    insurance_provider: ['Blue Cross', 'Aetna', 'UnitedHealth', 'Cigna'].sample,
    insurance_policy_number: "INS#{rand(100000..999999)}",
    allergies: ['Penicillin', 'Peanuts', 'Latex', 'None'].sample(rand(0..2)),
    medical_history: Faker::Lorem.paragraph,
    active: true
  )
end

puts "Created #{Patient.count} patients"

# Create Appointments
puts "Creating appointments..."

5.times do |i|
  Appointment.create!(
    patient: patients.sample,
    doctor: [doctor1, doctor2].sample,
    created_by: receptionist,
    scheduled_at: Time.current + (i + 1).days + rand(8..17).hours,
    duration_minutes: [30, 45, 60].sample,
    status: [:scheduled, :confirmed].sample,
    appointment_type: ['Consultation', 'Follow-up', 'Check-up', 'Annual Physical'].sample,
    reason: Faker::Lorem.sentence
  )
end

# Create today's appointments
2.times do
  Appointment.create!(
    patient: patients.sample,
    doctor: doctor1,
    created_by: receptionist,
    scheduled_at: Time.current.beginning_of_day + rand(9..15).hours,
    duration_minutes: 30,
    status: :scheduled,
    appointment_type: 'Consultation',
    reason: Faker::Lorem.sentence
  )
end

puts "Created #{Appointment.count} appointments"

# Create Medical Records
puts "Creating medical records..."

patients.first(5).each do |patient|
  record = MedicalRecord.create!(
    patient: patient,
    doctor: doctor1,
    record_date: Time.current - rand(1..30).days,
    diagnosis: ['Hypertension', 'Type 2 Diabetes', 'Common Cold', 'Migraine', 'Asthma'].sample,
    symptoms: Faker::Lorem.sentence,
    treatment_plan: Faker::Lorem.paragraph,
    notes: Faker::Lorem.paragraph,
    vitals: {
      blood_pressure: "#{rand(110..140)}/#{rand(70..90)}",
      heart_rate: rand(60..100),
      temperature: rand(97.0..99.5).round(1),
      respiratory_rate: rand(12..20),
      oxygen_saturation: rand(95..100),
      weight: rand(50..100).round(1),
      height: rand(150..190).round(1)
    }
  )
end

puts "Created #{MedicalRecord.count} medical records"

# Create Prescriptions
puts "Creating prescriptions..."

medications = [
  { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily' },
  { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily' },
  { name: 'Amoxicillin', dosage: '500mg', frequency: 'Three times daily' },
  { name: 'Ibuprofen', dosage: '400mg', frequency: 'As needed' },
  { name: 'Atorvastatin', dosage: '20mg', frequency: 'Once daily at bedtime' }
]

patients.first(5).each do |patient|
  med = medications.sample
  Prescription.create!(
    patient: patient,
    doctor: doctor1,
    medication_name: med[:name],
    dosage: med[:dosage],
    frequency: med[:frequency],
    duration_days: [7, 14, 30, 90].sample,
    instructions: 'Take with food',
    prescribed_at: Time.current - rand(1..10).days,
    status: :pending
  )
end

puts "Created #{Prescription.count} prescriptions"

# Create Lab Tests
puts "Creating lab tests..."

test_types = [
  'Complete Blood Count (CBC)',
  'Basic Metabolic Panel',
  'Lipid Panel',
  'Thyroid Function Test',
  'Urinalysis',
  'Hemoglobin A1C'
]

patients.first(5).each do |patient|
  LabTest.create!(
    patient: patient,
    ordered_by: doctor1,
    test_type: test_types.sample,
    instructions: 'Fasting required',
    ordered_at: Time.current - rand(1..5).days,
    status: :pending
  )
end

# Create some completed lab tests
2.times do
  LabTest.create!(
    patient: patients.sample,
    ordered_by: doctor1,
    technician: lab_tech,
    test_type: test_types.sample,
    ordered_at: Time.current - 7.days,
    completed_at: Time.current - 5.days,
    status: :completed,
    results: {
      hemoglobin: 14.5,
      wbc: 7500,
      platelets: 250000,
      glucose: 95
    },
    notes: 'All values within normal range'
  )
end

puts "Created #{LabTest.count} lab tests"

puts "\n✅ Seed data created successfully!"
puts "\nDemo User Credentials:"
puts "======================"
puts "Admin: admin@healthcare.com / admin123"
puts "Doctor: doctor@healthcare.com / doctor123"
puts "Nurse: nurse@healthcare.com / nurse123"
puts "Lab Tech: labtech@healthcare.com / labtech123"
puts "Pharmacist: pharmacist@healthcare.com / pharmacist123"
puts "Receptionist: receptionist@healthcare.com / receptionist123"
