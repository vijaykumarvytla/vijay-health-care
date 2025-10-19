import React, { useState } from 'react';
import { useMutation, gql } from '@apollo/client';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Chip,
  Box,
} from '@mui/material';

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

interface OrderLabTestDialogProps {
  open: boolean;
  onClose: () => void;
  patient: any;
  onSuccess?: () => void;
}

export const OrderLabTestDialog: React.FC<OrderLabTestDialogProps> = ({
  open,
  onClose,
  patient,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
    testTypes: [] as string[],
    instructions: '',
  });

  const [orderLabTest, { loading }] = useMutation(ORDER_LAB_TEST);

  const handleSubmit = async () => {
    if (formData.testTypes.length === 0) {
      alert('Please select at least one test type');
      return;
    }

    try {
      let successCount = 0;
      let failedTests: string[] = [];

      // Order each test separately
      for (const testType of formData.testTypes) {
        const { data } = await orderLabTest({
          variables: {
            patientId: patient.id,
            testType: testType,
            instructions: formData.instructions || null,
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

      setFormData({ testTypes: [], instructions: '' });
      onClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Failed to order lab tests:', error);
      alert('Failed to order lab tests');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Order Lab Tests - {patient?.fullName}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <FormControl fullWidth required>
              <InputLabel>Test Types</InputLabel>
              <Select
                multiple
                value={formData.testTypes}
                label="Test Types"
                onChange={(e) => setFormData({ ...formData, testTypes: e.target.value as string[] })}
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
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              placeholder="Special instructions for the lab technician..."
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || formData.testTypes.length === 0}
        >
          {loading ? 'Ordering...' : `Order ${formData.testTypes.length > 0 ? `${formData.testTypes.length} Test${formData.testTypes.length > 1 ? 's' : ''}` : 'Tests'}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
