import React, { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Chip,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Divider,
} from '@mui/material';
import { Add, Flag } from '@mui/icons-material';

const CARE_NOTES_QUERY = gql`
  query CareNotes($patientId: ID, $todayOnly: Boolean, $limit: Int) {
    careNotes(patientId: $patientId, todayOnly: $todayOnly, limit: $limit) {
      id
      content
      noteType
      category
      priority
      shift
      flaggedForNextShift
      createdAt
      createdBy {
        fullName
      }
      patient {
        id
        fullName
      }
    }
  }
`;

const CREATE_CARE_NOTE = gql`
  mutation CreateCareNote(
    $patientId: ID!
    $content: String!
    $noteType: String
    $category: String
    $priority: String
    $flaggedForNextShift: Boolean
  ) {
    createCareNote(
      patientId: $patientId
      content: $content
      noteType: $noteType
      category: $category
      priority: $priority
      flaggedForNextShift: $flaggedForNextShift
    ) {
      careNote {
        id
      }
      errors
    }
  }
`;

interface CareNotesSectionProps {
  patientId?: string;
  todayOnly?: boolean;
  showQuickEntry?: boolean;
}

export const CareNotesSection: React.FC<CareNotesSectionProps> = ({
  patientId,
  todayOnly = true,
  showQuickEntry = true,
}) => {
  const [noteForm, setNoteForm] = useState({
    content: '',
    noteType: 'observation',
    category: '',
    priority: 'routine',
    flaggedForNextShift: false,
    selectedPatientId: patientId || '',
  });

  const { loading, error, data, refetch } = useQuery(CARE_NOTES_QUERY, {
    variables: { patientId, todayOnly, limit: 50 },
  });

  const [createCareNote, { loading: creating }] = useMutation(CREATE_CARE_NOTE);

  const handleSubmit = async () => {
    if (!noteForm.content || !noteForm.selectedPatientId) {
      alert('Please enter a note and select a patient');
      return;
    }

    try {
      await createCareNote({
        variables: {
          patientId: noteForm.selectedPatientId,
          content: noteForm.content,
          noteType: noteForm.noteType,
          category: noteForm.category || null,
          priority: noteForm.priority,
          flaggedForNextShift: noteForm.flaggedForNextShift,
        },
      });

      // Reset form
      setNoteForm({
        ...noteForm,
        content: '',
        category: '',
        flaggedForNextShift: false,
      });

      // Refetch notes
      refetch();
    } catch (error) {
      console.error('Failed to create care note:', error);
      alert('Failed to create care note');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'error';
      case 'important':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      {showQuickEntry && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Note Entry
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Note"
                  multiline
                  rows={3}
                  fullWidth
                  value={noteForm.content}
                  onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                  placeholder="Enter observation, activity, or note..."
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={noteForm.noteType}
                    label="Type"
                    onChange={(e) => setNoteForm({ ...noteForm, noteType: e.target.value })}
                  >
                    <MenuItem value="observation">Observation</MenuItem>
                    <MenuItem value="activity">Activity</MenuItem>
                    <MenuItem value="assessment">Assessment</MenuItem>
                    <MenuItem value="incident">Incident</MenuItem>
                    <MenuItem value="handoff">Handoff</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={noteForm.category}
                    label="Category"
                    onChange={(e) => setNoteForm({ ...noteForm, category: e.target.value })}
                  >
                    <MenuItem value="">None</MenuItem>
                    <MenuItem value="vital_signs">Vital Signs</MenuItem>
                    <MenuItem value="medication">Medication</MenuItem>
                    <MenuItem value="nutrition">Nutrition</MenuItem>
                    <MenuItem value="mobility">Mobility</MenuItem>
                    <MenuItem value="hygiene">Hygiene</MenuItem>
                    <MenuItem value="behavior">Behavior</MenuItem>
                    <MenuItem value="pain">Pain</MenuItem>
                    <MenuItem value="wound_care">Wound Care</MenuItem>
                    <MenuItem value="respiratory">Respiratory</MenuItem>
                    <MenuItem value="skin_integrity">Skin Integrity</MenuItem>
                    <MenuItem value="emotional_status">Emotional Status</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={noteForm.priority}
                    label="Priority"
                    onChange={(e) => setNoteForm({ ...noteForm, priority: e.target.value })}
                  >
                    <MenuItem value="routine">Routine</MenuItem>
                    <MenuItem value="important">Important</MenuItem>
                    <MenuItem value="urgent">Urgent</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={noteForm.flaggedForNextShift}
                      onChange={(e) =>
                        setNoteForm({ ...noteForm, flaggedForNextShift: e.target.checked })
                      }
                    />
                  }
                  label="Flag for Next Shift"
                />
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleSubmit}
                  disabled={creating}
                >
                  {creating ? 'Adding...' : 'Add Note'}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {todayOnly ? "Today's Care Notes" : 'Care Notes'}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          {loading && <Typography>Loading...</Typography>}
          {error && <Typography color="error">Error loading notes</Typography>}
          {data?.careNotes && data.careNotes.length === 0 && (
            <Typography color="text.secondary">No care notes yet</Typography>
          )}
          <List>
            {data?.careNotes?.map((note: any) => (
              <ListItem
                key={note.id}
                sx={{
                  border: '1px solid',
                  borderColor: note.priority === 'urgent' ? 'error.main' : 'divider',
                  borderRadius: 1,
                  mb: 1,
                  bgcolor: note.flaggedForNextShift ? '#fff3e0' : 'background.paper',
                }}
              >
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography variant="body1">{note.content}</Typography>
                      {note.flaggedForNextShift && <Flag color="warning" fontSize="small" />}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="caption" display="block">
                        {!patientId && `Patient: ${note.patient.fullName} • `}
                        {note.createdBy.fullName} • {new Date(note.createdAt).toLocaleString()}
                        {note.shift && ` • ${note.shift} shift`}
                      </Typography>
                      <Box sx={{ mt: 0.5, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        <Chip label={note.noteType} size="small" variant="outlined" />
                        {note.category && (
                          <Chip
                            label={note.category.replace('_', ' ')}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        )}
                        <Chip
                          label={note.priority}
                          size="small"
                          color={getPriorityColor(note.priority)}
                        />
                      </Box>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};
