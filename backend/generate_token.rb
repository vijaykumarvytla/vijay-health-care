#!/usr/bin/env ruby
# Quick script to generate JWT tokens for testing

require_relative 'config/environment'

puts "\n=== JWT Token Generator ==="
puts "\nAvailable users:"
puts "1. Admin: admin@healthcare.com"
puts "2. Doctor: doctor@healthcare.com"
puts "3. Nurse: nurse@healthcare.com"
puts "4. Receptionist: receptionist@healthcare.com"

print "\nEnter email: "
email = gets.chomp

user = User.find_by(email: email)

if user
  token = JsonWebToken.encode(user_id: user.id)
  puts "\n✓ Token for #{user.full_name} (#{user.role}):"
  puts "\n#{token}\n\n"
  puts "Copy this token and use it in your GraphQL playground Authorization header:"
  puts "Bearer #{token}\n\n"
else
  puts "\n✗ User not found with email: #{email}\n\n"
end
