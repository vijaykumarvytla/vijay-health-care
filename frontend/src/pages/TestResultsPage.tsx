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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Search, Biotech, Upload, Science } from '@mui/icons-material';

const LAB_TESTS_QUERY = gql`
  query LabTests {
    labTests {
      id
      testType
      status
      orderedAt
      completedAt
      results
      notes
      patient {
        id
        fullName
        patientId
        age
      }
      orderedBy {
        id
        fullName
      }
    }
  }
`;

export const TestResultsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<any>(null);

  const { loading, error, data } = useQuery(LAB_TESTS_QUERY);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading test results: {error.message}</Typography>
    </Box>
  );

  const getStatusColor = (status: string): 'default' | 'primary' | 'success' | 'warning' | 'error' => {
    const colors: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
      pending: 'warning',
      in_progress: 'primary',
      completed: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const tests = data?.labTests || [];
  const filteredTests = tests.filter((test: any) =>
    test.patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    test.testType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingTests = tests.filter((t: any) => t.status === 'pending' || t.status === 'in_progress');
  const completedTests = tests.filter((t: any) => t.status === 'completed');

  const handleUploadResults = (test: any) => {
    setSelectedTest(test);
    setUploadDialogOpen(true);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Laboratory Test Results
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Process and upload laboratory test results
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Science color="warning" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Pending Tests
                  </Typography>
                  <Typography variant="h4" color="warning.main">
                    {pendingTests.length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Biotech color="success" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Completed Tests
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {completedTests.length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Biotech color="primary" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Total Tests
                  </Typography>
                  <Typography variant="h4">
                    {tests.length}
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
            placeholder="Search by patient name, test type, or category..."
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
              <TableCell>Patient</TableCell>
              <TableCell>Test Type</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Ordered Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Ordered By</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredTests.map((test: any) => (
              <TableRow key={test.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {test.patient.fullName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ID: {test.patient.patientId} • Age: {test.patient.age}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {test.testType}
                  </Typography>
                </TableCell>
                <TableCell>
                </TableCell>
                <TableCell>
                  {new Date(test.orderedAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Chip
                    label={test.status.replace('_', ' ')}
                    color={getStatusColor(test.status)}
                    size="small"
                    sx={{ textTransform: 'capitalize' }}
                  />
                </TableCell>
                <TableCell>
                  Dr. {test.orderedBy.fullName}
                </TableCell>
                <TableCell align="right">
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                    {test.status === 'completed' ? (
                      <Button variant="outlined" size="small">
                        View Results
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Upload />}
                        onClick={() => handleUploadResults(test)}
                      >
                        Upload Results
                      </Button>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {filteredTests.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Biotech sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography color="text.secondary">
            {searchTerm ? 'No lab tests found matching your search.' : 'No lab tests found.'}
          </Typography>
        </Box>
      )}

      {/* Upload Results Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Upload Test Results
        </DialogTitle>
        <DialogContent>
          {selectedTest && (
            <Box sx={{ py: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Patient: <strong>{selectedTest.patient.fullName}</strong>
              </Typography>
              <Typography variant="subtitle2" gutterBottom>
                Test Type: <strong>{selectedTest.testType}</strong>
              </Typography>
              <Typography variant="subtitle2" gutterBottom sx={{ mb: 3 }}>
                Ordered by: Dr. {selectedTest.orderedBy.fullName}
              </Typography>

              <TextField
                label="Test Results (JSON Format)"
                multiline
                rows={6}
                fullWidth
                placeholder='{"hemoglobin": "14.5 g/dL", "wbc": "7200/µL", ...}'
                sx={{ mb: 2 }}
              />

              <TextField
                label="Notes"
                multiline
                rows={3}
                fullWidth
                placeholder="Additional observations or notes..."
              />

              <Box sx={{ mt: 2 }}>
                <Button variant="outlined" component="label" startIcon={<Upload />}>
                  Attach Lab Report File
                  <input type="file" hidden accept=".pdf,.jpg,.png" />
                </Button>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" onClick={() => setUploadDialogOpen(false)}>
            Submit Results
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
