import React, { useState } from 'react';
import { useQuery, gql, useMutation } from '@apollo/client';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Menu,
  MenuItem,
  ListItemIcon,
} from '@mui/material';
import {
  CalendarToday,
  AccessTime,
  Person,
  Add,
  Edit,
  Delete,
  CheckCircle,
  Cancel,
  MoreVert,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { AppointmentForm } from '../components/forms/AppointmentForm';

const APPOINTMENTS_QUERY = gql`
  query Appointments($doctorId: ID) {
    allAppointments: appointments(doctorId: $doctorId) {
      id
      scheduledAt
      durationMinutes
      status
      appointmentType
      reason
      notes
      patient {
        id
        fullName
        age
        phoneNumber
      }
      doctor {
        id
        fullName
      }
    }
    todayAppointments: appointments(doctorId: $doctorId, today: true) {
      id
    }
    upcomingAppointments: appointments(doctorId: $doctorId, upcoming: true) {
      id
    }
  }
`;

const DELETE_APPOINTMENT = gql`
  mutation DeleteAppointment($id: ID!) {
    deleteAppointment(id: $id) {
      success
      errors
    }
  }
`;

const UPDATE_APPOINTMENT_STATUS = gql`
  mutation UpdateAppointmentStatus($id: ID!, $status: String!) {
    updateAppointment(id: $id, status: $status) {
      appointment {
        id
        status
      }
      errors
    }
  }
`;

export const AppointmentsPage: React.FC = () => {
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuAppointment, setMenuAppointment] = useState<any>(null);

  const { loading, error, data, refetch } = useQuery(APPOINTMENTS_QUERY, {
    variables: user?.role === 'doctor' ? { doctorId: user.id } : {},
  });

  const [deleteAppointment] = useMutation(DELETE_APPOINTMENT);
  const [updateAppointmentStatus] = useMutation(UPDATE_APPOINTMENT_STATUS);

  const handleAddAppointment = () => {
    setSelectedAppointment(null);
    setFormOpen(true);
  };

  const handleEditAppointment = (appointment: any) => {
    setSelectedAppointment(appointment);
    setFormOpen(true);
  };

  const handleDeleteClick = (appointment: any) => {
    setAppointmentToDelete(appointment);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (appointmentToDelete) {
      try {
        await deleteAppointment({ variables: { id: appointmentToDelete.id } });
        refetch();
        setDeleteDialogOpen(false);
        setAppointmentToDelete(null);
      } catch (err) {
        console.error('Error deleting appointment:', err);
      }
    }
  };

  const handleFormSuccess = () => {
    refetch();
  };

  const handleStatusChange = async (appointmentId: string, newStatus: string) => {
    try {
      await updateAppointmentStatus({
        variables: { id: appointmentId, status: newStatus }
      });
      refetch();
    } catch (err) {
      console.error('Error updating appointment status:', err);
    }
  };

  const isUpcoming = (scheduledAt: string) => {
    return new Date(scheduledAt) > new Date();
  };

  const isPast = (scheduledAt: string) => {
    return new Date(scheduledAt) <= new Date();
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, appointment: any) => {
    setAnchorEl(event.currentTarget);
    setMenuAppointment(appointment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuAppointment(null);
  };

  const handleQuickStatusChange = (newStatus: string) => {
    if (menuAppointment) {
      handleStatusChange(menuAppointment.id, newStatus);
    }
    handleMenuClose();
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading appointments: {error.message}</Typography>
    </Box>
  );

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

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
  };

  const filterAppointments = (appointments: any[]) => {
    if (tabValue === 0) return appointments; // All
    if (tabValue === 1) {
      // Upcoming: future appointments that are scheduled or confirmed
      return appointments.filter((a: any) =>
        isUpcoming(a.scheduledAt) &&
        (a.status === 'scheduled' || a.status === 'confirmed')
      );
    }
    if (tabValue === 2) return appointments.filter((a: any) => a.status === 'completed'); // Completed
    if (tabValue === 3) return appointments.filter((a: any) => a.status === 'cancelled'); // Cancelled
    return appointments;
  };

  const appointments = filterAppointments(data?.allAppointments || []);

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Appointments
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your appointment schedule
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAddAppointment}
        >
          New Appointment
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Today's Appointments
              </Typography>
              <Typography variant="h4">
                {data?.todayAppointments?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Upcoming
              </Typography>
              <Typography variant="h4">
                {data?.upcomingAppointments?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Appointments
              </Typography>
              <Typography variant="h4">
                {data?.allAppointments?.length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
        >
          <Tab label="All" />
          <Tab label="Upcoming" />
          <Tab label="Completed" />
          <Tab label="Cancelled" />
        </Tabs>

        <CardContent>
          <List>
            {appointments.map((appointment: any, index: number) => {
              const { date, time } = formatDateTime(appointment.scheduledAt);
              return (
                <React.Fragment key={appointment.id}>
                  <ListItem
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      py: 2,
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <Person fontSize="small" color="action" />
                        <Typography variant="h6">
                          {appointment.patient.fullName}
                        </Typography>
                        <Chip
                          label={appointment.status}
                          color={getStatusColor(appointment.status)}
                          size="small"
                        />
                      </Box>

                      <Box sx={{ display: 'flex', gap: 3, ml: 4, mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <CalendarToday fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {date}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <AccessTime fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {time} ({appointment.durationMinutes} min)
                          </Typography>
                        </Box>
                      </Box>

                      {appointment.appointmentType && (
                        <Typography variant="body2" sx={{ ml: 4 }}>
                          <strong>Type:</strong> {appointment.appointmentType}
                        </Typography>
                      )}

                      {appointment.reason && (
                        <Typography variant="body2" color="text.secondary" sx={{ ml: 4 }}>
                          <strong>Reason:</strong> {appointment.reason}
                        </Typography>
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {/* Quick status actions based on appointment timing */}
                      {isUpcoming(appointment.scheduledAt) && appointment.status !== 'cancelled' && (
                        <>
                          {appointment.status === 'scheduled' && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="success"
                              onClick={() => handleStatusChange(appointment.id, 'confirmed')}
                            >
                              Confirm
                            </Button>
                          )}
                        </>
                      )}
                      {isPast(appointment.scheduledAt) && appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                        <Button
                          size="small"
                          variant="outlined"
                          color="primary"
                          startIcon={<CheckCircle />}
                          onClick={() => handleStatusChange(appointment.id, 'completed')}
                        >
                          Mark Complete
                        </Button>
                      )}
                      <IconButton
                        size="small"
                        onClick={() => handleEditAppointment(appointment)}
                        color="secondary"
                        title="Edit Appointment"
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, appointment)}
                        title="More Actions"
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>
                  </ListItem>
                  {index < appointments.length - 1 && <Divider />}
                </React.Fragment>
              );
            })}
          </List>

          {appointments.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">
                No appointments found for this filter.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      <AppointmentForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleFormSuccess}
        appointment={selectedAppointment}
        defaultDoctorId={user?.role === 'doctor' ? user.id : undefined}
      />

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this appointment with {appointmentToDelete?.patient?.fullName}? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {menuAppointment && menuAppointment.status !== 'completed' && (
          <MenuItem onClick={() => handleQuickStatusChange('completed')}>
            <ListItemIcon>
              <CheckCircle fontSize="small" color="success" />
            </ListItemIcon>
            <Typography>Mark as Completed</Typography>
          </MenuItem>
        )}
        {menuAppointment && menuAppointment.status !== 'cancelled' && (
          <MenuItem onClick={() => handleQuickStatusChange('cancelled')}>
            <ListItemIcon>
              <Cancel fontSize="small" color="error" />
            </ListItemIcon>
            <Typography>Cancel Appointment</Typography>
          </MenuItem>
        )}
        {menuAppointment && menuAppointment.status === 'scheduled' && (
          <MenuItem onClick={() => handleQuickStatusChange('confirmed')}>
            <ListItemIcon>
              <CheckCircle fontSize="small" color="primary" />
            </ListItemIcon>
            <Typography>Confirm Appointment</Typography>
          </MenuItem>
        )}
        <Divider />
        <MenuItem
          onClick={() => {
            handleDeleteClick(menuAppointment);
            handleMenuClose();
          }}
        >
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          <Typography color="error">Delete Appointment</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};
