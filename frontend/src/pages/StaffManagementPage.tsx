import React, { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  InputAdornment,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  MenuItem,
} from '@mui/material';
import { Search, PersonAdd, Email, Phone, Edit, Delete, Visibility } from '@mui/icons-material';

const USERS_QUERY = gql`
  query Users {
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

export const StaffManagementPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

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

  const { loading, error, data, refetch } = useQuery(USERS_QUERY);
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

  const getRoleBadgeColor = (role: string): 'default' | 'primary' | 'success' | 'warning' | 'error' | 'secondary' => {
    const colors: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error' | 'secondary'> = {
      admin: 'error',
      doctor: 'primary',
      nurse: 'success',
      lab_technician: 'secondary',
      pharmacist: 'warning',
      receptionist: 'default',
    };
    return colors[role] || 'default';
  };

  const getInitials = (fullName: string) => {
    const parts = fullName.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography color="error">Error loading staff: {error.message}</Typography>;

  const users = data?.users || [];

  const filterByRole = (staff: any[]) => {
    if (tabValue === 0) return staff; // All
    if (tabValue === 1) return staff.filter((s: any) => s.role === 'doctor');
    if (tabValue === 2) return staff.filter((s: any) => s.role === 'nurse');
    if (tabValue === 3) return staff.filter((s: any) =>
      s.role === 'lab_technician' || s.role === 'pharmacist' || s.role === 'receptionist'
    );
    return staff;
  };

  const filteredStaff = filterByRole(users).filter((staff: any) =>
    staff.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.employeeId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const counts = {
    all: users.length,
    active: users.filter((s: any) => s.active).length,
    doctors: users.filter((s: any) => s.role === 'doctor').length,
    nurses: users.filter((s: any) => s.role === 'nurse').length,
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Staff Management
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Manage healthcare staff and their access
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Total Staff
              </Typography>
              <Typography variant="h4">
                {counts.all}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Active Staff
              </Typography>
              <Typography variant="h4" color="success.main">
                {counts.active}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Doctors
              </Typography>
              <Typography variant="h4" color="primary.main">
                {counts.doctors}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Nurses
              </Typography>
              <Typography variant="h4" color="success.main">
                {counts.nurses}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                placeholder="Search by name, email, role, or employee ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<PersonAdd />}
                onClick={handleAddNewClick}
              >
                Add Staff Member
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
        >
          <Tab label={`All Staff (${counts.all})`} />
          <Tab label={`Doctors (${counts.doctors})`} />
          <Tab label={`Nurses (${counts.nurses})`} />
          <Tab label="Support Staff" />
        </Tabs>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Staff Member</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStaff.map((staff: any) => (
                <TableRow key={staff.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: getRoleBadgeColor(staff.role) + '.main' }}>
                        {getInitials(staff.fullName)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {staff.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {staff.employeeId ? `ID: ${staff.employeeId}` : 'No ID'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={staff.role.replace('_', ' ')}
                      color={getRoleBadgeColor(staff.role)}
                      size="small"
                      sx={{ textTransform: 'capitalize' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Email fontSize="small" color="action" />
                      <Typography variant="body2">{staff.email}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Phone fontSize="small" color="action" />
                      <Typography variant="body2">{staff.phoneNumber || '-'}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={staff.active ? 'Active' : 'Inactive'}
                      color={staff.active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                      <IconButton
                        size="small"
                        onClick={() => handleViewClick(staff)}
                        color="primary"
                        title="View Details"
                      >
                        <Visibility />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleEditClick(staff)}
                        color="secondary"
                        title="Edit"
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeactivateClick(staff)}
                        color={staff.active ? 'error' : 'success'}
                        title={staff.active ? 'Deactivate' : 'Activate'}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredStaff.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">
              {searchTerm ? 'No staff members found matching your search.' : 'No staff members found.'}
            </Typography>
          </Box>
        )}
      </Card>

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
                color={getRoleBadgeColor(selectedUser?.role)}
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
          <Button onClick={() => {
            setViewDialogOpen(false);
            setSelectedUser(null);
          }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
