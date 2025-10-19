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
  Autocomplete,
  Paper,
  Alert,
} from '@mui/material';
import { Add, Flag, Person } from '@mui/icons-material';

const PATIENTS_QUERY = gql`
  query Patients {
    patients {
      id
      fullName
      patientId
    }
  }
`;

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
        patientId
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

export const CareNotesPage: React.FC = () => {
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [filterTodayOnly, setFilterTodayOnly] = useState(true);
  const [noteForm, setNoteForm] = useState({
    content: '',
    noteType: 'observation',
    category: '',
    priority: 'routine',
    flaggedForNextShift: false,
  });

  const { data: patientsData } = useQuery(PATIENTS_QUERY);
  const { loading, error, data, refetch } = useQuery(CARE_NOTES_QUERY, {
    variables: {
      patientId: selectedPatient?.id,
      todayOnly: filterTodayOnly,
      limit: 100,
    },
  });

  const [createCareNote, { loading: creating }] = useMutation(CREATE_CARE_NOTE);

  const handleSubmit = async () => {
    if (!noteForm.content || !selectedPatient) {
      alert('Please select a patient and enter a note');
      return;
    }

    try {
      await createCareNote({
        variables: {
          patientId: selectedPatient.id,
          content: noteForm.content,
          noteType: noteForm.noteType,
          category: noteForm.category || null,
          priority: noteForm.priority,
          flaggedForNextShift: noteForm.flaggedForNextShift,
        },
      });

      setNoteForm({
        content: '',
        noteType: 'observation',
        category: '',
        priority: 'routine',
        flaggedForNextShift: false,
      });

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
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Care Notes
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Document patient observations and care activities
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Add Care Note
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Autocomplete
                options={patientsData?.patients || []}
                getOptionLabel={(option: any) => `${option.fullName} (${option.patientId})`}
                value={selectedPatient}
                onChange={(_, newValue) => setSelectedPatient(newValue)}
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
              <TextField
                label="Note"
                multiline
                rows={4}
                fullWidth
                required
                value={noteForm.content}
                onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                placeholder="Enter observation or care activity..."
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
                  <MenuItem value="pain">Pain</MenuItem>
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
                disabled={creating || !selectedPatient}
                fullWidth
              >
                {creating ? 'Adding...' : 'Add Care Note'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              {selectedPatient ? `Notes for ${selectedPatient.fullName}` : 'All Care Notes'}
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={filterTodayOnly}
                  onChange={(e) => setFilterTodayOnly(e.target.checked)}
                />
              }
              label="Today Only"
            />
          </Box>

          <Divider sx={{ mb: 2 }} />

          {loading && <Typography>Loading...</Typography>}
          {error && <Alert severity="error">Error loading notes</Alert>}

          {!loading && data?.careNotes && data.careNotes.length === 0 && (
            <Alert severity="info">
              No care notes yet. Select a patient and add a note above.
            </Alert>
          )}

          <List>
            {data?.careNotes?.map((note: any) => (
              <ListItem
                key={note.id}
                component={Paper}
                elevation={1}
                sx={{
                  mb: 2,
                  p: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderLeft: `4px solid`,
                  borderLeftColor: note.flaggedForNextShift ? 'warning.main' : getPriorityColor(note.priority) + '.main',
                }}
              >
                <ListItemText
                  primary={
                    <Box>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        {note.content}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                        <Chip label={note.noteType} size="small" variant="outlined" />
                        {note.category && (
                          <Chip
                            label={note.category.replace(/_/g, ' ')}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        )}
                        <Chip label={note.priority} size="small" color={getPriorityColor(note.priority)} />
                        {note.shift && <Chip label={`${note.shift} shift`} size="small" variant="outlined" />}
                        {note.flaggedForNextShift && (
                          <Chip icon={<Flag />} label="Flagged" size="small" color="warning" />
                        )}
                      </Box>
                    </Box>
                  }
                  secondary={
                    <Typography variant="caption">
                      {!selectedPatient && `${note.patient.fullName} (${note.patient.patientId}) • `}
                      {note.createdBy.fullName} • {new Date(note.createdAt).toLocaleString()}
                    </Typography>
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
