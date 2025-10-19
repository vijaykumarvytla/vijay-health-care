import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  MenuItem,
  Alert,
} from '@mui/material';
import { gql, useMutation } from '@apollo/client';

const CREATE_PATIENT = gql`
  mutation CreatePatient(
    $fullName: String!
    $dateOfBirth: String!
    $gender: String!
    $bloodType: String
    $phoneNumber: String!
    $email: String
    $address: String
    $emergencyContactName: String
    $emergencyContactPhone: String
    $medicalHistory: String
    $insuranceProvider: String
    $insurancePolicyNumber: String
  ) {
    createPatient(
      fullName: $fullName
      dateOfBirth: $dateOfBirth
      gender: $gender
      bloodType: $bloodType
      phoneNumber: $phoneNumber
      email: $email
      address: $address
      emergencyContactName: $emergencyContactName
      emergencyContactPhone: $emergencyContactPhone
      medicalHistory: $medicalHistory
      insuranceProvider: $insuranceProvider
      insurancePolicyNumber: $insurancePolicyNumber
    ) {
      patient {
        id
        patientId
        fullName
        dateOfBirth
        gender
        age
        bloodType
        phoneNumber
        email
      }
      errors
    }
  }
`;

const UPDATE_PATIENT = gql`
  mutation UpdatePatient(
    $id: ID!
    $fullName: String
    $dateOfBirth: String
    $gender: String
    $bloodType: String
    $phoneNumber: String
    $email: String
    $address: String
    $emergencyContactName: String
    $emergencyContactPhone: String
    $medicalHistory: String
    $insuranceProvider: String
    $insurancePolicyNumber: String
  ) {
    updatePatient(
      id: $id
      fullName: $fullName
      dateOfBirth: $dateOfBirth
      gender: $gender
      bloodType: $bloodType
      phoneNumber: $phoneNumber
      email: $email
      address: $address
      emergencyContactName: $emergencyContactName
      emergencyContactPhone: $emergencyContactPhone
      medicalHistory: $medicalHistory
      insuranceProvider: $insuranceProvider
      insurancePolicyNumber: $insurancePolicyNumber
    ) {
      patient {
        id
        patientId
        fullName
        dateOfBirth
        gender
        age
        bloodType
        phoneNumber
        email
      }
      errors
    }
  }
`;

interface PatientFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  patient?: any;
}

export const PatientForm: React.FC<PatientFormProps> = ({
  open,
  onClose,
  onSuccess,
  patient,
}) => {
  const isEdit = !!patient;
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    gender: '',
    bloodType: '',
    phoneNumber: '',
    email: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    medicalHistory: '',
    allergies: '',
    insuranceProvider: '',
    insurancePolicyNumber: '',
  });

  useEffect(() => {
    if (patient) {
      // Editing existing patient - populate form
      setFormData({
        fullName: patient.fullName || '',
        dateOfBirth: patient.dateOfBirth || '',
        gender: patient.gender || '',
        bloodType: patient.bloodType || '',
        phoneNumber: patient.phoneNumber || '',
        email: patient.email || '',
        address: patient.address || '',
        emergencyContactName: patient.emergencyContactName || '',
        emergencyContactPhone: patient.emergencyContactPhone || '',
        medicalHistory: patient.medicalHistory || '',
        allergies: patient.allergies || '',
        insuranceProvider: patient.insuranceProvider || '',
        insurancePolicyNumber: patient.insurancePolicyNumber || '',
      });
    } else if (open) {
      // Creating new patient - reset form
      setFormData({
        fullName: '',
        dateOfBirth: '',
        gender: '',
        bloodType: '',
        phoneNumber: '',
        email: '',
        address: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        medicalHistory: '',
        allergies: '',
        insuranceProvider: '',
        insurancePolicyNumber: '',
      });
    }
  }, [patient, open]);

  const [createPatient, { loading: creating, error: createError }] = useMutation(CREATE_PATIENT);
  const [updatePatient, { loading: updating, error: updateError }] = useMutation(UPDATE_PATIENT);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    try {
      console.log('Submitting patient data:', formData);

      if (isEdit) {
        const variables: any = {
          id: patient.id,
        };

        // Only include fields that have values
        if (formData.fullName) variables.fullName = formData.fullName;
        if (formData.dateOfBirth) variables.dateOfBirth = formData.dateOfBirth;
        if (formData.gender) variables.gender = formData.gender;
        if (formData.bloodType) variables.bloodType = formData.bloodType;
        if (formData.phoneNumber) variables.phoneNumber = formData.phoneNumber;
        if (formData.email) variables.email = formData.email;
        if (formData.address) variables.address = formData.address;
        if (formData.emergencyContactName) variables.emergencyContactName = formData.emergencyContactName;
        if (formData.emergencyContactPhone) variables.emergencyContactPhone = formData.emergencyContactPhone;
        if (formData.medicalHistory) variables.medicalHistory = formData.medicalHistory;
        // Note: allergies field temporarily disabled due to GraphQL schema issue
        if (formData.insuranceProvider) variables.insuranceProvider = formData.insuranceProvider;
        if (formData.insurancePolicyNumber) variables.insurancePolicyNumber = formData.insurancePolicyNumber;

        const { data } = await updatePatient({
          variables,
        });
        console.log('Update response:', data);
        if (data.updatePatient.errors.length === 0) {
          onSuccess();
          onClose();
        } else {
          alert('Error updating patient: ' + data.updatePatient.errors.join(', '));
        }
      } else {
        const variables: any = {
          fullName: formData.fullName,
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          phoneNumber: formData.phoneNumber,
        };

        // Only include optional fields that have values
        if (formData.bloodType) variables.bloodType = formData.bloodType;
        if (formData.email) variables.email = formData.email;
        if (formData.address) variables.address = formData.address;
        if (formData.emergencyContactName) variables.emergencyContactName = formData.emergencyContactName;
        if (formData.emergencyContactPhone) variables.emergencyContactPhone = formData.emergencyContactPhone;
        if (formData.medicalHistory) variables.medicalHistory = formData.medicalHistory;
        // Note: allergies field temporarily disabled due to GraphQL schema issue
        if (formData.insuranceProvider) variables.insuranceProvider = formData.insuranceProvider;
        if (formData.insurancePolicyNumber) variables.insurancePolicyNumber = formData.insurancePolicyNumber;

        const { data } = await createPatient({
          variables,
        });
        console.log('Create response:', data);
        if (data.createPatient.errors.length === 0) {
          alert('Patient created successfully!');
          onSuccess();
          onClose();
        } else {
          alert('Error creating patient: ' + data.createPatient.errors.join(', '));
        }
      }
    } catch (err: any) {
      console.error('Error saving patient:', err);
      alert('Error: ' + (err.message || 'Failed to save patient'));
    }
  };

  const error = createError || updateError;
  const loading = creating || updating;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{isEdit ? 'Edit Patient' : 'Add New Patient'}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error.message}
          </Alert>
        )}
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required
              label="Full Name"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required
              select
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              select
              label="Blood Type"
              name="bloodType"
              value={formData.bloodType}
              onChange={handleChange}
            >
              <MenuItem value="A+">A+</MenuItem>
              <MenuItem value="A-">A-</MenuItem>
              <MenuItem value="B+">B+</MenuItem>
              <MenuItem value="B-">B-</MenuItem>
              <MenuItem value="O+">O+</MenuItem>
              <MenuItem value="O-">O-</MenuItem>
              <MenuItem value="AB+">AB+</MenuItem>
              <MenuItem value="AB-">AB-</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required
              label="Contact Number"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Address"
              name="address"
              multiline
              rows={2}
              value={formData.address}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Emergency Contact Name"
              name="emergencyContactName"
              value={formData.emergencyContactName}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Emergency Contact Phone"
              name="emergencyContactPhone"
              value={formData.emergencyContactPhone}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Medical History"
              name="medicalHistory"
              multiline
              rows={3}
              value={formData.medicalHistory}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Allergies"
              name="allergies"
              multiline
              rows={2}
              value={formData.allergies}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Insurance Provider"
              name="insuranceProvider"
              value={formData.insuranceProvider}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Insurance Policy Number"
              name="insurancePolicyNumber"
              value={formData.insurancePolicyNumber}
              onChange={handleChange}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || !formData.fullName || !formData.dateOfBirth || !formData.gender || !formData.phoneNumber}
        >
          {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
