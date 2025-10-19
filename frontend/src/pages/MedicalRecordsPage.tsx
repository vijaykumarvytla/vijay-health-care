import React, { useState } from 'react';
import { useQuery, gql } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
} from '@mui/material';
import { Search, ExpandMore, Assignment, CalendarToday, Person } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { MedicalRecordDialog } from '../components/dialogs/MedicalRecordDialog';

const MEDICAL_RECORDS_QUERY = gql`
  query MedicalRecords($doctorId: ID) {
    medicalRecords(doctorId: $doctorId) {
      id
      recordDate
      symptoms
      diagnosis
      treatmentPlan
      notes
      vitals
      patient {
        id
        fullName
        age
        patientId
      }
      doctor {
        id
        fullName
      }
    }
  }
`;

export const MedicalRecordsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  const { loading, error, data, refetch } = useQuery(MEDICAL_RECORDS_QUERY, {
    variables: user?.role === 'doctor' ? { doctorId: user.id } : {},
  });

  const handleNewRecord = () => {
    setSelectedRecord(null);
    setDialogOpen(true);
  };

  const handleEditRecord = (record: any) => {
    setSelectedRecord(record);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedRecord(null);
  };

  const handleSuccess = () => {
    refetch();
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading medical records: {error.message}</Typography>
    </Box>
  );

  const records = data?.medicalRecords || [];
  const filteredRecords = records.filter((record: any) =>
    record.patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.symptoms?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Medical Records
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        View and manage patient medical records
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                placeholder="Search by patient name, diagnosis, or complaint..."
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
                startIcon={<Assignment />}
                onClick={handleNewRecord}
              >
                New Medical Record
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box>
        {filteredRecords.map((record: any) => (
          <Accordion key={record.id} sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', pr: 2 }}>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <Person fontSize="small" color="action" />
                    <Typography variant="h6">
                      {record.patient.fullName}
                    </Typography>
                    <Chip label={`ID: ${record.patient.patientId}`} size="small" variant="outlined" />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {record.diagnosis || 'No diagnosis recorded'}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'flex-end' }}>
                    <CalendarToday fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {new Date(record.recordDate).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    Dr. {record.doctor.fullName}
                  </Typography>
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Chief Complaint
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {record.symptoms || 'N/A'}
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary">
                    Diagnosis
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {record.diagnosis || 'N/A'}
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary">
                    Treatment Plan
                  </Typography>
                  <Typography variant="body1">
                    {record.treatmentPlan|| 'N/A'}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Vital Signs
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {record.vitals ? JSON.stringify(record.vitals, null, 2) : 'Not recorded'}
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary">
                    Notes
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {record.notes || 'No additional notes'}
                  </Typography>

                  {record.followUpDate && (
                    <>
                      <Typography variant="subtitle2" color="text.secondary">
                        Follow-up Date
                      </Typography>
                      <Chip
                        label={new Date(record.followUpDate).toLocaleDateString()}
                        color="primary"
                        size="small"
                        icon={<CalendarToday />}
                      />
                    </>
                  )}
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleEditRecord(record)}
                    >
                      Edit Record
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => navigate(`/patients/${record.patient.id}`)}
                    >
                      View Full Details
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>

      {filteredRecords.length === 0 && (
        <Card>
          <CardContent>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Assignment sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography color="text.secondary">
                {searchTerm ? 'No medical records found matching your search.' : 'No medical records found.'}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}

      <MedicalRecordDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        onSuccess={handleSuccess}
        record={selectedRecord}
      />
    </Box>
  );
};
