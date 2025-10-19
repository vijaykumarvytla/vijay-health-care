import React, { useState } from 'react';
import { useQuery, gql, useMutation } from '@apollo/client';
import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider,
} from '@mui/material';
import { CheckCircle, Cancel, Person, SwapHoriz } from '@mui/icons-material';

const PENDING_TRANSFERS_QUERY = gql`
  query PendingTransfers {
    pendingTransferRequests {
      id
      patient {
        id
        fullName
        patientId
        age
        gender
      }
      fromDoctor {
        id
        fullName
      }
      reason
      createdAt
    }
  }
`;

const RESPOND_TO_TRANSFER = gql`
  mutation RespondToTransfer($transferRequestId: ID!, $action: String!, $rejectionReason: String) {
    respondToTransferRequest(transferRequestId: $transferRequestId, action: $action, rejectionReason: $rejectionReason) {
      transferRequest {
        id
        status
      }
      errors
    }
  }
`;

export const PendingTransfersPage: React.FC = () => {
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const { loading, error, data, refetch } = useQuery(PENDING_TRANSFERS_QUERY);
  const [respondToTransfer, { loading: responding }] = useMutation(RESPOND_TO_TRANSFER);

  const handleAccept = async (transferRequest: any) => {
    try {
      const { data } = await respondToTransfer({
        variables: {
          transferRequestId: transferRequest.id,
          action: 'accept',
        },
      });

      if (data.respondToTransferRequest.errors.length === 0) {
        alert(`Transfer accepted! ${transferRequest.patient.fullName} is now your patient.`);
        refetch();
      } else {
        alert('Error: ' + data.respondToTransferRequest.errors.join(', '));
      }
    } catch (err: any) {
      alert('Error accepting transfer: ' + err.message);
    }
  };

  const handleRejectClick = (transferRequest: any) => {
    setSelectedTransfer(transferRequest);
    setRejectDialogOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedTransfer) return;

    try {
      const { data } = await respondToTransfer({
        variables: {
          transferRequestId: selectedTransfer.id,
          action: 'reject',
          rejectionReason: rejectionReason,
        },
      });

      if (data.respondToTransferRequest.errors.length === 0) {
        alert('Transfer request rejected.');
        refetch();
        setRejectDialogOpen(false);
        setRejectionReason('');
      } else {
        alert('Error: ' + data.respondToTransferRequest.errors.join(', '));
      }
    } catch (err: any) {
      alert('Error rejecting transfer: ' + err.message);
    }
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
        <Alert severity="error">Error loading transfer requests: {error.message}</Alert>
      </Box>
    );
  }

  const transfers = data?.pendingTransferRequests || [];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Pending Transfer Requests
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Review and respond to patient transfer requests
        </Typography>
      </Box>

      {transfers.length === 0 ? (
        <Card>
          <CardContent>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <SwapHoriz sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No pending transfer requests
              </Typography>
              <Typography variant="body2" color="text.secondary">
                You'll see transfer requests here when other doctors want to transfer patients to you.
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <List>
          {transfers.map((transfer: any) => (
            <Card key={transfer.id} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Person color="primary" />
                      <Typography variant="h6">
                        {transfer.patient.fullName}
                      </Typography>
                      <Chip label={transfer.patient.patientId} size="small" variant="outlined" />
                    </Box>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {transfer.patient.age} years old • {transfer.patient.gender}
                    </Typography>

                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>From:</strong> Dr. {transfer.fromDoctor.fullName}
                    </Typography>

                    {transfer.reason && (
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <strong>Reason:</strong> {transfer.reason}
                      </Typography>
                    )}

                    <Typography variant="caption" color="text.secondary">
                      Requested: {new Date(transfer.createdAt).toLocaleString()}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircle />}
                      onClick={() => handleAccept(transfer)}
                      disabled={responding}
                      size="small"
                    >
                      Accept
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<Cancel />}
                      onClick={() => handleRejectClick(transfer)}
                      disabled={responding}
                      size="small"
                    >
                      Reject
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </List>
      )}

      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Reject Transfer Request</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Are you sure you want to reject the transfer request for{' '}
            <strong>{selectedTransfer?.patient.fullName}</strong>?
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Rejection Reason (Optional)"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="e.g., Capacity full, specialty mismatch, etc."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleRejectConfirm} color="error" variant="contained">
            Reject Transfer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
