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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Paper,
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';

const LAB_TECH_DASHBOARD_QUERY = gql`
  query LabTechDashboard {
    pendingLabTests: labTests(status: "pending") {
      id
      testType
      patient {
        id
        fullName
        patientId
      }
      orderedBy {
        fullName
      }
      orderedAt
      instructions
    }
    inProgressLabTests: labTests(status: "in_progress") {
      id
      testType
      patient {
        fullName
      }
      orderedAt
    }
    completedLabTests: labTests(status: "completed", limit: 20) {
      id
      testType
      patient {
        fullName
      }
      completedAt
    }
  }
`;

const UPLOAD_LAB_RESULTS = gql`
  mutation UploadLabResults($labTestId: ID!, $resultsData: JSON, $notes: String, $fileData: String, $filename: String) {
    uploadLabResults(labTestId: $labTestId, resultsData: $resultsData, notes: $notes, fileData: $fileData, filename: $filename) {
      labTest {
        id
        status
        results
        resultFiles {
          filename
          url
        }
      }
      errors
    }
  }
`;

export const LabTechnicianDashboard: React.FC = () => {
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  const { loading, error, data, refetch } = useQuery(LAB_TECH_DASHBOARD_QUERY);
  const [uploadResults, { loading: uploading }] = useMutation(UPLOAD_LAB_RESULTS);

  const handleUploadClick = (test: any) => {
    setSelectedTest(test);
    setUploadDialogOpen(true);
  };

  const handleUploadSubmit = async () => {
    if (files.length === 0 && !notes) {
      alert('Please attach at least one file or add notes');
      return;
    }

    try {
      // Convert first file to Base64 if files exist
      let fileData = null;
      let filename = null;

      if (files.length > 0) {
        const file = files[0];  // Upload first file only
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

      await uploadResults({
        variables: {
          labTestId: selectedTest.id,
          resultsData: null,
          notes: notes || null,
          fileData,
          filename,
        },
      });

      setUploadDialogOpen(false);
      setNotes('');
      setFiles([]);
      refetch();
      alert(`Results uploaded successfully!${files.length > 1 ? '\nNote: Only first file was uploaded.' : ''}`);
    } catch (error: any) {
      console.error('Failed to upload results:', error);
      const errorMessage = error?.graphQLErrors?.[0]?.message || error?.message || 'Unknown error';
      alert(`Failed to upload results: ${errorMessage}`);
    }
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography color="error">Error loading dashboard</Typography>;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Lab Technician Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Pending Lab Tests */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Pending Lab Tests ({data?.pendingLabTests?.length || 0})
              </Typography>
              <List>
                {data?.pendingLabTests?.map((test: any) => (
                  <ListItem key={test.id} divider>
                    <ListItemText
                      primary={
                        <>
                          <Typography variant="subtitle1">
                            {test.patient.fullName} ({test.patient.patientId})
                          </Typography>
                          <Chip label={test.testType} size="small" color="primary" />
                        </>
                      }
                      secondary={
                        <>
                          Ordered by: {test.orderedBy.fullName}
                          <br />
                          Date: {new Date(test.orderedAt).toLocaleDateString()}
                          {test.instructions && (
                            <>
                              <br />
                              Instructions: {test.instructions}
                            </>
                          )}
                        </>
                      }
                    />
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleUploadClick(test)}
                      startIcon={<CloudUpload />}
                    >
                      Upload Results
                    </Button>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* In Progress Tests */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                In Progress ({data?.inProgressLabTests?.length || 0})
              </Typography>
              <List>
                {data?.inProgressLabTests?.map((test: any) => (
                  <ListItem key={test.id} divider>
                    <ListItemText
                      primary={test.patient.fullName}
                      secondary={`${test.testType} - Started ${new Date(
                        test.orderedAt
                      ).toLocaleDateString()}`}
                    />
                    <Button
                      variant="outlined"
                      onClick={() => handleUploadClick(test)}
                    >
                      Complete
                    </Button>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Completed Tests */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recently Completed
              </Typography>
              <List>
                {data?.completedLabTests?.map((test: any) => (
                  <ListItem key={test.id} divider>
                    <ListItemText
                      primary={test.patient.fullName}
                      secondary={`${test.testType} - Completed ${new Date(
                        test.completedAt
                      ).toLocaleDateString()}`}
                    />
                    <Chip label="Completed" color="success" size="small" />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Upload Results Dialog */}
      <Dialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Upload Lab Results - {selectedTest?.testType}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Patient: <strong>{selectedTest?.patient?.fullName}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Test Type: <strong>{selectedTest?.testType}</strong>
            </Typography>
            {selectedTest?.instructions && (
              <Paper sx={{ p: 2, mt: 2, bgcolor: 'info.50', border: '1px solid', borderColor: 'info.main' }}>
                <Typography variant="caption" color="info.dark" fontWeight="bold">
                  Doctor's Instructions:
                </Typography>
                <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                  {selectedTest.instructions}
                </Typography>
              </Paper>
            )}
          </Box>

          <Box sx={{ mt: 3 }}>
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
                  const selectedFiles = Array.from(e.target.files || []);
                  setFiles(selectedFiles);
                }}
              />
            </Button>
            {files.length > 0 && (
              <Box sx={{ mt: 1 }}>
                {files.map((file, idx) => (
                  <Chip
                    key={idx}
                    label={file.name}
                    onDelete={() => {
                      const newFiles = files.filter((_, i) => i !== idx);
                      setFiles(newFiles);
                    }}
                    sx={{ mr: 1, mb: 1 }}
                  />
                ))}
              </Box>
            )}
            {files.length === 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                No files selected
              </Typography>
            )}
          </Box>

          <TextField
            label="Notes"
            multiline
            rows={4}
            fullWidth
            margin="normal"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional notes or observations..."
            sx={{ mt: 3 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleUploadSubmit}
            variant="contained"
            disabled={uploading || (files.length === 0 && !notes)}
          >
            {uploading ? 'Uploading...' : 'Upload Results'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
