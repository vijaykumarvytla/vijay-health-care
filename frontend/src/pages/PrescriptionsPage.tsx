import React, { useState } from 'react';
import { useQuery, gql } from '@apollo/client';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  InputAdornment,
  CircularProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material';
import { Search, Medication, CheckCircle, Warning, LocalPharmacy } from '@mui/icons-material';

const PRESCRIPTIONS_QUERY = gql`
  query Prescriptions {
    prescriptions {
      id
      medicationName
      dosage
      frequency
      durationDays
      instructions
      status
      prescribedAt
      patient {
        id
        fullName
        patientId
        age
        allergies
        phoneNumber
      }
      doctor {
        id
        fullName
      }
    }
  }
`;

export const PrescriptionsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [dispenseDialogOpen, setDispenseDialogOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);

  const { loading, error, data } = useQuery(PRESCRIPTIONS_QUERY);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading prescriptions: {error.message}</Typography>
    </Box>
  );

  const getStatusColor = (status: string): 'default' | 'primary' | 'success' | 'warning' => {
    const colors: Record<string, 'default' | 'primary' | 'success' | 'warning'> = {
      active: 'success',
      completed: 'default',
      discontinued: 'warning',
      pending: 'primary',
    };
    return colors[status] || 'default';
  };

  const filterByStatus = (prescriptions: any[]) => {
    if (tabValue === 0) return prescriptions.filter((p: any) => p.status === 'active' || p.status === 'pending');
    if (tabValue === 1) return prescriptions.filter((p: any) => p.status === 'active');
    if (tabValue === 2) return prescriptions.filter((p: any) => p.status === 'pending');
    if (tabValue === 3) return prescriptions.filter((p: any) => p.status === 'completed');
    return prescriptions;
  };

  const prescriptions = data?.prescriptions || [];
  const filteredPrescriptions = filterByStatus(prescriptions).filter((prescription: any) =>
    prescription.patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prescription.medicationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prescription.patient.patientId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const counts = {
    toDispense: prescriptions.filter((p: any) => p.status === 'active' || p.status === 'pending').length,
    active: prescriptions.filter((p: any) => p.status === 'active').length,
    pending: prescriptions.filter((p: any) => p.status === 'pending').length,
    dispensed: prescriptions.filter((p: any) => p.status === 'completed').length,
  };

  const handleDispense = (prescription: any) => {
    setSelectedPrescription(prescription);
    setDispenseDialogOpen(true);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Prescription Management
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Dispense medications and manage prescriptions
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocalPharmacy color="primary" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    To Dispense
                  </Typography>
                  <Typography variant="h4" color="primary.main">
                    {counts.toDispense}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Medication color="success" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Active
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {counts.active}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="warning" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Pending
                  </Typography>
                  <Typography variant="h4" color="warning.main">
                    {counts.pending}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircle color="action" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Dispensed
                  </Typography>
                  <Typography variant="h4">
                    {counts.dispensed}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search by patient name, medication, or patient ID..."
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

      <Card>
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
        >
          <Tab label={`To Dispense (${counts.toDispense})`} />
          <Tab label={`Active (${counts.active})`} />
          <Tab label={`Pending (${counts.pending})`} />
          <Tab label={`Dispensed (${counts.dispensed})`} />
        </Tabs>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Medication</TableCell>
                <TableCell>Dosage</TableCell>
                <TableCell>Frequency</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Refills</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Prescribed By</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPrescriptions.map((prescription: any) => (
                <TableRow key={prescription.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {prescription.patient.fullName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ID: {prescription.patient.patientId}
                    </Typography>
                    {prescription.patient.allergies && prescription.patient.allergies.length > 0 && (
                      <Box sx={{ mt: 0.5 }}>
                        <Chip
                          icon={<Warning />}
                          label={`Allergies: ${prescription.patient.allergies.join(', ')}`}
                          size="small"
                          color="warning"
                          sx={{ fontSize: '0.7rem' }}
                        />
                      </Box>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {prescription.medicationName}
                    </Typography>
                  </TableCell>
                  <TableCell>{prescription.dosage}</TableCell>
                  <TableCell>{prescription.frequency}</TableCell>
                  <TableCell>{prescription.durationDays}</TableCell>
                  <TableCell>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={prescription.status}
                      color={getStatusColor(prescription.status)}
                      size="small"
                      sx={{ textTransform: 'capitalize' }}
                    />
                  </TableCell>
                  <TableCell>
                    Dr. {prescription.doctor.fullName}
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                      <Button variant="outlined" size="small">
                        View
                      </Button>
                      {(prescription.status === 'active' || prescription.status === 'pending') && (
                        <Button
                          variant="contained"
                          size="small"
                          color="success"
                          startIcon={<CheckCircle />}
                          onClick={() => handleDispense(prescription)}
                        >
                          Dispense
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredPrescriptions.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Medication sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography color="text.secondary">
              {searchTerm ? 'No prescriptions found matching your search.' : 'No prescriptions found.'}
            </Typography>
          </Box>
        )}
      </Card>

      {/* Dispense Medication Dialog */}
      <Dialog open={dispenseDialogOpen} onClose={() => setDispenseDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Dispense Medication
        </DialogTitle>
        <DialogContent>
          {selectedPrescription && (
            <Box sx={{ py: 2 }}>
              {selectedPrescription.patient.allergies && selectedPrescription.patient.allergies.length > 0 && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                  <strong>Patient Allergies:</strong> {selectedPrescription.patient.allergies.join(', ')}
                </Alert>
              )}

              <Typography variant="subtitle2" gutterBottom>
                Patient: <strong>{selectedPrescription.patient.fullName}</strong>
              </Typography>
              <Typography variant="subtitle2" gutterBottom>
                Patient ID: <strong>{selectedPrescription.patient.patientId}</strong>
              </Typography>
              <Typography variant="subtitle2" gutterBottom>
                Medication: <strong>{selectedPrescription.medicationName}</strong>
              </Typography>
              <Typography variant="subtitle2" gutterBottom>
                Dosage: <strong>{selectedPrescription.dosage}</strong>
              </Typography>
              <Typography variant="subtitle2" gutterBottom>
                Frequency: <strong>{selectedPrescription.frequency}</strong>
              </Typography>
              <Typography variant="subtitle2" gutterBottom sx={{ mb: 2 }}>
                Duration: <strong>{selectedPrescription.duration}</strong>
              </Typography>

              <TextField
                label="Instructions to Patient"
                multiline
                rows={3}
                fullWidth
                defaultValue={selectedPrescription.instructions}
                sx={{ mb: 2 }}
              />

              <TextField
                label="Pharmacist Notes"
                multiline
                rows={2}
                fullWidth
                placeholder="Any additional notes or warnings..."
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDispenseDialogOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" color="success" onClick={() => setDispenseDialogOpen(false)}>
            Confirm Dispensing
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
