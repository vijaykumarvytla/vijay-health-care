import React, { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  InputAdornment,
  TableContainer,
  Paper,
} from '@mui/material';
import { Add, People, LocalHospital, Assignment, Edit, Delete, Search, Visibility, Download, Assessment, BarChart } from '@mui/icons-material';

const ADMIN_DASHBOARD_QUERY = gql`
  query AdminDashboard {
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

const CREATE_USER = gql`
  mutation CreateUser(
    $email: String!
    $password: String!
    $firstName: String!
    $lastName: String!
    $role: String!
    $phoneNumber: String
    $employeeId: String
    $department: String
  ) {
    createUser(
      email: $email
      password: $password
      firstName: $firstName
      lastName: $lastName
      role: $role
      phoneNumber: $phoneNumber
      employeeId: $employeeId
      department: $department
    ) {
      user {
        id
        fullName
        role
      }
      errors
    }
  }
`;

const UPDATE_USER = gql`
  mutation UpdateUser(
    $id: ID!
    $email: String
    $password: String
    $firstName: String
    $lastName: String
    $role: String
    $phoneNumber: String
    $employeeId: String
    $department: String
  ) {
    updateUser(
      id: $id
      email: $email
      password: $password
      firstName: $firstName
      lastName: $lastName
      role: $role
      phoneNumber: $phoneNumber
      employeeId: $employeeId
      department: $department
    ) {
      user {
        id
        fullName
        role
      }
      errors
    }
  }
`;

const DEACTIVATE_USER = gql`
  mutation DeactivateUser($id: ID!) {
    deactivateUser(id: $id) {
      user {
        id
        active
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

export const AdminDashboard: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [userForm, setUserForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'receptionist',
    phoneNumber: '',
    employeeId: '',
    department: '',
  });

  const { loading, error, data, refetch } = useQuery(ADMIN_DASHBOARD_QUERY);
  const [createUser, { loading: creating }] = useMutation(CREATE_USER);
  const [updateUser, { loading: updating }] = useMutation(UPDATE_USER);
  const [deactivateUser] = useMutation(DEACTIVATE_USER);

  const handleCreateUser = async () => {
    if (!userForm.email || !userForm.password || !userForm.firstName || !userForm.lastName) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const { data } = await createUser({
        variables: {
          email: userForm.email,
          password: userForm.password,
          firstName: userForm.firstName,
          lastName: userForm.lastName,
          role: userForm.role,
          phoneNumber: userForm.phoneNumber || null,
          employeeId: userForm.employeeId || null,
          department: userForm.department || null,
        },
      });

      if (data?.createUser?.errors?.length > 0) {
        alert(`Error: ${data.createUser.errors.join(', ')}`);
        return;
      }

      alert('Staff member created successfully!');
      setUserDialogOpen(false);
      resetForm();
      refetch();
    } catch (error: any) {
      console.error('Failed to create user:', error);
      alert(`Failed to create user: ${error.message}`);
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;

    try {
      const { data } = await updateUser({
        variables: {
          id: selectedUser.id,
          firstName: userForm.firstName,
          lastName: userForm.lastName,
          email: userForm.email,
          role: userForm.role,
          phoneNumber: userForm.phoneNumber || null,
          employeeId: userForm.employeeId || null,
          department: userForm.department || null,
          password: userForm.password || null,
        },
      });

      if (data?.updateUser?.errors?.length > 0) {
        alert(`Error: ${data.updateUser.errors.join(', ')}`);
        return;
      }

      alert('Staff member updated successfully!');
      setUserDialogOpen(false);
      setEditMode(false);
      setSelectedUser(null);
      resetForm();
      refetch();
    } catch (error: any) {
      console.error('Failed to update user:', error);
      alert(`Failed to update user: ${error.message}`);
    }
  };

  const handleEditClick = (user: any) => {
    setSelectedUser(user);
    setEditMode(true);
    setUserForm({
      email: user.email,
      password: '',
      firstName: user.fullName.split(' ')[0],
      lastName: user.fullName.split(' ').slice(1).join(' '),
      role: user.role,
      phoneNumber: user.phoneNumber || '',
      employeeId: user.employeeId || '',
      department: user.department || '',
    });
    setUserDialogOpen(true);
  };

  const handleViewClick = (user: any) => {
    setSelectedUser(user);
    setViewDialogOpen(true);
  };

  const handleDeactivateClick = async (user: any) => {
    if (!confirm(`Are you sure you want to ${user.active ? 'deactivate' : 'activate'} ${user.fullName}?`)) {
      return;
    }

    try {
      const { data } = await deactivateUser({
        variables: { id: user.id },
      });

      if (data?.deactivateUser?.errors?.length > 0) {
        alert(`Error: ${data.deactivateUser.errors.join(', ')}`);
        return;
      }

      alert(`Staff member ${user.active ? 'deactivated' : 'activated'} successfully!`);
      refetch();
    } catch (error: any) {
      console.error('Failed to deactivate user:', error);
      alert(`Failed to deactivate user: ${error.message}`);
    }
  };

  const resetForm = () => {
    setUserForm({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      role: 'receptionist',
      phoneNumber: '',
      employeeId: '',
      department: '',
    });
  };

  const handleAddNewClick = () => {
    setEditMode(false);
    setSelectedUser(null);
    resetForm();
    setUserDialogOpen(true);
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) {
    console.error('AdminDashboard error:', error);
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error" variant="h6" gutterBottom>Error loading dashboard</Typography>
        <Typography color="error">{error.message}</Typography>
        <Typography variant="body2" sx={{ mt: 2 }}>
          Please check the browser console for more details.
        </Typography>
      </Box>
    );
  }

  const getRoleColor = (role: string) => {
    const colors: Record<string, 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error'> = {
      admin: 'error',
      doctor: 'primary',
      nurse: 'success',
      lab_technician: 'secondary',
      pharmacist: 'warning',
      receptionist: 'default',
    };
    return colors[role] || 'default';
  };

  const stats = {
    totalUsers: data?.users?.length || 0,
    activeUsers: data?.users?.filter((u: any) => u.active).length || 0,
    totalPatients: data?.patients?.length || 0,
    totalAppointments: data?.appointments?.length || 0,
    pendingLabTests: data?.labTests?.filter((t: any) => t.status === 'pending').length || 0,
    pendingPrescriptions: data?.prescriptions?.filter((p: any) => p.status === 'pending').length || 0,
  };

  const filteredUsers = data?.users?.filter((user: any) =>
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.employeeId?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <People color="primary" sx={{ fontSize: 40 }} />
              <Typography variant="h4">{stats.totalUsers}</Typography>
              <Typography variant="body2" color="text.secondary">
                Total Staff
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <People color="success" sx={{ fontSize: 40 }} />
              <Typography variant="h4">{stats.activeUsers}</Typography>
              <Typography variant="body2" color="text.secondary">
                Active Staff
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <LocalHospital color="info" sx={{ fontSize: 40 }} />
              <Typography variant="h4">{stats.totalPatients}</Typography>
              <Typography variant="body2" color="text.secondary">
                Patients
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Assignment color="warning" sx={{ fontSize: 40 }} />
              <Typography variant="h4">{stats.totalAppointments}</Typography>
              <Typography variant="body2" color="text.secondary">
                Appointments
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h4">{stats.pendingLabTests}</Typography>
              <Typography variant="body2" color="text.secondary">
                Pending Lab Tests
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label={`Staff Management (${stats.totalUsers})`} />
          <Tab label={`Patients (${stats.totalPatients})`} />
          <Tab label="System Overview" />
          <Tab label="Reports" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <TextField
            placeholder="Search staff by name, email, role, or employee ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: '400px' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddNewClick}
          >
            Add New Staff
          </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Employee ID</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user: any) => (
                <TableRow key={user.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {user.fullName}
                    </Typography>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Chip
                      label={user.role.replace('_', ' ')}
                      color={getRoleColor(user.role)}
                      size="small"
                      sx={{ textTransform: 'capitalize' }}
                    />
                  </TableCell>
                  <TableCell>{user.employeeId || '-'}</TableCell>
                  <TableCell>{user.department || '-'}</TableCell>
                  <TableCell>{user.phoneNumber || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={user.active ? 'Active' : 'Inactive'}
                      color={user.active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleViewClick(user)}
                      color="primary"
                      title="View Details"
                    >
                      <Visibility />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleEditClick(user)}
                      color="secondary"
                      title="Edit"
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeactivateClick(user)}
                      color={user.active ? 'error' : 'success'}
                      title={user.active ? 'Deactivate' : 'Activate'}
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredUsers.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <People sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography color="text.secondary">
              {searchTerm ? 'No staff members found matching your search.' : 'No staff members found.'}
            </Typography>
          </Box>
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Typography variant="h6" gutterBottom>
          Patient Management
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Patient ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Date of Birth</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data?.patients?.map((patient: any) => (
                <TableRow key={patient.id} hover>
                  <TableCell>{patient.patientId}</TableCell>
                  <TableCell>{patient.fullName}</TableCell>
                  <TableCell>
                    {new Date(patient.dateOfBirth).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{patient.phoneNumber || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={patient.active ? 'Active' : 'Inactive'}
                      color={patient.active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button size="small" variant="outlined">View</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Appointments
                </Typography>
                <List>
                  {data?.appointments?.slice(0, 10).map((appointment: any) => (
                    <ListItem key={appointment.id} divider>
                      <ListItemText
                        primary={`${appointment.patient.fullName} → Dr. ${appointment.doctor.fullName}`}
                        secondary={new Date(appointment.scheduledAt).toLocaleString()}
                      />
                      <Chip label={appointment.status} size="small" />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  System Activity
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  Total Medical Records: {data?.appointments?.length || 0}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  Pending Lab Tests: {stats.pendingLabTests}
                </Typography>
                <Typography variant="body1">
                  Pending Prescriptions: {stats.pendingPrescriptions}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <Typography variant="h5" gutterBottom>
          Reports & Analytics
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Generate and download comprehensive reports
        </Typography>

        <Grid container spacing={3}>
          {/* Staff Reports */}
          <Grid item xs={12} md={6}>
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
                      size="small"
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
                      CSV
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
                      size="small"
                      onClick={() => {
                        const activeUsers = data?.users?.filter((u: any) => u.active);
                        const csvContent = `Name,Email,Role,Employee ID,Department,Phone\n${activeUsers
                          ?.map((u: any) => `"${u.fullName}","${u.email}","${u.role}","${u.employeeId || ''}","${u.department || ''}","${u.phoneNumber || ''}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `active-staff-report-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      CSV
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
                      size="small"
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
                      CSV
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Patient Reports */}
          <Grid item xs={12} md={6}>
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
                      size="small"
                      onClick={() => {
                        const csvContent = `Patient ID,Name,Date of Birth,Phone,Status\n${data?.patients
                          ?.map((p: any) => `"${p.patientId}","${p.fullName}","${new Date(p.dateOfBirth).toLocaleDateString()}","${p.phoneNumber || ''}","${p.active ? 'Active' : 'Inactive'}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `patients-report-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      CSV
                    </Button>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Active Patients"
                      secondary={`${data?.patients?.filter((p: any) => p.active).length || 0} active patients`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      size="small"
                      onClick={() => {
                        const activePatients = data?.patients?.filter((p: any) => p.active);
                        const csvContent = `Patient ID,Name,Date of Birth,Phone\n${activePatients
                          ?.map((p: any) => `"${p.patientId}","${p.fullName}","${new Date(p.dateOfBirth).toLocaleDateString()}","${p.phoneNumber || ''}"`)
                          .join('\n')}`;
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `active-patients-${new Date().toISOString().split('T')[0]}.csv`;
                        a.click();
                      }}
                    >
                      CSV
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Appointments Reports */}
          <Grid item xs={12} md={6}>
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
                      size="small"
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
                      CSV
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
                      size="small"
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
                      CSV
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Lab Tests & Prescriptions Reports */}
          <Grid item xs={12} md={6}>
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
                      secondary={`${data?.labTests?.length || 0} total lab tests`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      size="small"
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
                      CSV
                    </Button>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Prescriptions Report"
                      secondary={`${data?.prescriptions?.length || 0} total prescriptions`}
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      size="small"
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
                      CSV
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* System Summary Report */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <BarChart sx={{ fontSize: 40, color: 'error.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6">System Summary Report</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Complete system overview and statistics
                    </Typography>
                  </Box>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<Download />}
                  onClick={() => {
                    const csvContent = `Category,Metric,Value
Staff,Total Staff,${stats.totalUsers}
Staff,Active Staff,${stats.activeUsers}
Staff,Doctors,${stats.doctors}
Staff,Nurses,${stats.nurses}
Patients,Total Patients,${stats.totalPatients}
Patients,Active Patients,${data?.patients?.filter((p: any) => p.active).length || 0}
Appointments,Total Appointments,${stats.totalAppointments}
Lab Tests,Total Lab Tests,${data?.labTests?.length || 0}
Lab Tests,Pending Lab Tests,${stats.pendingLabTests}
Prescriptions,Total Prescriptions,${data?.prescriptions?.length || 0}
Prescriptions,Pending Prescriptions,${stats.pendingPrescriptions}`;
                    const blob = new Blob([csvContent], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `system-summary-${new Date().toISOString().split('T')[0]}.csv`;
                    a.click();
                  }}
                >
                  Download Complete System Report
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Create/Edit User Dialog */}
      <Dialog
        open={userDialogOpen}
        onClose={() => {
          setUserDialogOpen(false);
          setEditMode(false);
          setSelectedUser(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editMode ? 'Edit Staff Member' : 'Add New Staff Member'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="First Name"
                fullWidth
                required
                value={userForm.firstName}
                onChange={(e) =>
                  setUserForm({ ...userForm, firstName: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Last Name"
                fullWidth
                required
                value={userForm.lastName}
                onChange={(e) =>
                  setUserForm({ ...userForm, lastName: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                required
                value={userForm.email}
                onChange={(e) =>
                  setUserForm({ ...userForm, email: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Password"
                type="password"
                fullWidth
                required={!editMode}
                placeholder={editMode ? 'Leave blank to keep current password' : ''}
                value={userForm.password}
                onChange={(e) =>
                  setUserForm({ ...userForm, password: e.target.value })
                }
                helperText={editMode ? 'Leave blank to keep current password' : 'Required'}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                label="Role"
                fullWidth
                required
                value={userForm.role}
                onChange={(e) =>
                  setUserForm({ ...userForm, role: e.target.value })
                }
              >
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="doctor">Doctor</MenuItem>
                <MenuItem value="nurse">Nurse</MenuItem>
                <MenuItem value="lab_technician">Lab Technician</MenuItem>
                <MenuItem value="pharmacist">Pharmacist</MenuItem>
                <MenuItem value="receptionist">Receptionist</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Phone Number"
                fullWidth
                value={userForm.phoneNumber}
                onChange={(e) =>
                  setUserForm({ ...userForm, phoneNumber: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Employee ID"
                fullWidth
                value={userForm.employeeId}
                onChange={(e) =>
                  setUserForm({ ...userForm, employeeId: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Department"
                fullWidth
                value={userForm.department}
                onChange={(e) =>
                  setUserForm({ ...userForm, department: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setUserDialogOpen(false);
            setEditMode(false);
            setSelectedUser(null);
          }}>
            Cancel
          </Button>
          <Button
            onClick={editMode ? handleUpdateUser : handleCreateUser}
            variant="contained"
            disabled={creating || updating}
          >
            {creating || updating ? 'Saving...' : editMode ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View User Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => {
          setViewDialogOpen(false);
          setSelectedUser(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Staff Member Details</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Full Name
              </Typography>
              <Typography variant="body1" fontWeight="medium">
                {selectedUser?.fullName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Email
              </Typography>
              <Typography variant="body1" fontWeight="medium">
                {selectedUser?.email}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Role
              </Typography>
              <Chip
                label={selectedUser?.role.replace('_', ' ')}
                color={getRoleColor(selectedUser?.role)}
                size="small"
                sx={{ textTransform: 'capitalize', mt: 0.5 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Employee ID
              </Typography>
              <Typography variant="body1" fontWeight="medium">
                {selectedUser?.employeeId || '-'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Department
              </Typography>
              <Typography variant="body1" fontWeight="medium">
                {selectedUser?.department || '-'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Phone Number
              </Typography>
              <Typography variant="body1" fontWeight="medium">
                {selectedUser?.phoneNumber || '-'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                Status
              </Typography>
              <Chip
                label={selectedUser?.active ? 'Active' : 'Inactive'}
                color={selectedUser?.active ? 'success' : 'default'}
                size="small"
                sx={{ mt: 0.5 }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
          <Button
            onClick={() => {
              setViewDialogOpen(false);
              handleEditClick(selectedUser);
            }}
            variant="contained"
          >
            Edit
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
