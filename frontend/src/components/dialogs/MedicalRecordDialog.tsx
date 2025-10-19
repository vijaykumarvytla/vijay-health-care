import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Alert,
  CircularProgress,
  Box,
  Typography,
} from '@mui/material';
import { gql, useMutation, useQuery } from '@apollo/client';
import { useAuth } from '../../contexts/AuthContext';

const GET_PATIENTS = gql`
  query GetPatients {
    patients {
      id
      fullName
      patientId
    }
  }
`;

const CREATE_MEDICAL_RECORD = gql`
  mutation CreateMedicalRecord(
    $patientId: ID!
    $doctorId: ID!
    $recordDate: String!
    $symptoms: String
    $diagnosis: String
    $treatmentPlan: String
    $notes: String
    $vitals: JSON
  ) {
    createMedicalRecord(
      patientId: $patientId
      doctorId: $doctorId
      recordDate: $recordDate
      symptoms: $symptoms
      diagnosis: $diagnosis
      treatmentPlan: $treatmentPlan
      notes: $notes
      vitals: $vitals
    ) {
      medicalRecord {
        id
        recordDate
        symptoms
        diagnosis
        treatmentPlan
        notes
        vitals
      }
      errors
    }
  }
`;

const UPDATE_MEDICAL_RECORD = gql`
  mutation UpdateMedicalRecord(
    $id: ID!
    $symptoms: String
    $diagnosis: String
    $treatmentPlan: String
    $notes: String
    $vitals: JSON
  ) {
    updateMedicalRecord(
      id: $id
      symptoms: $symptoms
      diagnosis: $diagnosis
      treatmentPlan: $treatmentPlan
      notes: $notes
      vitals: $vitals
    ) {
      medicalRecord {
        id
        recordDate
        symptoms
        diagnosis
        treatmentPlan
        notes
        vitals
      }
      errors
    }
  }
`;

interface MedicalRecordDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  record?: any;
}

export const MedicalRecordDialog: React.FC<MedicalRecordDialogProps> = ({
  open,
  onClose,
  onSuccess,
  record,
}) => {
  const { user } = useAuth();
  const [patientId, setPatientId] = useState('');
  const [recordDate, setRecordDate] = useState(new Date().toISOString().split('T')[0]);
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [notes, setNotes] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [temperature, setTemperature] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [respiratoryRate, setRespiratoryRate] = useState('');
  const [weight, setWeight] = useState('');
  const [validationError, setValidationError] = useState('');

  const { data: patientsData } = useQuery(GET_PATIENTS);
  const [createMedicalRecord, { loading: creating, error: createError }] = useMutation(CREATE_MEDICAL_RECORD);
  const [updateMedicalRecord, { loading: updating, error: updateError }] = useMutation(UPDATE_MEDICAL_RECORD);

  const isEditing = !!record;
  const loading = creating || updating;
  const error = createError || updateError;

  useEffect(() => {
    if (record) {
      setPatientId(record.patient.id);
      setRecordDate(record.recordDate);
      setSymptoms(record.symptoms || '');
      setDiagnosis(record.diagnosis || '');
      setTreatmentPlan(record.treatmentPlan || '');
      setNotes(record.notes || '');
      if (record.vitals) {
        setBloodPressure(record.vitals.bloodPressure || '');
        setTemperature(record.vitals.temperature || '');
        setHeartRate(record.vitals.heartRate || '');
        setRespiratoryRate(record.vitals.respiratoryRate || '');
        setWeight(record.vitals.weight || '');
      }
    }
  }, [record]);

  const handleSubmit = async () => {
    setValidationError('');

    if (!isEditing && !patientId) {
      setValidationError('Please select a patient');
      return;
    }

    const vitals: any = {};
    if (bloodPressure) vitals.bloodPressure = bloodPressure;
    if (temperature) vitals.temperature = temperature;
    if (heartRate) vitals.heartRate = heartRate;
    if (respiratoryRate) vitals.respiratoryRate = respiratoryRate;
    if (weight) vitals.weight = weight;

    try {
      if (isEditing) {
        const { data } = await updateMedicalRecord({
          variables: {
            id: record.id,
            symptoms,
            diagnosis,
            treatmentPlan,
            notes,
            vitals: Object.keys(vitals).length > 0 ? vitals : null,
          },
        });

        if (data.updateMedicalRecord.errors.length === 0) {
          alert('Medical record updated successfully!');
          onSuccess();
          handleClose();
        } else {
          setValidationError(data.updateMedicalRecord.errors.join(', '));
        }
      } else {
        const { data } = await createMedicalRecord({
          variables: {
            patientId,
            doctorId: user?.id,
            recordDate,
            symptoms,
            diagnosis,
            treatmentPlan,
            notes,
            vitals: Object.keys(vitals).length > 0 ? vitals : null,
          },
        });

        if (data.createMedicalRecord.errors.length === 0) {
          alert('Medical record created successfully!');
          onSuccess();
          handleClose();
        } else {
          setValidationError(data.createMedicalRecord.errors.join(', '));
        }
      }
    } catch (err: any) {
      setValidationError(err.message || 'Failed to save medical record');
    }
  };

  const handleClose = () => {
    setPatientId('');
    setRecordDate(new Date().toISOString().split('T')[0]);
    setSymptoms('');
    setDiagnosis('');
    setTreatmentPlan('');
    setNotes('');
    setBloodPressure('');
    setTemperature('');
    setHeartRate('');
    setRespiratoryRate('');
    setWeight('');
    setValidationError('');
    onClose();
  };

  const patients = patientsData?.patients || [];

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>{isEditing ? 'Edit Medical Record' : 'New Medical Record'}</DialogTitle>
      <DialogContent>
        {validationError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {validationError}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error.message}
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              select
              label="Patient"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              disabled={isEditing}
              required
            >
              <MenuItem value="">Select a patient</MenuItem>
              {patients.map((patient: any) => (
                <MenuItem key={patient.id} value={patient.id}>
                  {patient.fullName} (ID: {patient.patientId})
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              type="date"
              label="Record Date"
              value={recordDate}
              onChange={(e) => setRecordDate(e.target.value)}
              disabled={isEditing}
              InputLabelProps={{ shrink: true }}
              required
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Clinical Information
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Chief Complaint / Symptoms"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g., Patient reports headache and fever for 3 days..."
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Diagnosis"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g., Acute viral infection..."
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Treatment Plan"
              value={treatmentPlan}
              onChange={(e) => setTreatmentPlan(e.target.value)}
              placeholder="e.g., Prescribed antibiotics, rest, and fluids..."
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Vital Signs
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Blood Pressure"
              value={bloodPressure}
              onChange={(e) => setBloodPressure(e.target.value)}
              placeholder="e.g., 120/80"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Temperature (°F)"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              placeholder="e.g., 98.6"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Heart Rate (bpm)"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              placeholder="e.g., 72"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Respiratory Rate"
              value={respiratoryRate}
              onChange={(e) => setRespiratoryRate(e.target.value)}
              placeholder="e.g., 16"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Weight (lbs)"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="e.g., 150"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Additional Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional observations or notes..."
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || (!isEditing && !patientId)}
        >
          {loading ? <CircularProgress size={24} /> : isEditing ? 'Update Record' : 'Create Record'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
