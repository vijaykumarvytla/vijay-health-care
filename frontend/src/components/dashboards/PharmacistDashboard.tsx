import React, { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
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
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  InputAdornment,
} from '@mui/material';
import {
  Medication,
  CheckCircle,
  Pending,
  Search,
  Close,
  Warning,
  Assignment,
} from '@mui/icons-material';

const PHARMACIST_DASHBOARD_QUERY = gql`
  query PharmacistDashboard {
    allPrescriptions: prescriptions {
      id
      medicationName
      dosage
      frequency
      durationDays
      instructions
      status
      patient {
        id
        fullName
        patientId
        allergies
      }
      doctor {
        fullName
      }
      prescribedAt
      dispensedAt
      dispensedBy {
        fullName
      }
    }
  }
`;

const DISPENSE_PRESCRIPTION = gql`
  mutation DispensePrescription($prescriptionId: ID!) {
    dispensePrescription(prescriptionId: $prescriptionId) {
      prescription {
        id
        status
        dispensedAt
        dispensedBy {
          fullName
        }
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
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

export const PharmacistDashboard: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { loading, error, data, refetch } = useQuery(PHARMACIST_DASHBOARD_QUERY);
  const [dispensePrescription, { loading: dispensing }] =
    useMutation(DISPENSE_PRESCRIPTION);

  const handleDispense = async (prescriptionId: string) => {
    try {
      const result = await dispensePrescription({
        variables: { prescriptionId },
      });

      if (result.data?.dispensePrescription?.errors?.length > 0) {
        alert(`Error: ${result.data.dispensePrescription.errors.join(', ')}`);
      } else {
        refetch();
      }
    } catch (error: any) {
      console.error('Failed to dispense prescription:', error);
      alert(`Failed to dispense prescription: ${error.message}`);
    }
  };

  const handleViewDetails = (prescription: any) => {
    setSelectedPrescription(prescription);
    setDetailsDialogOpen(true);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          Error loading dashboard: {error.message}
        </Alert>
      </Box>
    );
  }

  // Filter prescriptions based on search query
  const filterPrescriptions = (prescriptions: any[]) => {
    if (!searchQuery) return prescriptions;

    const query = searchQuery.toLowerCase();
    return prescriptions.filter(
      (rx) =>
        rx.medicationName.toLowerCase().includes(query) ||
        rx.patient.fullName.toLowerCase().includes(query) ||
        rx.patient.patientId.toLowerCase().includes(query)
    );
  };

  const pendingPrescriptions = filterPrescriptions(
    data?.allPrescriptions?.filter((rx: any) => rx.status === 'pending') || []
  );
  const dispensedPrescriptions = filterPrescriptions(
    data?.allPrescriptions?.filter((rx: any) => rx.status === 'dispensed') || []
  );
  const allPrescriptions = filterPrescriptions(data?.allPrescriptions || []);

  // Statistics
  const stats = {
    pending: data?.allPrescriptions?.filter((rx: any) => rx.status === 'pending').length || 0,
    dispensed: data?.allPrescriptions?.filter((rx: any) => rx.status === 'dispensed').length || 0,
    total: data?.allPrescriptions?.length || 0,
    todayDispensed: data?.allPrescriptions?.filter((rx: any) => {
      if (!rx.dispensedAt) return false;
      const dispensedDate = new Date(rx.dispensedAt).toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];
      return dispensedDate === today;
    }).length || 0,
  };

  const renderPrescriptionList = (prescriptions: any[], showDispenseButton: boolean = false) => {
    if (prescriptions.length === 0) {
      return (
        <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
          No prescriptions found
        </Typography>
      );
    }

    return (
      <List>
        {prescriptions.map((prescription: any) => (
          <ListItem
            key={prescription.id}
            divider
            sx={{
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              mb: 2,
              bgcolor: 'background.paper',
              flexDirection: 'column',
              alignItems: 'stretch',
            }}
          >
            <Box sx={{ display: 'flex', width: '100%', gap: 2 }}>
              <Avatar sx={{ bgcolor: showDispenseButton ? 'warning.main' : 'success.main' }}>
                <Medication />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6">{prescription.medicationName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Patient: {prescription.patient.fullName} ({prescription.patient.patientId})
                </Typography>
                <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip label={`Dosage: ${prescription.dosage}`} size="small" />
                  <Chip label={`Frequency: ${prescription.frequency}`} size="small" />
                  <Chip label={`Duration: ${prescription.durationDays} days`} size="small" />
                  <Chip
                    label={prescription.status}
                    color={prescription.status === 'pending' ? 'warning' : 'success'}
                    size="small"
                  />
                </Box>
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  Prescribed by: {prescription.doctor.fullName} on{' '}
                  {new Date(prescription.prescribedAt).toLocaleDateString()}
                </Typography>
                {prescription.dispensedAt && (
                  <Typography variant="caption" display="block" color="success.main">
                    Dispensed on {new Date(prescription.dispensedAt).toLocaleString()}
                    {prescription.dispensedBy && ` by ${prescription.dispensedBy.fullName}`}
                  </Typography>
                )}
                {prescription.patient.allergies?.length > 0 && (
                  <Box sx={{ mt: 1 }}>
                    <Chip
                      icon={<Warning />}
                      label={`Allergies: ${prescription.patient.allergies.join(', ')}`}
                      color="error"
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                )}
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<Assignment />}
                  onClick={() => handleViewDetails(prescription)}
                >
                  Details
                </Button>
                {showDispenseButton && (
                  <Button
                    variant="contained"
                    color="success"
                    size="small"
                    onClick={() => handleDispense(prescription.id)}
                    disabled={dispensing}
                  >
                    {dispensing ? 'Dispensing...' : 'Dispense'}
                  </Button>
                )}
              </Box>
            </Box>
          </ListItem>
        ))}
      </List>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Pharmacist Dashboard
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Pending
                  </Typography>
                  <Typography variant="h4">{stats.pending}</Typography>
                </Box>
                <Pending sx={{ fontSize: 48, color: 'warning.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Dispensed
                  </Typography>
                  <Typography variant="h4">{stats.dispensed}</Typography>
                </Box>
                <CheckCircle sx={{ fontSize: 48, color: 'success.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Today Dispensed
                  </Typography>
                  <Typography variant="h4">{stats.todayDispensed}</Typography>
                </Box>
                <Medication sx={{ fontSize: 48, color: 'primary.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Total
                  </Typography>
                  <Typography variant="h4">{stats.total}</Typography>
                </Box>
                <Assignment sx={{ fontSize: 48, color: 'info.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search Bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search by medication name, patient name, or patient ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              endAdornment: searchQuery && (
                <InputAdornment position="end">
                  <Button size="small" onClick={() => setSearchQuery('')}>
                    <Close />
                  </Button>
                </InputAdornment>
              ),
            }}
          />
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
            <Tab label={`Pending (${pendingPrescriptions.length})`} />
            <Tab label={`Dispensed (${dispensedPrescriptions.length})`} />
            <Tab label={`All (${allPrescriptions.length})`} />
            <Tab label="Inventory" icon={<Medication />} iconPosition="start" />
          </Tabs>
        </Box>

        <CardContent>
          <TabPanel value={tabValue} index={0}>
            {renderPrescriptionList(pendingPrescriptions, true)}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            {renderPrescriptionList(dispensedPrescriptions, false)}
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            {renderPrescriptionList(allPrescriptions, false)}
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            {/* Inventory Tab */}
            {(() => {
              // Group prescriptions by medication name to create inventory view
              const medicationStats: { [key: string]: { total: number; pending: number; dispensed: number; lastDispensed: string | null } } = {};

              data?.allPrescriptions?.forEach((rx: any) => {
                if (!medicationStats[rx.medicationName]) {
                  medicationStats[rx.medicationName] = {
                    total: 0,
                    pending: 0,
                    dispensed: 0,
                    lastDispensed: null
                  };
                }

                medicationStats[rx.medicationName].total++;

                if (rx.status === 'pending') {
                  medicationStats[rx.medicationName].pending++;
                } else if (rx.status === 'dispensed') {
                  medicationStats[rx.medicationName].dispensed++;

                  // Track most recent dispensed date
                  if (rx.dispensedAt) {
                    if (!medicationStats[rx.medicationName].lastDispensed ||
                        new Date(rx.dispensedAt) > new Date(medicationStats[rx.medicationName].lastDispensed!)) {
                      medicationStats[rx.medicationName].lastDispensed = rx.dispensedAt;
                    }
                  }
                }
              });

              const medications = Object.entries(medicationStats).map(([name, stats]) => ({
                name,
                ...stats
              })).sort((a, b) => b.total - a.total);

              return (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Medication Inventory Overview
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Based on prescription data
                  </Typography>

                  {medications.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                      No medications in system
                    </Typography>
                  ) : (
                    <Grid container spacing={2}>
                      {medications.map((med) => (
                        <Grid item xs={12} md={6} key={med.name}>
                          <Card variant="outlined">
                            <CardContent>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                <Avatar sx={{ bgcolor: 'primary.main' }}>
                                  <Medication />
                                </Avatar>
                                <Box sx={{ flex: 1 }}>
                                  <Typography variant="h6">{med.name}</Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    Total Prescriptions: {med.total}
                                  </Typography>
                                </Box>
                              </Box>

                              <Grid container spacing={2} sx={{ mb: 2 }}>
                                <Grid item xs={6}>
                                  <Box>
                                    <Typography variant="caption" color="text.secondary">
                                      Pending
                                    </Typography>
                                    <Typography variant="h5" color="warning.main">
                                      {med.pending}
                                    </Typography>
                                  </Box>
                                </Grid>
                                <Grid item xs={6}>
                                  <Box>
                                    <Typography variant="caption" color="text.secondary">
                                      Dispensed
                                    </Typography>
                                    <Typography variant="h5" color="success.main">
                                      {med.dispensed}
                                    </Typography>
                                  </Box>
                                </Grid>
                              </Grid>

                              {med.lastDispensed && (
                                <Typography variant="caption" color="text.secondary">
                                  Last dispensed: {new Date(med.lastDispensed).toLocaleDateString()}
                                </Typography>
                              )}

                              {med.pending > 0 && (
                                <Chip
                                  label={`${med.pending} pending dispensation`}
                                  color="warning"
                                  size="small"
                                  sx={{ mt: 1 }}
                                />
                              )}
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                </Box>
              );
            })()}
          </TabPanel>
        </CardContent>
      </Card>

      {/* Prescription Details Dialog */}
      <Dialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Prescription Details
        </DialogTitle>
        <DialogContent>
          {selectedPrescription && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    {selectedPrescription.medicationName}
                  </Typography>
                  <Chip
                    label={selectedPrescription.status}
                    color={selectedPrescription.status === 'pending' ? 'warning' : 'success'}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Patient
                  </Typography>
                  <Typography variant="body1">
                    {selectedPrescription.patient.fullName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ID: {selectedPrescription.patient.patientId}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Prescribed By
                  </Typography>
                  <Typography variant="body1">
                    {selectedPrescription.doctor.fullName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(selectedPrescription.prescribedAt).toLocaleString()}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Dosage
                  </Typography>
                  <Typography variant="body1">{selectedPrescription.dosage}</Typography>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Frequency
                  </Typography>
                  <Typography variant="body1">{selectedPrescription.frequency}</Typography>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Duration
                  </Typography>
                  <Typography variant="body1">{selectedPrescription.durationDays} days</Typography>
                </Grid>

                {selectedPrescription.instructions && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Instructions
                    </Typography>
                    <Typography variant="body1">{selectedPrescription.instructions}</Typography>
                  </Grid>
                )}

                {selectedPrescription.patient.allergies?.length > 0 && (
                  <Grid item xs={12}>
                    <Alert severity="warning" icon={<Warning />}>
                      <Typography variant="subtitle2" gutterBottom>
                        Patient Allergies
                      </Typography>
                      <Typography variant="body2">
                        {selectedPrescription.patient.allergies.join(', ')}
                      </Typography>
                    </Alert>
                  </Grid>
                )}

                {selectedPrescription.dispensedAt && (
                  <Grid item xs={12}>
                    <Alert severity="success" icon={<CheckCircle />}>
                      <Typography variant="subtitle2" gutterBottom>
                        Dispensed
                      </Typography>
                      <Typography variant="body2">
                        {new Date(selectedPrescription.dispensedAt).toLocaleString()}
                        {selectedPrescription.dispensedBy &&
                          ` by ${selectedPrescription.dispensedBy.fullName}`}
                      </Typography>
                    </Alert>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialogOpen(false)}>Close</Button>
          {selectedPrescription?.status === 'pending' && (
            <Button
              variant="contained"
              color="success"
              onClick={() => {
                handleDispense(selectedPrescription.id);
                setDetailsDialogOpen(false);
              }}
              disabled={dispensing}
            >
              Dispense
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};
