import React, { useState } from 'react';
import { useQuery, gql } from '@apollo/client';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
} from '@mui/material';
import { Download, Assessment, People, LocalHospital, Assignment, BarChart } from '@mui/icons-material';

const REPORTS_QUERY = gql`
  query ReportsData {
    users {
      id
      fullName
      email
      role
      active
      employeeId
      department
      phoneNumber
    }
    patients {
      id
      fullName
      patientId
      active
      dateOfBirth
      phoneNumber
    }
    appointments {
      id
      scheduledAt
      status
      patient {
        fullName
      }
      doctor {
        fullName
      }
    }
    labTests {
      id
      status
      testType
    }
    prescriptions {
      id
      status
      medicationName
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
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

export const ReportsPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const { loading, error, data } = useQuery(REPORTS_QUERY);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Error loading reports: {error.message}</Alert>
      </Box>
    );
  }

  const stats = {
    totalUsers: data?.users?.length || 0,
    activeUsers: data?.users?.filter((u: any) => u.active).length || 0,
    doctors: data?.users?.filter((u: any) => u.role === 'doctor').length || 0,
    nurses: data?.users?.filter((u: any) => u.role === 'nurse').length || 0,
    totalPatients: data?.patients?.length || 0,
    activePatients: data?.patients?.filter((p: any) => p.active).length || 0,
    totalAppointments: data?.appointments?.length || 0,
    totalLabTests: data?.labTests?.length || 0,
    pendingLabTests: data?.labTests?.filter((t: any) => t.status === 'pending').length || 0,
    totalPrescriptions: data?.prescriptions?.length || 0,
    pendingPrescriptions: data?.prescriptions?.filter((p: any) => p.status === 'pending').length || 0,
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Reports
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View system-wide statistics and generate reports
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<Download />}
          onClick={() => {
            const csvContent = `Category,Metric,Value
Staff,Total Staff,${stats.totalUsers}
Staff,Active Staff,${stats.activeUsers}
Staff,Doctors,${stats.doctors}
Staff,Nurses,${stats.nurses}
Patients,Total Patients,${stats.totalPatients}
Patients,Active Patients,${stats.activePatients}
Appointments,Total Appointments,${stats.totalAppointments}
Lab Tests,Total Lab Tests,${stats.totalLabTests}
Lab Tests,Pending Lab Tests,${stats.pendingLabTests}
Prescriptions,Total Prescriptions,${stats.totalPrescriptions}
Prescriptions,Pending Prescriptions,${stats.pendingPrescriptions}`;
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `system-summary-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
          }}
        >
          EXPORT REPORT
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Total Patients
              </Typography>
              <Typography variant="h3">{stats.totalPatients}</Typography>
              <Typography variant="caption" color="success.main">
                +12% this month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Total Appointments
              </Typography>
              <Typography variant="h3">{stats.totalAppointments}</Typography>
              <Typography variant="caption" color="success.main">
                +8% this month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Active Staff
              </Typography>
              <Typography variant="h3">{stats.activeUsers}</Typography>
              <Typography variant="caption" color="text.secondary">
                Across all departments
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Lab Tests
              </Typography>
              <Typography variant="h3">{stats.totalLabTests}</Typography>
              <Typography variant="caption" color="text.secondary">
                This month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Staff Reports" />
          <Tab label="Patient Reports" />
          <Tab label="Appointment Reports" />
          <Tab label="Lab & Pharmacy" />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <People sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6">Staff Reports</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Comprehensive staff data and analytics
                    </Typography>
                  </Box>
                </Box>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="All Staff Report"
                      secondary={`${stats.totalUsers} total staff members`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const csvContent = `Name,Email,Role,Status,Employee ID,Department,Phone\n${data?.users
                          ?.map((u: any) => `"${u.fullName}","${u.email}","${u.role}","${u.active ? 'Active' : 'Inactive'}","${u.employeeId || ''}","${u.department || ''}","${u.phoneNumber || ''}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `staff-report-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Active Staff Report"
                      secondary={`${stats.activeUsers} active staff members`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const activeUsers = data?.users?.filter((u: any) => u.active);
                        const csvContent = `Name,Email,Role,Employee ID,Department,Phone\n${activeUsers
                          ?.map((u: any) => `"${u.fullName}","${u.email}","${u.role}","${u.employeeId || ''}","${u.department || ''}","${u.phoneNumber || ''}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `active-staff-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Staff by Role"
                      secondary="Breakdown by department and role"
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const roleStats = data?.users?.reduce((acc: any, user: any) => {
                          acc[user.role] = (acc[user.role] || 0) + 1;
                          return acc;
                        }, {});
                        const csvContent = `Role,Count\n${Object.entries(roleStats || {})
                          .map(([role, count]) => `"${role}",${count}`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `staff-by-role-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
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
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LocalHospital sx={{ fontSize: 40, color: 'success.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6">Patient Reports</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Patient demographics and statistics
                    </Typography>
                  </Box>
                </Box>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="All Patients Report"
                      secondary={`${stats.totalPatients} total patients`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const csvContent = `Patient ID,Name,Date of Birth,Phone,Status\n${data?.patients
                          ?.map((p: any) => `"${p.patientId}","${p.fullName}","${new Date(p.dateOfBirth).toLocaleDateString()}","${p.phoneNumber || ''}","${p.active ? 'Active' : 'Inactive'}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `patients-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Active Patients"
                      secondary={`${stats.activePatients} active patients`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const activePatients = data?.patients?.filter((p: any) => p.active);
                        const csvContent = `Patient ID,Name,Date of Birth,Phone\n${activePatients
                          ?.map((p: any) => `"${p.patientId}","${p.fullName}","${new Date(p.dateOfBirth).toLocaleDateString()}","${p.phoneNumber || ''}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.download = `active-patients-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Assignment sx={{ fontSize: 40, color: 'warning.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6">Appointment Reports</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Scheduling and attendance data
                    </Typography>
                  </Box>
                </Box>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="All Appointments"
                      secondary={`${stats.totalAppointments} total appointments`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const csvContent = `Date,Patient,Doctor,Status\n${data?.appointments
                          ?.map((a: any) => `"${new Date(a.scheduledAt).toLocaleString()}","${a.patient.fullName}","${a.doctor.fullName}","${a.status}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `appointments-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Appointments by Status"
                      secondary="Grouped by appointment status"
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const statusStats = data?.appointments?.reduce((acc: any, apt: any) => {
                          acc[apt.status] = (acc[apt.status] || 0) + 1;
                          return acc;
                        }, {});
                        const csvContent = `Status,Count\n${Object.entries(statusStats || {})
                          .map(([status, count]) => `"${status}",${count}`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `appointments-by-status-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Assessment sx={{ fontSize: 40, color: 'info.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6">Lab & Pharmacy Reports</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Lab tests and prescription analytics
                    </Typography>
                  </Box>
                </Box>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="Lab Tests Report"
                      secondary={`${stats.totalLabTests} total lab tests`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const csvContent = `Test Type,Status\n${data?.labTests
                          ?.map((t: any) => `"${t.testType}","${t.status}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `lab-tests-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Prescriptions Report"
                      secondary={`${stats.totalPrescriptions} total prescriptions`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const csvContent = `Medication,Status\n${data?.prescriptions
                          ?.map((p: any) => `"${p.medicationName}","${p.status}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `prescriptions-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      Download CSV
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>
    </Box>
  );
};
