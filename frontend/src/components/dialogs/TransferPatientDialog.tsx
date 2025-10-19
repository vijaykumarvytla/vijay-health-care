import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import { gql, useMutation, useQuery } from '@apollo/client';

const GET_DOCTORS = gql`
  query GetDoctors {
    users(role: "doctor") {
      id
      fullName
    }
  }
`;

const CREATE_TRANSFER_REQUEST = gql`
  mutation CreateTransferRequest($patientId: ID!, $toDoctorId: ID!, $reason: String) {
    createTransferRequest(patientId: $patientId, toDoctorId: $toDoctorId, reason: $reason) {
      transferRequest {
        id
        status
      }
      errors
    }
  }
`;

interface TransferPatientDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  patient: any;
  currentDoctorId?: string;
}

export const TransferPatientDialog: React.FC<TransferPatientDialogProps> = ({
  open,
  onClose,
  onSuccess,
  patient,
  currentDoctorId,
}) => {
  const [toDoctorId, setToDoctorId] = useState('');
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState('');

  const { data: doctorsData } = useQuery(GET_DOCTORS);
  const [createTransferRequest, { loading, error }] = useMutation(CREATE_TRANSFER_REQUEST);

  const doctors = doctorsData?.users || [];
  const availableDoctors = doctors.filter((doc: any) => doc.id !== currentDoctorId);

  const handleSubmit = async () => {
    setValidationError('');

    if (!toDoctorId) {
      setValidationError('Please select a doctor to transfer to');
      return;
    }

    try {
      const { data } = await createTransferRequest({
        variables: {
          patientId: patient.id,
          toDoctorId,
          reason,
        },
      });

      if (data.createTransferRequest.errors.length === 0) {
        alert('Transfer request sent successfully! The receiving doctor must accept it.');
        onSuccess();
        handleClose();
      } else {
        setValidationError(data.createTransferRequest.errors.join(', '));
      }
    } catch (err: any) {
      setValidationError(err.message || 'Failed to create transfer request');
    }
  };

  const handleClose = () => {
    setToDoctorId('');
    setReason('');
    setValidationError('');
    onClose();
  };

  if (!patient) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Transfer Patient</DialogTitle>
      <DialogContent>
        {validationError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {validationError}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error.message}
          </Alert>
        )}

        <Alert severity="info" sx={{ mb: 3 }}>
          You are requesting to transfer <strong>{patient.fullName}'s</strong> upcoming appointments to another doctor.
          All scheduled and confirmed appointments will be reassigned to the receiving doctor, who must review and accept this request.
        </Alert>

        <TextField
          fullWidth
          select
          label="Transfer To Doctor"
          value={toDoctorId}
          onChange={(e) => setToDoctorId(e.target.value)}
          sx={{ mb: 2 }}
        >
          <MenuItem value="">Select a doctor</MenuItem>
          {availableDoctors.map((doctor: any) => (
            <MenuItem key={doctor.id} value={doctor.id}>
              Dr. {doctor.fullName}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          fullWidth
          multiline
          rows={4}
          label="Reason for Transfer (Optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g., Patient requested specialist care, better availability, etc."
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || !toDoctorId}
        >
          {loading ? <CircularProgress size={24} /> : 'Send Transfer Request'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
