import React, { useState } from 'react';
import { useQuery, gql, useMutation } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  InputAdornment,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import { Search, Visibility, Add, Edit, Delete, SwapHoriz, Biotech } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { PatientForm } from '../components/forms/PatientForm';
import { TransferPatientDialog } from '../components/dialogs/TransferPatientDialog';
import { OrderLabTestDialog } from '../components/dialogs/OrderLabTestDialog';

const PATIENTS_QUERY = gql`
  query Patients {
    patients {
      id
      patientId
      fullName
      dateOfBirth
      age
      gender
      phoneNumber
      email
      bloodType
      active
      address
      emergencyContactName
      emergencyContactPhone
      medicalHistory
      allergies
      insuranceProvider
      insurancePolicyNumber
    }
  }
`;

const DELETE_PATIENT = gql`
  mutation DeletePatient($id: ID!) {
    deletePatient(id: $id) {
      success
      errors
    }
  }
`;

export const PatientsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState<any>(null);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [patientToTransfer, setPatientToTransfer] = useState<any>(null);
  const [labTestDialogOpen, setLabTestDialogOpen] = useState(false);
  const [patientForLabTest, setPatientForLabTest] = useState<any>(null);

  const { loading, error, data, refetch} = useQuery(PATIENTS_QUERY);
  const [deletePatient] = useMutation(DELETE_PATIENT);

  const handleAddPatient = () => {
    setSelectedPatient(null);
    setFormOpen(true);
  };

  const handleEditPatient = (patient: any) => {
    setSelectedPatient(patient);
    setFormOpen(true);
  };

  const handleDeleteClick = (patient: any) => {
    setPatientToDelete(patient);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (patientToDelete) {
      try {
        await deletePatient({ variables: { id: patientToDelete.id } });
        refetch();
        setDeleteDialogOpen(false);
        setPatientToDelete(null);
      } catch (err) {
        console.error('Error deleting patient:', err);
      }
    }
  };

  const handleFormSuccess = () => {
    refetch();
  };

  const handleTransferClick = (patient: any) => {
    setPatientToTransfer(patient);
    setTransferDialogOpen(true);
  };

  const handleOrderLabTest = (patient: any) => {
    setPatientForLabTest(patient);
    setLabTestDialogOpen(true);
  };

  const handleTransferSuccess = () => {
    refetch();
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading patients: {error.message}</Typography>
    </Box>
  );

  const patients = data?.patients || [];
  const filteredPatients = patients.filter((patient: any) =>
    patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {user?.role === 'doctor' ? 'My Patients' : 'Patients'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage and view patient information
          </Typography>
        </Box>
        {user?.role !== 'nurse' && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddPatient}
          >
            Add Patient
          </Button>
        )}
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search by name, patient ID, or email..."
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
        </CardContent>
      </Card>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Patient ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Age</TableCell>
              <TableCell>Gender</TableCell>
              <TableCell>Blood Type</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPatients.map((patient: any) => (
              <TableRow key={patient.id} hover>
                <TableCell>{patient.patientId}</TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {patient.fullName}
                  </Typography>
                </TableCell>
                <TableCell>{patient.age}</TableCell>
                <TableCell sx={{ textTransform: 'capitalize' }}>
                  {patient.gender}
                </TableCell>
                <TableCell>{patient.bloodType || 'N/A'}</TableCell>
                <TableCell>
                  <Typography variant="body2">{patient.phoneNumber}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {patient.email}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={patient.active ? 'Active' : 'Inactive'}
                    color={patient.active ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/patients/${patient.id}`)}
                    color="primary"
                    title="View Details"
                  >
                    <Visibility />
                  </IconButton>
                  {user?.role !== 'nurse' && (
                    <IconButton
                      size="small"
                      onClick={() => handleEditPatient(patient)}
                      color="secondary"
                      title="Edit Patient"
                    >
                      <Edit />
                    </IconButton>
                  )}
                  {user?.role === 'doctor' && (
                    <>
                      <IconButton
                        size="small"
                        onClick={() => handleOrderLabTest(patient)}
                        color="success"
                        title="Order Lab Test"
                      >
                        <Biotech />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleTransferClick(patient)}
                        color="info"
                        title="Transfer Patient"
                      >
                        <SwapHoriz />
                      </IconButton>
                    </>
                  )}
                  {user?.role !== 'nurse' && (
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteClick(patient)}
                      color="error"
                      title="Delete Patient"
                    >
                      <Delete />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {filteredPatients.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            {searchTerm ? 'No patients found matching your search.' : 'No patients found.'}
          </Typography>
        </Box>
      )}

      <PatientForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleFormSuccess}
        patient={selectedPatient}
      />

      <TransferPatientDialog
        open={transferDialogOpen}
        onClose={() => setTransferDialogOpen(false)}
        onSuccess={handleTransferSuccess}
        patient={patientToTransfer}
        currentDoctorId={user?.id}
      />

      <OrderLabTestDialog
        open={labTestDialogOpen}
        onClose={() => setLabTestDialogOpen(false)}
        patient={patientForLabTest}
        onSuccess={() => refetch()}
      />

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete patient {patientToDelete?.fullName}? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
