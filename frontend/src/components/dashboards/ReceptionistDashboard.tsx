import React, { useState } from 'react';
import { useQuery, gql } from '@apollo/client';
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
  CircularProgress,
} from '@mui/material';
import { Add, CalendarToday, People, EventAvailable } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { AppointmentForm } from '../forms/AppointmentForm';

const RECEPTIONIST_DASHBOARD_QUERY = gql`
  query ReceptionistDashboard {
    todaysAppointments: appointments(today: true) {
      id
      scheduledAt
      status
      patient {
        id
        fullName
        patientId
      }
      doctor {
        id
        fullName
      }
      appointmentType
    }
    upcomingAppointments: appointments(upcoming: true, limit: 10) {
      id
      scheduledAt
      patient {
        id
        fullName
      }
      doctor {
        id
        fullName
      }
    }
    allPatients: patients {
      id
    }
    allAppointments: appointments {
      id
    }
  }
`;

export const ReceptionistDashboard: React.FC = () => {
  const [appointmentDialogOpen, setAppointmentDialogOpen] = useState(false);
  const navigate = useNavigate();

  const { loading, error, data, refetch } = useQuery(RECEPTIONIST_DASHBOARD_QUERY);

  const handleFormSuccess = () => {
    refetch();
  };

  const getStatusColor = (status: string): 'default' | 'primary' | 'success' | 'warning' | 'error' => {
    const colors: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
      scheduled: 'primary',
      confirmed: 'success',
      in_progress: 'warning',
      completed: 'default',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading dashboard: {error.message}</Typography>
    </Box>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Receptionist Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage appointments and patient registration
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<Add />}
            onClick={() => navigate('/patients')}
          >
            Register Patient
          </Button>
          <Button
            variant="contained"
            startIcon={<CalendarToday />}
            onClick={() => setAppointmentDialogOpen(true)}
          >
            New Appointment
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CalendarToday color="primary" sx={{ mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  Today's Appointments
                </Typography>
              </Box>
              <Typography variant="h3">
                {data?.todaysAppointments?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <EventAvailable color="success" sx={{ mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  Upcoming Appointments
                </Typography>
              </Box>
              <Typography variant="h3">
                {data?.upcomingAppointments?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <People color="secondary" sx={{ mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  Total Patients
                </Typography>
              </Box>
              <Typography variant="h3">
                {data?.allPatients?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Today's Appointments */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CalendarToday sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Today's Appointments
                  </Typography>
                </Box>
                <Button
                  size="small"
                  onClick={() => navigate('/appointments')}
                >
                  View All
                </Button>
              </Box>
              <List>
                {data?.todaysAppointments?.length > 0 ? (
                  data.todaysAppointments.map((appointment: any) => (
                    <ListItem
                      key={appointment.id}
                      divider
                      sx={{
                        border: '1px solid #e0e0e0',
                        borderRadius: 1,
                        mb: 1,
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                      }}
                    >
                      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <ListItemText
                          primary={
                            <Box>
                              <Typography variant="subtitle1" fontWeight="medium">
                                {appointment.patient.fullName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                ID: {appointment.patient.patientId}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <Box sx={{ mt: 1 }}>
                              <Typography variant="body2" color="text.secondary">
                                Dr. {appointment.doctor.fullName}
                              </Typography>
                              <Typography variant="body2" sx={{ mt: 0.5 }}>
                                {new Date(appointment.scheduledAt).toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </Typography>
                            </Box>
                          }
                        />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-end' }}>
                          <Chip
                            label={appointment.status}
                            color={getStatusColor(appointment.status)}
                            size="small"
                          />
                          {appointment.appointmentType && (
                            <Chip
                              label={appointment.appointmentType}
                              variant="outlined"
                              size="small"
                            />
                          )}
                        </Box>
                      </Box>
                    </ListItem>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                    No appointments scheduled for today
                  </Typography>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Appointments */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upcoming Appointments
              </Typography>
              <List>
                {data?.upcomingAppointments?.length > 0 ? (
                  data.upcomingAppointments.map((appointment: any) => (
                    <ListItem key={appointment.id} divider>
                      <ListItemText
                        primary={appointment.patient.fullName}
                        secondary={
                          <>
                            Dr. {appointment.doctor.fullName}
                            <br />
                            {new Date(appointment.scheduledAt).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </>
                        }
                      />
                    </ListItem>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                    No upcoming appointments
                  </Typography>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/patients')}
                  startIcon={<People />}
                >
                  View All Patients
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/appointments')}
                  startIcon={<CalendarToday />}
                >
                  Manage Appointments
                </Button>
                <Button
                  variant="contained"
                  onClick={() => setAppointmentDialogOpen(true)}
                  startIcon={<Add />}
                >
                  Schedule Appointment
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Appointment Form Dialog */}
      <AppointmentForm
        open={appointmentDialogOpen}
        onClose={() => setAppointmentDialogOpen(false)}
        onSuccess={handleFormSuccess}
      />
    </Box>
  );
};
