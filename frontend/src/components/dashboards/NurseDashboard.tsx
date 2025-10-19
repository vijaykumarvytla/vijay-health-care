import React, { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import { apolloClient } from '../../apollo/client';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { Add, Favorite, LocalHospital } from '@mui/icons-material';

const NURSE_DASHBOARD_QUERY = gql`
  query NurseDashboard {
    todaysAppointments: appointments(today: true) {
      id
      scheduledAt
      status
      patient {
        id
        fullName
        patientId
        medicalRecords {
          id
          recordDate
          vitals
        }
      }
      doctor {
        fullName
      }
    }
    recentMedicalRecords: medicalRecords(limit: 15) {
      id
      patient {
        id
        fullName
      }
      doctor {
        fullName
      }
      recordDate
      vitals
    }
    todaysPrescriptions {
      id
      medicationName
      dosage
      frequency
      instructions
      status
      prescribedAt
      patient {
        id
        fullName
        patientId
      }
      doctor {
        fullName
      }
      medicationAdministrations {
        id
        administeredAt
        dosageGiven
        status
        administeredBy {
          fullName
        }
      }
    }
  }
`;

const UPDATE_VITALS = gql`
  mutation UpdateMedicalRecord($id: ID!, $vitals: JSON!) {
    updateMedicalRecord(id: $id, vitals: $vitals) {
      medicalRecord {
        id
        vitals
      }
      errors
    }
  }
`;

const CREATE_MEDICAL_RECORD = gql`
  mutation CreateMedicalRecord(
    $patientId: ID!
    $doctorId: ID!
    $recordDate: String!
    $vitals: JSON
    $notes: String
  ) {
    createMedicalRecord(
      patientId: $patientId
      doctorId: $doctorId
      recordDate: $recordDate
      vitals: $vitals
      notes: $notes
    ) {
      medicalRecord {
        id
      }
      errors
    }
  }
`;

const ADMINISTER_MEDICATION = gql`
  mutation AdministerMedication(
    $prescriptionId: ID!
    $patientId: ID!
    $dosageGiven: String!
    $route: String
    $status: String
    $notes: String
    $refusalReason: String
  ) {
    administerMedication(
      prescriptionId: $prescriptionId
      patientId: $patientId
      dosageGiven: $dosageGiven
      route: $route
      status: $status
      notes: $notes
      refusalReason: $refusalReason
    ) {
      medicationAdministration {
        id
      }
      errors
    }
  }
`;

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

export const NurseDashboard: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [vitalsDialogOpen, setVitalsDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [medicationDialogOpen, setMedicationDialogOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
  const [medicationForm, setMedicationForm] = useState({
    dosageGiven: '',
    route: 'oral',
    notes: '',
    status: 'administered',
    refusalReason: '',
  });
  const [vitalsForm, setVitalsForm] = useState({
    bloodPressure: '',
    heartRate: '',
    temperature: '',
    respiratoryRate: '',
    oxygenSaturation: '',
    weight: '',
    height: '',
    notes: '',
    readingContext: '', // e.g., "Before meal", "After meal", etc.
  });

  const { loading, error, data, refetch } = useQuery(NURSE_DASHBOARD_QUERY);
  const [updateVitals, { loading: updating }] = useMutation(UPDATE_VITALS);
  const [createMedicalRecord] = useMutation(CREATE_MEDICAL_RECORD);
  const [administerMedication, { loading: administeringMed }] = useMutation(ADMINISTER_MEDICATION);

  // Helper function to check if patient has vitals recorded today
  const hasVitalsRecordedToday = (patient: any) => {
    if (!patient.medicalRecords || patient.medicalRecords.length === 0) {
      return false;
    }

    const today = new Date().toISOString().split('T')[0];
    return patient.medicalRecords.some((record: any) => {
      const recordDate = record.recordDate.split('T')[0];
      return recordDate === today && record.vitals && Object.keys(record.vitals).length > 0;
    });
  };

  // Helper function to count how many vitals records were created today
  const getTodaysVitalsCount = (patient: any) => {
    if (!patient.medicalRecords || patient.medicalRecords.length === 0) {
      return 0;
    }

    const today = new Date().toISOString().split('T')[0];
    return patient.medicalRecords.filter((record: any) => {
      const recordDate = record.recordDate.split('T')[0];
      return recordDate === today && record.vitals && Object.keys(record.vitals).length > 0;
    }).length;
  };

  const handleRecordVitals = (patient: any) => {
    setSelectedPatient(patient);
    setVitalsDialogOpen(true);
  };

  const handleSubmitVitals = async () => {
    try {
      const vitalsData = {
        blood_pressure: vitalsForm.bloodPressure,
        heart_rate: parseInt(vitalsForm.heartRate),
        temperature: parseFloat(vitalsForm.temperature),
        respiratory_rate: parseInt(vitalsForm.respiratoryRate),
        oxygen_saturation: parseInt(vitalsForm.oxygenSaturation),
        weight: parseFloat(vitalsForm.weight),
        height: parseFloat(vitalsForm.height),
        recorded_at: new Date().toISOString(),
        recorded_by: 'nurse',
        reading_context: vitalsForm.readingContext, // Add context (before meal, after meal, etc.)
        notes: vitalsForm.notes,
      };

      // Create a new medical record with vitals
      // We need to find the doctor from the patient's appointments
      const { data: userData } = await  apolloClient.query({
        query: gql`query { currentUser { id } }`
      });

      await createMedicalRecord({
        variables: {
          patientId: selectedPatient.id,
          doctorId: userData?.currentUser?.id || '1', // Fallback to a default doctor ID
          recordDate: new Date().toISOString().split('T')[0],
          vitals: vitalsData,
          notes: vitalsForm.notes,
        },
      });

      // Close dialog and reset form
      setVitalsDialogOpen(false);
      setVitalsForm({
        bloodPressure: '',
        heartRate: '',
        temperature: '',
        respiratoryRate: '',
        oxygenSaturation: '',
        weight: '',
        height: '',
        notes: '',
        readingContext: '',
      });

      // Refetch data
      refetch();
    } catch (error) {
      console.error('Failed to record vitals:', error);
      alert('Failed to record vitals');
    }
  };

  const handleAdministerMedication = (prescription: any) => {
    setSelectedPrescription(prescription);
    setMedicationForm({
      ...medicationForm,
      dosageGiven: prescription.dosage, // Pre-fill with prescribed dosage
    });
    setMedicationDialogOpen(true);
  };

  const handleSubmitMedication = async () => {
    try {
      await administerMedication({
        variables: {
          prescriptionId: selectedPrescription.id,
          patientId: selectedPrescription.patient.id,
          dosageGiven: medicationForm.dosageGiven,
          route: medicationForm.route,
          status: medicationForm.status,
          notes: medicationForm.notes,
          refusalReason: medicationForm.status === 'refused' ? medicationForm.refusalReason : null,
        },
      });

      // Close dialog and reset form
      setMedicationDialogOpen(false);
      setMedicationForm({
        dosageGiven: '',
        route: 'oral',
        notes: '',
        status: 'administered',
        refusalReason: '',
      });

      // Refetch data
      refetch();
    } catch (error) {
      console.error('Failed to administer medication:', error);
      alert('Failed to administer medication');
    }
  };

  // Helper to check if prescription was administered today
  const wasAdministeredToday = (prescription: any) => {
    if (!prescription.medicationAdministrations || prescription.medicationAdministrations.length === 0) {
      return false;
    }

    const today = new Date().toISOString().split('T')[0];
    return prescription.medicationAdministrations.some((admin: any) => {
      const adminDate = new Date(admin.administeredAt).toISOString().split('T')[0];
      return adminDate === today && admin.status === 'administered';
    });
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography color="error">Error loading dashboard</Typography>;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Nurse Dashboard
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Today's Patients" />
          <Tab label="Vital Signs" />
          <Tab label="Medication Administration" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          {/* Pending Vitals Section */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: 'warning.main' }}>
                  Pending Vitals ({data?.todaysAppointments?.filter((apt: any) => !hasVitalsRecordedToday(apt.patient)).length || 0})
                </Typography>
                <List>
                  {data?.todaysAppointments
                    ?.filter((appointment: any) => !hasVitalsRecordedToday(appointment.patient))
                    .map((appointment: any) => (
                    <ListItem
                      key={appointment.id}
                      divider
                      sx={{
                        border: '1px solid #e0e0e0',
                        borderRadius: 1,
                        mb: 1,
                        bgcolor: 'background.paper',
                      }}
                    >
                      <LocalHospital sx={{ mr: 2, color: 'warning.main' }} />
                      <ListItemText
                        primary={
                          <Typography variant="h6">
                            {appointment.patient.fullName}
                          </Typography>
                        }
                        secondary={
                          <>
                            Patient ID: {appointment.patient.patientId}
                            <br />
                            Doctor: {appointment.doctor.fullName}
                            <br />
                            Time: {new Date(appointment.scheduledAt).toLocaleTimeString()}
                            <br />
                            <Chip
                              label={appointment.status}
                              size="small"
                              color="primary"
                              sx={{ mt: 1 }}
                            />
                          </>
                        }
                      />
                      <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                        <Button
                          variant="contained"
                          startIcon={<Favorite />}
                          onClick={() => handleRecordVitals(appointment.patient)}
                        >
                          Record Vitals
                        </Button>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Vitals Recorded Section */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: 'success.main' }}>
                  Vitals Recorded ({data?.todaysAppointments?.filter((apt: any) => hasVitalsRecordedToday(apt.patient)).length || 0})
                </Typography>
                <List>
                  {data?.todaysAppointments
                    ?.filter((appointment: any) => hasVitalsRecordedToday(appointment.patient))
                    .map((appointment: any) => (
                    <ListItem
                      key={appointment.id}
                      divider
                      sx={{
                        border: '1px solid #4caf50',
                        borderRadius: 1,
                        mb: 1,
                        bgcolor: '#f1f8f4',
                      }}
                    >
                      <Favorite sx={{ mr: 2, color: 'success.main' }} />
                      <ListItemText
                        primary={
                          <Typography variant="h6">
                            {appointment.patient.fullName}
                          </Typography>
                        }
                        secondary={
                          <>
                            Patient ID: {appointment.patient.patientId}
                            <br />
                            Doctor: {appointment.doctor.fullName}
                            <br />
                            Time: {new Date(appointment.scheduledAt).toLocaleTimeString()}
                            <br />
                            <Chip
                              label={`Vitals Recorded (${getTodaysVitalsCount(appointment.patient)}x today)`}
                              size="small"
                              color="success"
                              sx={{ mt: 1 }}
                            />
                          </>
                        }
                      />
                      <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                        <Button
                          variant="outlined"
                          color="success"
                          size="small"
                          startIcon={<Add />}
                          onClick={() => handleRecordVitals(appointment.patient)}
                        >
                          Record Again
                        </Button>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Vital Signs
                </Typography>
                <List>
                  {data?.recentMedicalRecords?.map((record: any) => (
                    <ListItem key={record.id} divider>
                      <ListItemText
                        primary={record.patient.fullName}
                        secondary={
                          <>
                            {new Date(record.recordDate).toLocaleString()}
                            {record.vitals && (
                              <Box sx={{ mt: 1 }}>
                                {record.vitals.blood_pressure && (
                                  <Chip
                                    label={`BP: ${record.vitals.blood_pressure}`}
                                    size="small"
                                    sx={{ mr: 0.5 }}
                                  />
                                )}
                                {record.vitals.heart_rate && (
                                  <Chip
                                    label={`HR: ${record.vitals.heart_rate}`}
                                    size="small"
                                    sx={{ mr: 0.5 }}
                                  />
                                )}
                                {record.vitals.temperature && (
                                  <Chip
                                    label={`Temp: ${record.vitals.temperature}°F`}
                                    size="small"
                                    sx={{ mr: 0.5 }}
                                  />
                                )}
                              </Box>
                            )}
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          {/* Pending Medications */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: 'warning.main' }}>
                  Pending Medications ({data?.todaysPrescriptions?.filter((rx: any) => !wasAdministeredToday(rx)).length || 0})
                </Typography>
                <List>
                  {data?.todaysPrescriptions
                    ?.filter((prescription: any) => !wasAdministeredToday(prescription))
                    .map((prescription: any) => (
                    <ListItem
                      key={prescription.id}
                      divider
                      sx={{
                        border: '1px solid #e0e0e0',
                        borderRadius: 1,
                        mb: 1,
                        bgcolor: 'background.paper',
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography variant="h6">
                            {prescription.medicationName}
                          </Typography>
                        }
                        secondary={
                          <>
                            Patient: {prescription.patient.fullName} ({prescription.patient.patientId})
                            <br />
                            Dosage: {prescription.dosage}
                            <br />
                            Frequency: {prescription.frequency}
                            <br />
                            Prescribed by: Dr. {prescription.doctor.fullName}
                            {prescription.instructions && (
                              <>
                                <br />
                                Instructions: {prescription.instructions}
                              </>
                            )}
                          </>
                        }
                      />
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => handleAdministerMedication(prescription)}
                      >
                        Administer
                      </Button>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Administered Medications */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: 'success.main' }}>
                  Administered Today ({data?.todaysPrescriptions?.filter((rx: any) => wasAdministeredToday(rx)).length || 0})
                </Typography>
                <List>
                  {data?.todaysPrescriptions
                    ?.filter((prescription: any) => wasAdministeredToday(prescription))
                    .map((prescription: any) => (
                    <ListItem
                      key={prescription.id}
                      divider
                      sx={{
                        border: '1px solid #4caf50',
                        borderRadius: 1,
                        mb: 1,
                        bgcolor: '#f1f8f4',
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography variant="h6">
                            {prescription.medicationName}
                          </Typography>
                        }
                        secondary={
                          <>
                            Patient: {prescription.patient.fullName}
                            <br />
                            Dosage: {prescription.dosage}
                            <br />
                            {prescription.medicationAdministrations
                              ?.filter((admin: any) => {
                                const adminDate = new Date(admin.administeredAt).toISOString().split('T')[0];
                                const today = new Date().toISOString().split('T')[0];
                                return adminDate === today;
                              })
                              .map((admin: any, idx: number) => (
                                <span key={idx}>
                                  Administered at: {new Date(admin.administeredAt).toLocaleTimeString()}
                                  <br />
                                  By: {admin.administeredBy.fullName}
                                  <br />
                                </span>
                              ))}
                            <Chip
                              label="Administered"
                              size="small"
                              color="success"
                              sx={{ mt: 1 }}
                            />
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Record Vitals Dialog */}
      <Dialog
        open={vitalsDialogOpen}
        onClose={() => setVitalsDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Record Vital Signs - {selectedPatient?.fullName}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Blood Pressure (mmHg)"
                fullWidth
                value={vitalsForm.bloodPressure}
                onChange={(e) =>
                  setVitalsForm({ ...vitalsForm, bloodPressure: e.target.value })
                }
                placeholder="120/80"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Heart Rate (bpm)"
                type="number"
                fullWidth
                value={vitalsForm.heartRate}
                onChange={(e) =>
                  setVitalsForm({ ...vitalsForm, heartRate: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Temperature (°F)"
                type="number"
                fullWidth
                value={vitalsForm.temperature}
                onChange={(e) =>
                  setVitalsForm({ ...vitalsForm, temperature: e.target.value })
                }
                inputProps={{ step: '0.1' }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Respiratory Rate (breaths/min)"
                type="number"
                fullWidth
                value={vitalsForm.respiratoryRate}
                onChange={(e) =>
                  setVitalsForm({ ...vitalsForm, respiratoryRate: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Oxygen Saturation (%)"
                type="number"
                fullWidth
                value={vitalsForm.oxygenSaturation}
                onChange={(e) =>
                  setVitalsForm({ ...vitalsForm, oxygenSaturation: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Weight (kg)"
                type="number"
                fullWidth
                value={vitalsForm.weight}
                onChange={(e) =>
                  setVitalsForm({ ...vitalsForm, weight: e.target.value })
                }
                inputProps={{ step: '0.1' }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Height (cm)"
                type="number"
                fullWidth
                value={vitalsForm.height}
                onChange={(e) =>
                  setVitalsForm({ ...vitalsForm, height: e.target.value })
                }
                inputProps={{ step: '0.1' }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Reading Context (Optional)</InputLabel>
                <Select
                  value={vitalsForm.readingContext}
                  label="Reading Context (Optional)"
                  onChange={(e) =>
                    setVitalsForm({ ...vitalsForm, readingContext: e.target.value })
                  }
                >
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="Before meal">Before meal</MenuItem>
                  <MenuItem value="After meal">After meal</MenuItem>
                  <MenuItem value="Fasting">Fasting</MenuItem>
                  <MenuItem value="Morning">Morning</MenuItem>
                  <MenuItem value="Afternoon">Afternoon</MenuItem>
                  <MenuItem value="Evening">Evening</MenuItem>
                  <MenuItem value="Before medication">Before medication</MenuItem>
                  <MenuItem value="After medication">After medication</MenuItem>
                  <MenuItem value="Pre-procedure">Pre-procedure</MenuItem>
                  <MenuItem value="Post-procedure">Post-procedure</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Notes"
                multiline
                rows={3}
                fullWidth
                value={vitalsForm.notes}
                onChange={(e) =>
                  setVitalsForm({ ...vitalsForm, notes: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVitalsDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSubmitVitals}
            variant="contained"
            disabled={updating}
          >
            {updating ? 'Recording...' : 'Record Vitals'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Administer Medication Dialog */}
      <Dialog
        open={medicationDialogOpen}
        onClose={() => setMedicationDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Administer Medication - {selectedPrescription?.medicationName}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Patient: {selectedPrescription?.patient.fullName}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Prescribed Dosage: {selectedPrescription?.dosage}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
              Frequency: {selectedPrescription?.frequency}
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Dosage Given"
                  fullWidth
                  required
                  value={medicationForm.dosageGiven}
                  onChange={(e) =>
                    setMedicationForm({ ...medicationForm, dosageGiven: e.target.value })
                  }
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Route</InputLabel>
                  <Select
                    value={medicationForm.route}
                    label="Route"
                    onChange={(e) =>
                      setMedicationForm({ ...medicationForm, route: e.target.value })
                    }
                  >
                    <MenuItem value="oral">Oral</MenuItem>
                    <MenuItem value="IV">IV (Intravenous)</MenuItem>
                    <MenuItem value="IM">IM (Intramuscular)</MenuItem>
                    <MenuItem value="subcutaneous">Subcutaneous</MenuItem>
                    <MenuItem value="topical">Topical</MenuItem>
                    <MenuItem value="inhalation">Inhalation</MenuItem>
                    <MenuItem value="rectal">Rectal</MenuItem>
                    <MenuItem value="sublingual">Sublingual</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={medicationForm.status}
                    label="Status"
                    onChange={(e) =>
                      setMedicationForm({ ...medicationForm, status: e.target.value })
                    }
                  >
                    <MenuItem value="administered">Administered</MenuItem>
                    <MenuItem value="refused">Refused by Patient</MenuItem>
                    <MenuItem value="held">Held</MenuItem>
                    <MenuItem value="missed">Missed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {medicationForm.status === 'refused' && (
                <Grid item xs={12}>
                  <TextField
                    label="Refusal Reason"
                    fullWidth
                    required
                    multiline
                    rows={2}
                    value={medicationForm.refusalReason}
                    onChange={(e) =>
                      setMedicationForm({ ...medicationForm, refusalReason: e.target.value })
                    }
                  />
                </Grid>
              )}

              <Grid item xs={12}>
                <TextField
                  label="Notes"
                  fullWidth
                  multiline
                  rows={3}
                  value={medicationForm.notes}
                  onChange={(e) =>
                    setMedicationForm({ ...medicationForm, notes: e.target.value })
                  }
                  placeholder="Any observations or patient response..."
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMedicationDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSubmitMedication}
            variant="contained"
            disabled={administeringMed}
          >
            {administeringMed ? 'Recording...' : 'Confirm Administration'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
