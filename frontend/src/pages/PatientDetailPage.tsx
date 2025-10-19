import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, gql } from '@apollo/client';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  CircularProgress,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Avatar,
  TextField,
} from '@mui/material';
import {
  ArrowBack,
  Person,
  Phone,
  Email,
  LocalHospital,
  Bloodtype,
  Cake,
  Warning,
  Favorite,
  MonitorHeart,
} from '@mui/icons-material';

const PATIENT_DETAIL_QUERY = gql`
  query PatientDetail($id: ID!) {
    patient(id: $id) {
      id
      patientId
      fullName
      firstName
      lastName
      dateOfBirth
      age
      gender
      bloodType
      phoneNumber
      email
      address
      emergencyContactName
      emergencyContactPhone
      medicalHistory
      insuranceProvider
      insurancePolicyNumber
      allergies
      active
      appointments {
        id
        scheduledAt
        status
        appointmentType
        doctor {
          fullName
        }
      }
      medicalRecords {
        id
        recordDate
        diagnosis
        symptoms
        treatmentPlan
        notes
        vitals
        doctor {
          fullName
        }
      }
      prescriptions {
        id
        medicationName
        dosage
        status
        doctor {
          fullName
        }
      }
    }
  }
`;

export const PatientDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const { loading, error, data } = useQuery(PATIENT_DETAIL_QUERY, {
    variables: { id },
  });

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error || !data?.patient) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading patient details</Typography>
      <Button onClick={() => navigate(-1)} sx={{ mt: 2 }}>Go Back</Button>
    </Box>
  );

  const patient = data.patient;

  return (
    <Box sx={{ p: 3 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

      <Grid container spacing={3}>
        {/* Patient Header */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', fontSize: '2rem' }}>
                  {patient.firstName[0]}{patient.lastName[0]}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" gutterBottom>
                    {patient.fullName}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Chip label={`ID: ${patient.patientId}`} />
                    <Chip label={`Age: ${patient.age}`} icon={<Cake />} />
                    <Chip label={patient.gender} sx={{ textTransform: 'capitalize' }} />
                    {patient.bloodType && <Chip label={patient.bloodType} icon={<Bloodtype />} color="error" />}
                    <Chip
                      label={patient.active ? 'Active' : 'Inactive'}
                      color={patient.active ? 'success' : 'default'}
                    />
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Contact Information */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person /> Contact Information
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Phone fontSize="small" color="action" />
                    <Typography variant="body2">{patient.phoneNumber || patient.contactNumber || 'N/A'}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email fontSize="small" color="action" />
                    <Typography variant="body2">{patient.email || 'N/A'}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Address</Typography>
                  <Typography variant="body2">{patient.address || 'N/A'}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Emergency Contact */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="warning" /> Emergency Contact
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Name</Typography>
                  <Typography variant="body2">{patient.emergencyContactName || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Phone</Typography>
                  <Typography variant="body2">{patient.emergencyContactPhone || 'N/A'}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Insurance Information */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Insurance Information
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Provider</Typography>
                  <Typography variant="body2">{patient.insuranceProvider || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Policy Number</Typography>
                  <Typography variant="body2">{patient.insurancePolicyNumber || 'N/A'}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Allergies */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="error" /> Allergies
              </Typography>
              <Divider sx={{ my: 2 }} />
              {patient.allergies && patient.allergies.length > 0 ? (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {patient.allergies.map((allergy: string, index: number) => (
                    <Chip key={index} label={allergy} color="error" variant="outlined" />
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">No known allergies</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Vitals by Date */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MonitorHeart color="primary" /> Vital Signs
                </Typography>
                <TextField
                  label="Select Date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  sx={{ minWidth: 200 }}
                />
              </Box>
              <Divider sx={{ mb: 2 }} />
              {(() => {
                // Get all vitals recorded on the selected date, sorted by recorded_at timestamp (most recent first)
                const selectedRecords = patient.medicalRecords
                  ?.filter((record: any) => {
                    const recordDate = record.recordDate.split('T')[0];
                    return recordDate === selectedDate && record.vitals && Object.keys(record.vitals).length > 0;
                  })
                  .sort((a: any, b: any) => {
                    // Sort by recorded_at timestamp within vitals, or fallback to recordDate
                    const timeA = a.vitals.recorded_at ? new Date(a.vitals.recorded_at).getTime() : new Date(a.recordDate).getTime();
                    const timeB = b.vitals.recorded_at ? new Date(b.vitals.recorded_at).getTime() : new Date(b.recordDate).getTime();
                    return timeB - timeA; // Most recent first
                  });

                if (selectedRecords && selectedRecords.length > 0) {
                  return (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {selectedRecords.map((record: any, index: number) => {
                        const vitals = record.vitals;
                        const recordedTime = vitals.recorded_at ? new Date(vitals.recorded_at).toLocaleTimeString() : 'Time not recorded';
                        return (
                          <Box key={record.id} sx={{
                            p: 2,
                            border: '1px solid',
                            borderColor: index === 0 ? 'primary.main' : 'divider',
                            borderRadius: 1,
                            bgcolor: index === 0 ? 'primary.50' : 'background.paper'
                          }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                              <Typography variant="subtitle1" fontWeight="bold">
                                Reading #{selectedRecords.length - index}
                                {vitals.reading_context && ` - ${vitals.reading_context}`}
                              </Typography>
                              <Chip
                                label={recordedTime}
                                size="small"
                                color={index === 0 ? 'primary' : 'default'}
                              />
                            </Box>
                            <Grid container spacing={2}>
                              {vitals.blood_pressure && (
                                <Grid item xs={6} sm={4}>
                                  <Typography variant="caption" color="text.secondary">BP</Typography>
                                  <Typography variant="body2" fontWeight="medium">{vitals.blood_pressure}</Typography>
                                </Grid>
                              )}
                              {vitals.heart_rate && (
                                <Grid item xs={6} sm={4}>
                                  <Typography variant="caption" color="text.secondary">HR</Typography>
                                  <Typography variant="body2" fontWeight="medium">{vitals.heart_rate} bpm</Typography>
                                </Grid>
                              )}
                              {vitals.temperature && (
                                <Grid item xs={6} sm={4}>
                                  <Typography variant="caption" color="text.secondary">Temp</Typography>
                                  <Typography variant="body2" fontWeight="medium">{vitals.temperature}°F</Typography>
                                </Grid>
                              )}
                              {vitals.respiratory_rate && (
                                <Grid item xs={6} sm={4}>
                                  <Typography variant="caption" color="text.secondary">RR</Typography>
                                  <Typography variant="body2" fontWeight="medium">{vitals.respiratory_rate} /min</Typography>
                                </Grid>
                              )}
                              {vitals.oxygen_saturation && (
                                <Grid item xs={6} sm={4}>
                                  <Typography variant="caption" color="text.secondary">O2 Sat</Typography>
                                  <Typography variant="body2" fontWeight="medium">{vitals.oxygen_saturation}%</Typography>
                                </Grid>
                              )}
                              {vitals.weight && (
                                <Grid item xs={6} sm={4}>
                                  <Typography variant="caption" color="text.secondary">Weight</Typography>
                                  <Typography variant="body2" fontWeight="medium">{vitals.weight} kg</Typography>
                                </Grid>
                              )}
                            </Grid>
                          </Box>
                        );
                      })}
                    </Box>
                  );
                } else {
                  return <Typography variant="body2" color="text.secondary">No vitals recorded on {new Date(selectedDate).toLocaleDateString()}</Typography>;
                }
              })()}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Appointments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Appointments
              </Typography>
              <Divider sx={{ my: 2 }} />
              <List>
                {patient.appointments?.slice(0, 5).map((appointment: any) => (
                  <ListItem key={appointment.id} divider>
                    <ListItemText
                      primary={new Date(appointment.scheduledAt).toLocaleDateString()}
                      secondary={`${appointment.appointmentType} - Dr. ${appointment.doctor.fullName}`}
                    />
                    <Chip label={appointment.status} size="small" />
                  </ListItem>
                ))}
                {(!patient.appointments || patient.appointments.length === 0) && (
                  <Typography variant="body2" color="text.secondary">No appointments</Typography>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Medical History */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Medical History
              </Typography>
              <Divider sx={{ my: 2 }} />
              <List>
                {patient.medicalRecords?.slice(0, 5).map((record: any) => (
                  <ListItem key={record.id} divider>
                    <ListItemText
                      primary={record.diagnosis || 'General checkup'}
                      secondary={`${new Date(record.recordDate).toLocaleDateString()} - Dr. ${record.doctor.fullName}`}
                    />
                  </ListItem>
                ))}
                {(!patient.medicalRecords || patient.medicalRecords.length === 0) && (
                  <Typography variant="body2" color="text.secondary">No medical records</Typography>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
