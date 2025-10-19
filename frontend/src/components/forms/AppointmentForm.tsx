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
  Autocomplete,
} from '@mui/material';
import { gql, useMutation, useQuery } from '@apollo/client';

const GET_PATIENTS_AND_DOCTORS = gql`
  query GetPatientsAndDoctors {
    patients {
      id
      fullName
      patientId
    }
    users(role: "doctor") {
      id
      fullName
    }
  }
`;

const CREATE_APPOINTMENT = gql`
  mutation CreateAppointment(
    $patientId: ID!
    $doctorId: ID!
    $scheduledAt: String!
    $appointmentType: String
    $reason: String
    $notes: String
  ) {
    createAppointment(
      patientId: $patientId
      doctorId: $doctorId
      scheduledAt: $scheduledAt
      appointmentType: $appointmentType
      reason: $reason
      notes: $notes
    ) {
      appointment {
        id
        scheduledAt
        status
        appointmentType
        patient {
          fullName
        }
        doctor {
          fullName
        }
      }
      errors
    }
  }
`;

const UPDATE_APPOINTMENT = gql`
  mutation UpdateAppointment(
    $id: ID!
    $scheduledAt: String
    $appointmentType: String
    $status: String
    $reason: String
    $notes: String
  ) {
    updateAppointment(
      id: $id
      scheduledAt: $scheduledAt
      appointmentType: $appointmentType
      status: $status
      reason: $reason
      notes: $notes
    ) {
      appointment {
        id
        scheduledAt
        status
        appointmentType
      }
      errors
    }
  }
`;

interface AppointmentFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  appointment?: any;
  defaultPatientId?: string;
  defaultDoctorId?: string;
}

export const AppointmentForm: React.FC<AppointmentFormProps> = ({
  open,
  onClose,
  onSuccess,
  appointment,
  defaultPatientId,
  defaultDoctorId,
}) => {
  const isEdit = !!appointment;

  const [formData, setFormData] = useState({
    patientId: defaultPatientId || '',
    doctorId: defaultDoctorId || '',
    scheduledAt: '',
    appointmentType: '',
    status: 'scheduled',
    reason: '',
    notes: '',
  });

  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const { data: options } = useQuery(GET_PATIENTS_AND_DOCTORS);
  const [createAppointment, { loading: creating, error: createError }] = useMutation(CREATE_APPOINTMENT);
  const [updateAppointment, { loading: updating, error: updateError }] = useMutation(UPDATE_APPOINTMENT);

  useEffect(() => {
    // Clear validation errors when dialog opens/closes
    setValidationErrors([]);

    if (appointment) {
      // Editing existing appointment - populate form
      const scheduledDate = new Date(appointment.scheduledAt);
      const formattedDate = scheduledDate.toISOString().slice(0, 16);

      setFormData({
        patientId: appointment.patient?.id || '',
        doctorId: appointment.doctor?.id || '',
        scheduledAt: formattedDate,
        appointmentType: appointment.appointmentType || '',
        status: appointment.status || 'scheduled',
        reason: appointment.reason || '',
        notes: appointment.notes || '',
      });
    } else if (open) {
      // Creating new appointment - reset form
      setFormData({
        patientId: defaultPatientId || '',
        doctorId: defaultDoctorId || '',
        scheduledAt: '',
        appointmentType: '',
        status: 'scheduled',
        reason: '',
        notes: '',
      });
    }
  }, [appointment, defaultPatientId, defaultDoctorId, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: newValue,
    });
  };

  const handleSubmit = async () => {
    try {
      // Clear previous validation errors
      setValidationErrors([]);

      if (isEdit) {
        const variables: any = {
          id: appointment.id,
        };

        // Only include fields that have values
        if (formData.scheduledAt) {
          // Convert datetime-local format to ISO 8601
          variables.scheduledAt = new Date(formData.scheduledAt).toISOString();
        }
        if (formData.appointmentType) variables.appointmentType = formData.appointmentType;
        if (formData.status) variables.status = formData.status;
        if (formData.reason) variables.reason = formData.reason;
        if (formData.notes) variables.notes = formData.notes;

        const { data } = await updateAppointment({
          variables,
        });
        if (data.updateAppointment.errors.length === 0) {
          onSuccess();
          onClose();
        } else {
          setValidationErrors(data.updateAppointment.errors);
        }
      } else {
        // Convert datetime-local format to ISO 8601
        const scheduledAtISO = new Date(formData.scheduledAt).toISOString();

        const variables: any = {
          patientId: formData.patientId,
          doctorId: formData.doctorId,
          scheduledAt: scheduledAtISO,
        };

        // Only include optional fields that have values
        if (formData.appointmentType) variables.appointmentType = formData.appointmentType;
        if (formData.reason) variables.reason = formData.reason;
        if (formData.notes) variables.notes = formData.notes;

        const { data } = await createAppointment({
          variables,
        });
        if (data.createAppointment.errors.length === 0) {
          onSuccess();
          onClose();
        } else {
          setValidationErrors(data.createAppointment.errors);
        }
      }
    } catch (err: any) {
      console.error('Error saving appointment:', err);
      setValidationErrors([err.message || 'Failed to save appointment']);
    }
  };

  const error = createError || updateError;
  const loading = creating || updating;

  const patients = options?.patients || [];
  const doctors = options?.users || [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{isEdit ? 'Edit Appointment' : 'Schedule New Appointment'}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error.message}
          </Alert>
        )}
        {validationErrors.length > 0 && (
          <Alert severity="error" sx={{ mb: 2 }}>
            <strong>Unable to schedule appointment:</strong>
            <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
              {validationErrors.map((err, index) => (
                <li key={index}>{err}</li>
              ))}
            </ul>
          </Alert>
        )}
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {!isEdit && (
            <>
              <Grid item xs={12} md={6}>
                <Autocomplete
                  options={patients}
                  getOptionLabel={(option: any) => `${option.fullName} (${option.patientId})`}
                  value={patients.find((p: any) => p.id === formData.patientId) || null}
                  onChange={(_, newValue) => {
                    setFormData({ ...formData, patientId: newValue?.id || '' });
                  }}
                  renderInput={(params) => (
                    <TextField {...params} label="Patient" required />
                  )}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Autocomplete
                  options={doctors}
                  getOptionLabel={(option: any) => option.fullName}
                  value={doctors.find((d: any) => d.id === formData.doctorId) || null}
                  onChange={(_, newValue) => {
                    setFormData({ ...formData, doctorId: newValue?.id || '' });
                  }}
                  renderInput={(params) => (
                    <TextField {...params} label="Doctor" required />
                  )}
                />
              </Grid>
            </>
          )}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required
              label="Scheduled Date & Time"
              name="scheduledAt"
              type="datetime-local"
              value={formData.scheduledAt}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              select
              label="Appointment Type"
              name="appointmentType"
              value={formData.appointmentType}
              onChange={handleChange}
            >
              <MenuItem value="">None</MenuItem>
              <MenuItem value="consultation">Consultation</MenuItem>
              <MenuItem value="follow_up">Follow-up</MenuItem>
              <MenuItem value="checkup">Check-up</MenuItem>
              <MenuItem value="emergency">Emergency</MenuItem>
              <MenuItem value="routine">Routine</MenuItem>
            </TextField>
          </Grid>
          {isEdit && (
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <MenuItem value="scheduled">Scheduled</MenuItem>
                <MenuItem value="confirmed">Confirmed</MenuItem>
                <MenuItem value="in_progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </TextField>
            </Grid>
          )}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Reason for Visit"
              name="reason"
              multiline
              rows={2}
              value={formData.reason}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Notes"
              name="notes"
              multiline
              rows={3}
              value={formData.notes}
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
          disabled={loading || !formData.patientId || !formData.doctorId || !formData.scheduledAt}
        >
          {loading ? 'Saving...' : isEdit ? 'Update' : 'Schedule'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
