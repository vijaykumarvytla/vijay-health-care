import React, { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { Medication } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const DOCTOR_DASHBOARD_QUERY = gql`
  query DoctorDashboard($doctorId: ID!) {
    todaysAppointments: appointments(doctorId: $doctorId, today: true) {
      id
      scheduledAt
      status
      patient {
        id
        fullName
        age
        patientId
      }
      appointmentType
      reason
    }
    upcomingAppointments: appointments(doctorId: $doctorId, upcoming: true, limit: 5) {
      id
      scheduledAt
      patient {
        fullName
      }
    }
    recentMedicalRecords: medicalRecords(doctorId: $doctorId, limit: 10) {
      id
      recordDate
      patient {
        fullName
      }
      diagnosis
    }
    myPrescriptions: prescriptions(doctorId: $doctorId) {
      id
      medicationName
      dosage
      frequency
      durationDays
      status
      prescribedAt
      patient {
        id
        fullName
        patientId
      }
    }
    pendingLabTests: labTests(orderedBy: $doctorId, status: "pending") {
      id
      testType
      patient {
        fullName
      }
      orderedAt
    }
  }
`;

const CREATE_PRESCRIPTION = gql`
  mutation CreatePrescription(
    $patientId: ID!
    $doctorId: ID!
    $medicationName: String!
    $dosage: String!
    $frequency: String!
    $durationDays: Int!
    $instructions: String
    $prescribedAt: String!
  ) {
    createPrescription(
      patientId: $patientId
      doctorId: $doctorId
      medicationName: $medicationName
      dosage: $dosage
      frequency: $frequency
      durationDays: $durationDays
      instructions: $instructions
      prescribedAt: $prescribedAt
    ) {
      prescription {
        id
        medicationName
        status
      }
      errors
    }
  }
`;

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prescriptionDialogOpen, setPrescriptionDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    medicationName: '',
    dosage: '',
    frequency: '',
    durationDays: '',
    instructions: '',
  });

  const { loading, error, data, refetch } = useQuery(DOCTOR_DASHBOARD_QUERY, {
    variables: { doctorId: user?.id },
    skip: !user?.id,
  });

  const [createPrescription, { loading: creating }] = useMutation(CREATE_PRESCRIPTION);

  const handleOpenPrescriptionDialog = (patient: any) => {
    setSelectedPatient(patient);
    setPrescriptionDialogOpen(true);
  };

  const handleClosePrescriptionDialog = () => {
    setPrescriptionDialogOpen(false);
    setSelectedPatient(null);
    setPrescriptionForm({
      medicationName: '',
      dosage: '',
      frequency: '',
      durationDays: '',
      instructions: '',
    });
  };

  const handleCreatePrescription = async () => {
    if (!selectedPatient || !prescriptionForm.medicationName || !prescriptionForm.dosage ||
        !prescriptionForm.frequency || !prescriptionForm.durationDays) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const result = await createPrescription({
        variables: {
          patientId: selectedPatient.id,
          doctorId: user?.id,
          medicationName: prescriptionForm.medicationName,
          dosage: prescriptionForm.dosage,
          frequency: prescriptionForm.frequency,
          durationDays: parseInt(prescriptionForm.durationDays),
          instructions: prescriptionForm.instructions || null,
          prescribedAt: new Date().toISOString(),
        },
      });

      if (result.data?.createPrescription?.errors?.length > 0) {
        alert(`Error: ${result.data.createPrescription.errors.join(', ')}`);
      } else {
        alert(`Prescription sent to pharmacist for ${selectedPatient.fullName}`);
        handleClosePrescriptionDialog();
        refetch();
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography color="error">Error loading dashboard</Typography>;

  const getStatusColor = (status: string) => {
    const colors: Record<string, 'default' | 'primary' | 'success' | 'warning'> = {
      scheduled: 'primary',
      confirmed: 'success',
      in_progress: 'warning',
      completed: 'default',
    };
    return colors[status] || 'default';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Welcome, Dr. {user?.lastName}
      </Typography>

      <Grid container spacing={3}>
        {/* Today's Appointments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Today's Appointments ({data?.todaysAppointments?.length || 0})
              </Typography>
              <List>
                {data?.todaysAppointments?.map((appointment: any) => (
                  <ListItem key={appointment.id} divider>
                    <ListItemText
                      primary={appointment.patient.fullName}
                      secondary={
                        <>
                          <Typography component="span" variant="body2">
                            {new Date(appointment.scheduledAt).toLocaleTimeString()} -{' '}
                            {appointment.reason}
                          </Typography>
                          <br />
                          <Chip
                            label={appointment.status}
                            color={getStatusColor(appointment.status)}
                            size="small"
                            sx={{ mt: 1 }}
                          />
                        </>
                      }
                    />
                    <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => navigate(`/patients/${appointment.patient.id}`)}
                      >
                        View Details
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Medication />}
                        onClick={() => handleOpenPrescriptionDialog(appointment.patient)}
                      >
                        Send Prescription
                      </Button>
                    </Box>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Lab Tests */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Pending Lab Tests ({data?.pendingLabTests?.length || 0})
              </Typography>
              <List>
                {data?.pendingLabTests?.map((test: any) => (
                  <ListItem key={test.id} divider>
                    <ListItemText
                      primary={test.patient.fullName}
                      secondary={`${test.testType} - Ordered ${new Date(
                        test.orderedAt
                      ).toLocaleDateString()}`}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Medical Records */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Medical Records
              </Typography>
              <List>
                {data?.recentMedicalRecords?.map((record: any) => (
                  <ListItem key={record.id} divider>
                    <ListItemText
                      primary={record.patient.fullName}
                      secondary={`${record.diagnosis || 'No diagnosis'} - ${new Date(
                        record.recordDate
                      ).toLocaleDateString()}`}
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => navigate(`/patients/${record.patient.id}`)}
                    >
                      View Record
                    </Button>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* My Prescriptions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                My Prescriptions ({data?.myPrescriptions?.length || 0})
              </Typography>
              <List>
                {data?.myPrescriptions?.slice(0, 10).map((prescription: any) => (
                  <ListItem key={prescription.id} divider>
                    <ListItemText
                      primary={prescription.patient.fullName}
                      secondary={
                        <>
                          {prescription.medicationName} - {prescription.dosage}
                          <br />
                          {prescription.frequency} for {prescription.durationDays} days
                          <br />
                          <Chip
                            label={prescription.status}
                            color={prescription.status === 'pending' ? 'warning' : 'success'}
                            size="small"
                            sx={{ mt: 1 }}
                          />
                        </>
                      }
                    />
                    <Typography variant="caption" color="text.secondary">
                      {new Date(prescription.prescribedAt).toLocaleDateString()}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Send Prescription Dialog */}
      <Dialog
        open={prescriptionDialogOpen}
        onClose={handleClosePrescriptionDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Send Prescription to Pharmacist
          {selectedPatient && (
            <Typography variant="subtitle2" color="text.secondary">
              Patient: {selectedPatient.fullName} (ID: {selectedPatient.patientId})
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Medication Name"
                required
                value={prescriptionForm.medicationName}
                onChange={(e) =>
                  setPrescriptionForm({ ...prescriptionForm, medicationName: e.target.value })
                }
                placeholder="e.g., Amoxicillin"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Dosage"
                required
                value={prescriptionForm.dosage}
                onChange={(e) =>
                  setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })
                }
                placeholder="e.g., 500mg"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Frequency"
                required
                value={prescriptionForm.frequency}
                onChange={(e) =>
                  setPrescriptionForm({ ...prescriptionForm, frequency: e.target.value })
                }
                placeholder="e.g., Twice daily"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Duration (days)"
                type="number"
                required
                value={prescriptionForm.durationDays}
                onChange={(e) =>
                  setPrescriptionForm({ ...prescriptionForm, durationDays: e.target.value })
                }
                placeholder="e.g., 7"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Instructions (Optional)"
                multiline
                rows={3}
                value={prescriptionForm.instructions}
                onChange={(e) =>
                  setPrescriptionForm({ ...prescriptionForm, instructions: e.target.value })
                }
                placeholder="e.g., Take with food, avoid alcohol"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePrescriptionDialog}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreatePrescription}
            disabled={creating}
            startIcon={<Medication />}
          >
            {creating ? 'Sending...' : 'Send to Pharmacist'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
