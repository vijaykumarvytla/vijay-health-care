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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Autocomplete,
  Collapse,
} from '@mui/material';
import { Search, Biotech, FileDownload, Upload, Visibility, Add, KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const LAB_TESTS_QUERY = gql`
  query LabTests($orderedBy: ID) {
    labTests(orderedBy: $orderedBy) {
      id
      testType
      status
      orderedAt
      completedAt
      results
      notes
      instructions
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
      technician {
        id
        fullName
      }
      resultFiles {
        filename
        url
        contentType
        byteSize
      }
    }
  }
`;

const PATIENTS_QUERY = gql`
  query Patients {
    patients {
      id
      fullName
      patientId
    }
  }
`;

const ORDER_LAB_TEST = gql`
  mutation OrderLabTest($patientId: ID!, $testType: String!, $instructions: String) {
    orderLabTest(patientId: $patientId, testType: $testType, instructions: $instructions) {
      labTest {
        id
      }
      errors
    }
  }
`;

const UPLOAD_RESULTS = gql`
  mutation UploadResults($labTestId: ID!, $resultsData: JSON, $notes: String, $fileData: String, $filename: String) {
    uploadLabResults(labTestId: $labTestId, resultsData: $resultsData, notes: $notes, fileData: $fileData, filename: $filename) {
      labTest {
        id
        resultFiles {
          filename
          url
        }
      }
      errors
    }
  }
`;

export const LabTestsPage: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const [orderForm, setOrderForm] = useState({
    patientId: null as any,
    testTypes: [] as string[],
    instructions: '',
  });

  const [uploadForm, setUploadForm] = useState({
    notes: '',
    files: [] as File[],
  });

  const { loading, error, data, refetch } = useQuery(LAB_TESTS_QUERY, {
    variables: user?.role === 'doctor' ? { orderedBy: user.id } : {},
  });

  const { data: patientsData } = useQuery(PATIENTS_QUERY, {
    skip: user?.role !== 'doctor',
  });

  const [orderLabTest, { loading: ordering }] = useMutation(ORDER_LAB_TEST);
  const [uploadResults, { loading: uploading }] = useMutation(UPLOAD_RESULTS);

  const handleOrderTest = async () => {
    if (!orderForm.patientId || orderForm.testTypes.length === 0) {
      alert('Please select a patient and at least one test type');
      return;
    }

    try {
      let successCount = 0;
      let failedTests: string[] = [];

      // Order each test separately
      for (const testType of orderForm.testTypes) {
        const { data } = await orderLabTest({
          variables: {
            patientId: orderForm.patientId.id,
            testType: testType,
            instructions: orderForm.instructions || null,
          },
        });

        if (data?.orderLabTest?.errors?.length > 0) {
          failedTests.push(testType);
        } else {
          successCount++;
        }
      }

      if (failedTests.length > 0) {
        alert(`${successCount} test(s) ordered successfully. Failed: ${failedTests.join(', ')}`);
      } else {
        alert(`${successCount} test(s) ordered successfully!`);
      }

      setOrderForm({ patientId: null, testTypes: [], instructions: '' });
      setOrderDialogOpen(false);
      refetch();
    } catch (error) {
      console.error('Failed to order lab tests:', error);
      alert('Failed to order lab tests');
    }
  };

  const handleUploadResults = async () => {
    if (uploadForm.files.length === 0 && !uploadForm.notes) {
      alert('Please attach at least one file or add notes');
      return;
    }

    try {
      // Convert first file to Base64 if files exist
      let fileData = null;
      let filename = null;

      if (uploadForm.files.length > 0) {
        const file = uploadForm.files[0];  // Upload first file only
        filename = file.name;

        // Read file as Base64
        const reader = new FileReader();
        const fileDataPromise = new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1]; // Remove data:...;base64, prefix
            resolve(base64);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        fileData = await fileDataPromise;
      }

      const { data } = await uploadResults({
        variables: {
          labTestId: selectedTest.id,
          resultsData: null,
          notes: uploadForm.notes || null,
          fileData,
          filename,
        },
      });

      if (data?.uploadLabResults?.errors?.length > 0) {
        alert(`Error: ${data.uploadLabResults.errors.join(', ')}`);
        return;
      }

      alert(`Results uploaded successfully!${uploadForm.files.length > 1 ? '\nNote: Only first file was uploaded.' : ''}`);
      setUploadForm({ notes: '', files: [] });
      setUploadDialogOpen(false);
      setSelectedTest(null);
      refetch();
    } catch (error: any) {
      console.error('Failed to upload results:', error);
      const errorMessage = error?.graphQLErrors?.[0]?.message || error?.message || 'Unknown error';
      alert(`Failed to upload results: ${errorMessage}`);
    }
  };

  const handleViewTest = (test: any) => {
    setSelectedTest(test);
    setViewDialogOpen(true);
  };

  const handleUploadClick = (test: any) => {
    setSelectedTest(test);
    setUploadDialogOpen(true);
  };

  const toggleGroup = (groupKey: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupKey)) {
      newExpanded.delete(groupKey);
    } else {
      newExpanded.add(groupKey);
    }
    setExpandedGroups(newExpanded);
  };

  // Group tests by patient, doctor, and date (within 1 minute)
  const groupTests = (tests: any[]) => {
    const groups: { [key: string]: any[] } = {};

    tests.forEach((test: any) => {
      const orderTime = new Date(test.orderedAt).getTime();
      const orderMinute = Math.floor(orderTime / 60000); // Group by minute
      const groupKey = `${test.patient.id}-${test.orderedBy.id}-${orderMinute}`;

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(test);
    });

    return groups;
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Typography color="error">Error loading lab tests: {error.message}</Typography>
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

  const filterByStatus = (tests: any[]) => {
    if (tabValue === 0) return tests; // All
    if (tabValue === 1) return tests.filter((t: any) => t.status === 'pending');
    if (tabValue === 2) return tests.filter((t: any) => t.status === 'in_progress');
    if (tabValue === 3) return tests.filter((t: any) => t.status === 'completed');
    return tests;
  };

  const tests = data?.labTests || [];
  const filteredTests = filterByStatus(tests).filter((test: any) =>
    test.patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    test.testType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const testCounts = {
    all: tests.length,
    pending: tests.filter((t: any) => t.status === 'pending').length,
    inProgress: tests.filter((t: any) => t.status === 'in_progress').length,
    completed: tests.filter((t: any) => t.status === 'completed').length,
  };

  const groupedTests = groupTests(filteredTests);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Lab Tests
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {user?.role === 'doctor' ? 'Order and track laboratory tests' : 'Manage laboratory tests and upload results'}
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Pending Tests
              </Typography>
              <Typography variant="h4" color="warning.main">
                {testCounts.pending}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                In Progress
              </Typography>
              <Typography variant="h4" color="primary.main">
                {testCounts.inProgress}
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
              <Typography variant="h4" color="success.main">
                {testCounts.completed}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom variant="body2">
                Total Tests
              </Typography>
              <Typography variant="h4">
                {testCounts.all}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={user?.role === 'doctor' ? 8 : 12}>
              <TextField
                fullWidth
                placeholder="Search by patient name or test type..."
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
            {user?.role === 'doctor' && (
              <Grid item xs={12} md={4}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<Add />}
                  onClick={() => setOrderDialogOpen(true)}
                >
                  Order New Test
                </Button>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
        >
          <Tab label={`All (${testCounts.all})`} />
          <Tab label={`Pending (${testCounts.pending})`} />
          <Tab label={`In Progress (${testCounts.inProgress})`} />
          <Tab label={`Completed (${testCounts.completed})`} />
        </Tabs>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Test Type</TableCell>
                <TableCell>Ordered Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Ordered By</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(groupedTests).map(([groupKey, groupedTestList]) => {
                const isExpanded = expandedGroups.has(groupKey);
                const isGroup = groupedTestList.length > 1;
                const firstTest = groupedTestList[0];

                return (
                  <React.Fragment key={groupKey}>
                    {/* Main Row (Group Header or Single Test) */}
                    <TableRow hover sx={{ backgroundColor: isGroup && !isExpanded ? 'action.hover' : 'inherit' }}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {isGroup && (
                            <IconButton
                              size="small"
                              onClick={() => toggleGroup(groupKey)}
                            >
                              {isExpanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                            </IconButton>
                          )}
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {firstTest.patient.fullName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              ID: {firstTest.patient.patientId} • Age: {firstTest.patient.age}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {isGroup ? (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {groupedTestList.map((test: any, idx: number) => (
                              <Chip
                                key={idx}
                                label={test.testType}
                                size="small"
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        ) : (
                          <Typography variant="body2">{firstTest.testType}</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {new Date(firstTest.orderedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {isGroup ? (
                          <Typography variant="body2" color="text.secondary">
                            {groupedTestList.length} tests
                          </Typography>
                        ) : (
                          <Chip
                            label={firstTest.status.replace('_', ' ')}
                            color={getStatusColor(firstTest.status)}
                            size="small"
                            sx={{ textTransform: 'capitalize' }}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        Dr. {firstTest.orderedBy.fullName}
                      </TableCell>
                      <TableCell align="right">
                        {!isGroup && (
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                            <IconButton
                              size="small"
                              onClick={() => handleViewTest(firstTest)}
                              color="primary"
                              title="View Details"
                            >
                              <Visibility />
                            </IconButton>
                            {user?.role === 'lab_technician' && firstTest.status === 'pending' && (
                              <IconButton
                                size="small"
                                onClick={() => handleUploadClick(firstTest)}
                                color="success"
                                title="Upload Results"
                              >
                                <Upload />
                              </IconButton>
                            )}
                            {firstTest.status === 'completed' && firstTest.resultFiles && firstTest.resultFiles.length > 0 && (
                              <IconButton
                                size="small"
                                onClick={() => window.open(`http://localhost:3000${firstTest.resultFiles[0].url}`, '_blank')}
                                color="secondary"
                                title="Download PDF"
                              >
                                <FileDownload />
                              </IconButton>
                            )}
                          </Box>
                        )}
                      </TableCell>
                    </TableRow>

                    {/* Expanded Rows */}
                    {isGroup && isExpanded && groupedTestList.map((test: any) => (
                      <TableRow key={test.id} hover>
                        <TableCell sx={{ pl: 8 }}>
                          <Typography variant="body2" color="text.secondary">
                            {test.patient.fullName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{test.testType}</Typography>
                        </TableCell>
                        <TableCell>
                          {new Date(test.orderedAt).toLocaleString()}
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
                            <IconButton
                              size="small"
                              onClick={() => handleViewTest(test)}
                              color="primary"
                              title="View Details"
                            >
                              <Visibility />
                            </IconButton>
                            {user?.role === 'lab_technician' && test.status === 'pending' && (
                              <IconButton
                                size="small"
                                onClick={() => handleUploadClick(test)}
                                color="success"
                                title="Upload Results"
                              >
                                <Upload />
                              </IconButton>
                            )}
                            {test.status === 'completed' && test.resultFiles && test.resultFiles.length > 0 && (
                              <IconButton
                                size="small"
                                onClick={() => window.open(`http://localhost:3000${test.resultFiles[0].url}`, '_blank')}
                                color="secondary"
                                title="Download PDF"
                              >
                                <FileDownload />
                              </IconButton>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </React.Fragment>
                );
              })}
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
      </Card>

      {/* Order Lab Test Dialog */}
      <Dialog open={orderDialogOpen} onClose={() => setOrderDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Order Lab Test</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Autocomplete
                options={patientsData?.patients || []}
                getOptionLabel={(option: any) => `${option.fullName} (${option.patientId})`}
                value={orderForm.patientId}
                onChange={(_, newValue) => setOrderForm({ ...orderForm, patientId: newValue })}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Patient"
                    placeholder="Search patient..."
                    required
                  />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Test Types</InputLabel>
                <Select
                  multiple
                  value={orderForm.testTypes}
                  label="Test Types"
                  onChange={(e) => setOrderForm({ ...orderForm, testTypes: e.target.value as string[] })}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  <MenuItem value="Blood Test - CBC">Blood Test - CBC (Complete Blood Count)</MenuItem>
                  <MenuItem value="Blood Test - Metabolic Panel">Blood Test - Metabolic Panel</MenuItem>
                  <MenuItem value="Blood Test - Lipid Panel">Blood Test - Lipid Panel</MenuItem>
                  <MenuItem value="Blood Test - Liver Function">Blood Test - Liver Function</MenuItem>
                  <MenuItem value="Blood Test - Thyroid Panel">Blood Test - Thyroid Panel</MenuItem>
                  <MenuItem value="Urinalysis">Urinalysis</MenuItem>
                  <MenuItem value="X-Ray">X-Ray</MenuItem>
                  <MenuItem value="CT Scan">CT Scan</MenuItem>
                  <MenuItem value="MRI">MRI</MenuItem>
                  <MenuItem value="Ultrasound">Ultrasound</MenuItem>
                  <MenuItem value="ECG">ECG (Electrocardiogram)</MenuItem>
                  <MenuItem value="Echo">Echocardiogram</MenuItem>
                  <MenuItem value="Culture Test">Culture Test</MenuItem>
                  <MenuItem value="Biopsy">Biopsy</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Instructions"
                multiline
                rows={4}
                fullWidth
                value={orderForm.instructions}
                onChange={(e) => setOrderForm({ ...orderForm, instructions: e.target.value })}
                placeholder="Special instructions for the lab technician..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOrderDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleOrderTest}
            variant="contained"
            disabled={ordering || !orderForm.patientId || orderForm.testTypes.length === 0}
          >
            {ordering ? 'Ordering...' : `Order ${orderForm.testTypes.length > 0 ? `${orderForm.testTypes.length} Test${orderForm.testTypes.length > 1 ? 's' : ''}` : 'Tests'}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Upload Results Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Test Results - {selectedTest?.testType}</DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Patient: <strong>{selectedTest?.patient.fullName}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Test Type: <strong>{selectedTest?.testType}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Ordered by: <strong>Dr. {selectedTest?.orderedBy.fullName}</strong>
              </Typography>
              {selectedTest?.instructions && (
                <Paper sx={{ p: 2, mt: 1, bgcolor: 'info.50', border: '1px solid', borderColor: 'info.main' }}>
                  <Typography variant="caption" color="info.dark" fontWeight="bold">
                    Doctor's Instructions:
                  </Typography>
                  <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                    {selectedTest.instructions}
                  </Typography>
                </Paper>
              )}
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Attach Result Files (PDF, Images)
              </Typography>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                sx={{ py: 2, textTransform: 'none' }}
              >
                Choose Files
                <input
                  type="file"
                  hidden
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.dcm"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    setUploadForm({ ...uploadForm, files });
                  }}
                />
              </Button>
              {uploadForm.files.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  {uploadForm.files.map((file, idx) => (
                    <Chip
                      key={idx}
                      label={file.name}
                      onDelete={() => {
                        const newFiles = uploadForm.files.filter((_, i) => i !== idx);
                        setUploadForm({ ...uploadForm, files: newFiles });
                      }}
                      sx={{ mr: 1, mb: 1 }}
                    />
                  ))}
                </Box>
              )}
              {uploadForm.files.length === 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                  No files selected
                </Typography>
              )}
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Notes"
                multiline
                rows={4}
                fullWidth
                value={uploadForm.notes}
                onChange={(e) => setUploadForm({ ...uploadForm, notes: e.target.value })}
                placeholder="Any additional notes or observations..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleUploadResults}
            variant="contained"
            disabled={uploading || (uploadForm.files.length === 0 && !uploadForm.notes)}
          >
            {uploading ? 'Uploading...' : 'Upload Results'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Test Details Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Lab Test Details</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">Patient</Typography>
              <Typography variant="body1" fontWeight="medium" gutterBottom>
                {selectedTest?.patient.fullName} ({selectedTest?.patient.patientId})
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">Test Type</Typography>
              <Typography variant="body1" fontWeight="medium" gutterBottom>
                {selectedTest?.testType}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">Status</Typography>
              <Chip
                label={selectedTest?.status.replace('_', ' ')}
                color={getStatusColor(selectedTest?.status)}
                size="small"
                sx={{ textTransform: 'capitalize', mt: 0.5 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">Ordered By</Typography>
              <Typography variant="body1" fontWeight="medium" gutterBottom>
                Dr. {selectedTest?.orderedBy.fullName}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">Ordered Date</Typography>
              <Typography variant="body1" fontWeight="medium" gutterBottom>
                {selectedTest && new Date(selectedTest.orderedAt).toLocaleString()}
              </Typography>
            </Grid>
            {selectedTest?.completedAt && (
              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary">Completed Date</Typography>
                <Typography variant="body1" fontWeight="medium" gutterBottom>
                  {new Date(selectedTest.completedAt).toLocaleString()}
                </Typography>
              </Grid>
            )}
            {selectedTest?.technician && (
              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary">Completed By</Typography>
                <Typography variant="body1" fontWeight="medium" gutterBottom>
                  {selectedTest.technician.fullName}
                </Typography>
              </Grid>
            )}
            {selectedTest?.instructions && (
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">Instructions</Typography>
                <Paper sx={{ p: 2, mt: 1, bgcolor: 'grey.50' }}>
                  <Typography variant="body2">
                    {selectedTest.instructions}
                  </Typography>
                </Paper>
              </Grid>
            )}
            {selectedTest?.results && (
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">Test Results</Typography>
                <Paper sx={{ p: 2, mt: 1, bgcolor: 'success.50', border: '1px solid', borderColor: 'success.main' }}>
                  <Typography variant="body2">
                    {typeof selectedTest.results === 'object'
                      ? selectedTest.results.results || JSON.stringify(selectedTest.results, null, 2)
                      : selectedTest.results
                    }
                  </Typography>
                </Paper>
              </Grid>
            )}
            {selectedTest?.notes && (
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">Additional Notes</Typography>
                <Paper sx={{ p: 2, mt: 1, bgcolor: 'grey.50' }}>
                  <Typography variant="body2">
                    {selectedTest.notes}
                  </Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
