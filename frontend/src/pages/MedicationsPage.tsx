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
  Alert,
} from '@mui/material';
import { Search, Medication, CheckCircle, Warning } from '@mui/icons-material';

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
      }
      doctor {
        id
        fullName
      }
    }
  }
`;

export const MedicationsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tabValue, setTabValue] = useState(0);

  const { loading, error, data } = useQuery(PRESCRIPTIONS_QUERY);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading medications: {error.message}</Typography>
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
    if (tabValue === 0) return prescriptions; // All
    if (tabValue === 1) return prescriptions.filter((p: any) => p.status === 'active');
    if (tabValue === 2) return prescriptions.filter((p: any) => p.status === 'pending');
    if (tabValue === 3) return prescriptions.filter((p: any) => p.status === 'completed');
    return prescriptions;
  };

  const prescriptions = data?.prescriptions || [];
  const filteredPrescriptions = filterByStatus(prescriptions).filter((prescription: any) =>
    prescription.patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prescription.medicationName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const counts = {
    all: prescriptions.length,
    active: prescriptions.filter((p: any) => p.status === 'active').length,
    pending: prescriptions.filter((p: any) => p.status === 'pending').length,
    completed: prescriptions.filter((p: any) => p.status === 'completed').length,
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Medication Administration
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Track and administer patient medications
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Active Medications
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
                Pending Administration
              </Typography>
              <Typography variant="h4" color="primary.main">
                {counts.pending}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Completed
              </Typography>
              <Typography variant="h4">
                {counts.completed}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Total Prescriptions
              </Typography>
              <Typography variant="h4">
                {counts.all}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search by patient name or medication..."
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
          <Tab label={`All (${counts.all})`} />
          <Tab label={`Active (${counts.active})`} />
          <Tab label={`Pending (${counts.pending})`} />
          <Tab label={`Completed (${counts.completed})`} />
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
                          label="Has Allergies"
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
                        View Details
                      </Button>
                      {prescription.status === 'active' && (
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<CheckCircle />}
                          color="success"
                        >
                          Administer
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
              {searchTerm ? 'No medications found matching your search.' : 'No medications found.'}
            </Typography>
          </Box>
        )}
      </Card>
    </Box>
  );
};
