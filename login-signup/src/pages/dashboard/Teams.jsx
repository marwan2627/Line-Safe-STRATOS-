
import React, { useEffect, useState } from 'react';

import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  IconButton,
  Chip,
  InputAdornment,
  CircularProgress,
  Alert,
  Checkbox,
  ListItemText
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import {
  collection,
  onSnapshot,
  doc,
  writeBatch,
  serverTimestamp,
  query,
  where,
  getDocs
} from 'firebase/firestore';

import { db } from '../../firebase';

const emptyTeam = {
  teamId: '',
  teamName: '',
  leaderId: '',
  workerIds: [],
  status: 'Active'
};

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [team, setTeam] = useState({ ...emptyTeam });
  const [editingId, setEditingId] = useState(null);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let teamsLoaded = false;
    let workersLoaded = false;

    const updateLoading = () => {
      if (teamsLoaded && workersLoaded) {
        setLoading(false);
      }
    };

    const unsubscribeTeams = onSnapshot(
      collection(db, 'teams'),
      snapshot => {
        setTeams(
          snapshot.docs.map(item => ({
            ...item.data(),
            id: item.id
          }))
        );
        teamsLoaded = true;
        updateLoading();
      },
      err => {
        console.error('Team loading error:', err);
        setError(`Unable to load teams: ${err.message}`);
        setLoading(false);
      }
    );

    const unsubscribeWorkers = onSnapshot(
      collection(db, 'workers'),
      snapshot => {
        setWorkers(
          snapshot.docs.map(item => ({
            ...item.data(),
            id: item.id
          }))
        );
        workersLoaded = true;
        updateLoading();
      },
      err => {
        console.error('Worker loading error:', err);
        setError(`Unable to load workers: ${err.message}`);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeTeams();
      unsubscribeWorkers();
    };
  }, []);

  const activeWorkers = workers.filter(
    item => item.status !== 'Inactive'
  );

  const getWorkerName = id => {
    const worker = workers.find(item => item.id === id);
    return worker ? worker.name : 'Worker not found';
  };

  const handleAdd = () => {
    setTeam({ ...emptyTeam });
    setEditingId(null);
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleEdit = item => {
    setTeam({
      teamId: item.teamId || '',
      teamName: item.teamName || '',
      leaderId: item.leaderId || '',
      workerIds: item.workerIds || [],
      status: item.status || 'Active'
    });

    setEditingId(item.id);
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleWorkerSelection = (workerId, checked) => {
    setTeam(previous => ({
      ...previous,
      workerIds: checked
        ? [...new Set([...previous.workerIds, workerId])]
        : previous.workerIds.filter(id => id !== workerId)
    }));
  };

  const handleSave = async () => {
    if (
      !team.teamId.trim() ||
      !team.teamName.trim() ||
      !team.leaderId
    ) {
      setError(
        'Please enter Team ID, Team Name and select a Team Leader.'
      );
      return;
    }

    const duplicate = teams.some(
      item =>
        item.teamId?.toLowerCase() ===
          team.teamId.trim().toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      setError('This Team ID already exists.');
      return;
    }

    const leader = activeWorkers.find(
      item => item.id === team.leaderId
    );

    if (!leader) {
      setError('Please select a valid active team leader.');
      return;
    }

    const selectedWorkerIds = [
      ...new Set([
        ...(team.workerIds || []),
        team.leaderId
      ])
    ];

    // Check that selected workers exist in Firestore.
    // Previously assigned inactive workers are allowed.
    const invalidWorker = selectedWorkerIds.some(
      id => !workers.some(worker => worker.id === id)
    );

    if (invalidWorker) {
      setError(
        'A selected worker could not be found in the workers collection. Please check the worker records.'
      );
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const batch = writeBatch(db);

      const teamRef = editingId
        ? doc(db, 'teams', editingId)
        : doc(collection(db, 'teams'));

      const updatedTeam = {
        teamId: team.teamId.trim(),
        teamName: team.teamName.trim(),
        leaderId: team.leaderId,
        workerIds: selectedWorkerIds,
        status: team.status,
        updatedAt: serverTimestamp()
      };

      if (!editingId) {
        updatedTeam.createdAt = serverTimestamp();
      }

      batch.set(teamRef, updatedTeam, { merge: true });

      // Remove selected workers from their previous teams.
      teams.forEach(existingTeam => {
        if (existingTeam.id === teamRef.id) return;

        const remainingWorkers = (
          existingTeam.workerIds || []
        ).filter(id => !selectedWorkerIds.includes(id));

        if (
          remainingWorkers.length !==
          (existingTeam.workerIds || []).length
        ) {
          batch.update(
            doc(db, 'teams', existingTeam.id),
            {
              workerIds: remainingWorkers,
              leaderId:
                selectedWorkerIds.includes(existingTeam.leaderId)
                  ? ''
                  : existingTeam.leaderId,
              updatedAt: serverTimestamp()
            }
          );
        }
      });

      // Calculate final worker assignments.
      const finalTeams = teams
        .filter(item => item.id !== teamRef.id)
        .map(item => ({
          ...item,
          workerIds: (item.workerIds || []).filter(
            id => !selectedWorkerIds.includes(id)
          )
        }));

      finalTeams.push({
        id: teamRef.id,
        ...updatedTeam
      });

      // Synchronize worker documents.
      workers.forEach(worker => {
        const assignedTeam = finalTeams.find(
          item => (item.workerIds || []).includes(worker.id)
        );

        const newTeamName = assignedTeam
          ? assignedTeam.teamName
          : '';

        if ((worker.team || '') !== newTeamName) {
          batch.update(
            doc(db, 'workers', worker.id),
            {
              team: newTeamName,
              updatedAt: serverTimestamp()
            }
          );
        }
      });

      await batch.commit();

      setOpen(false);
      setTeam({ ...emptyTeam });
      setEditingId(null);

      setSuccess(
        editingId
          ? 'Team updated and worker assignments synchronized.'
          : 'Team created and worker assignments synchronized.'
      );

    } catch (err) {
      console.error('Team save error:', err);
      setError(
        `Unable to save team: ${err.message || 'Unknown error'}`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async id => {
    const selectedTeam = teams.find(item => item.id === id);

    if (!selectedTeam) return;

    if (
      !window.confirm(
        'Are you sure you want to delete this team?'
      )
    ) {
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const linesQuery = query(
        collection(db, 'lines'),
        where('teamId', '==', id)
      );

      const assignmentsQuery = query(
        collection(db, 'assignments'),
        where('teamId', '==', id)
      );

      const [lineSnapshot, assignmentSnapshot] =
        await Promise.all([
          getDocs(linesQuery),
          getDocs(assignmentsQuery)
        ]);

      if (
        !lineSnapshot.empty ||
        !assignmentSnapshot.empty
      ) {
        setError(
          'This team is linked to transmission lines or inspection assignments. Remove those references before deleting it.'
        );
        return;
      }

      const batch = writeBatch(db);

      batch.delete(doc(db, 'teams', id));

      (selectedTeam.workerIds || []).forEach(workerId => {
        const worker = workers.find(
          item => item.id === workerId
        );

        if (!worker) return;

        const otherTeam = teams.find(
          item =>
            item.id !== id &&
            (item.workerIds || []).includes(workerId)
        );

        const newTeamName = otherTeam
          ? otherTeam.teamName
          : '';

        if ((worker.team || '') !== newTeamName) {
          batch.update(
            doc(db, 'workers', workerId),
            {
              team: newTeamName,
              updatedAt: serverTimestamp()
            }
          );
        }
      });

      await batch.commit();
      setSuccess('Team deleted successfully.');

    } catch (err) {
      console.error('Team deletion error:', err);
      setError(
        `Unable to delete team: ${err.message || 'Unknown error'}`
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredTeams = teams.filter(item =>
    `${item.teamId || ''} ${item.teamName || ''} ${getWorkerName(
      item.leaderId
    )}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = teams.filter(
    item => item.status === 'Active'
  ).length;

  const inactiveCount = teams.length - activeCount;

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, width: '100%' }}>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight="700" color="#1E293B">
            Team Management
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Create teams and manage worker assignments.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
          sx={{
            bgcolor: '#2563EB',
            '&:hover': { bgcolor: '#1D4ED8' },
            textTransform: 'none'
          }}
        >
          Add Team
        </Button>
      </Box>

      {error && !open && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess('')}
        >
          {success}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(3, 1fr)'
          },
          gap: 2,
          mb: 3
        }}
      >
        {[
          { label: 'Total Teams', value: teams.length },
          { label: 'Active Teams', value: activeCount },
          { label: 'Inactive Teams', value: inactiveCount }
        ].map(item => (
          <Paper
            key={item.label}
            elevation={0}
            sx={{
              p: 2.5,
              border: '1px solid #E2E8F0',
              borderRadius: 2
            }}
          >
            <Typography color="text.secondary" variant="body2">
              {item.label}
            </Typography>
            <Typography variant="h4" fontWeight="700" sx={{ mt: 1 }}>
              {item.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Paper
        elevation={0}
        sx={{
          border: '1px solid #E2E8F0',
          borderRadius: 2,
          p: 2
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Search by team ID, team name or leader..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ mb: 2, maxWidth: 450 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            )
          }}
        />

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                  <TableCell><b>Team ID</b></TableCell>
                  <TableCell><b>Team Name</b></TableCell>
                  <TableCell><b>Team Leader</b></TableCell>
                  <TableCell><b>Workers</b></TableCell>
                  <TableCell><b>Status</b></TableCell>
                  <TableCell align="center"><b>Actions</b></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredTeams.length > 0 ? (
                  filteredTeams.map(item => (
                    <TableRow key={item.id} hover>
                      <TableCell>{item.teamId}</TableCell>
                      <TableCell>{item.teamName}</TableCell>
                      <TableCell>
                        {getWorkerName(item.leaderId)}
                      </TableCell>
                      <TableCell>
                        {(item.workerIds || []).length}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={item.status || 'Active'}
                          size="small"
                          color={
                            item.status === 'Active'
                              ? 'success'
                              : 'default'
                          }
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          color="primary"
                          onClick={() => handleEdit(item)}
                          title="Edit team"
                          disabled={saving}
                        >
                          <EditIcon />
                        </IconButton>

                        <IconButton
                          color="error"
                          onClick={() => handleDelete(item.id)}
                          title="Delete team"
                          disabled={saving}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                      {search
                        ? 'No matching teams found.'
                        : 'No teams added yet. Click Add Team to get started.'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Dialog
        open={open}
        onClose={() => !saving && setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingId ? 'Edit Team' : 'Add New Team'}
        </DialogTitle>

        <DialogContent>
          <TextField
            label="Team ID"
            fullWidth
            margin="normal"
            value={team.teamId}
            onChange={e =>
              setTeam({ ...team, teamId: e.target.value })
            }
          />

          <TextField
            label="Team Name"
            fullWidth
            margin="normal"
            value={team.teamName}
            onChange={e =>
              setTeam({ ...team, teamName: e.target.value })
            }
          />

          <TextField
            select
            label="Team Leader"
            fullWidth
            margin="normal"
            value={team.leaderId}
            onChange={e =>
              setTeam({
                ...team,
                leaderId: e.target.value
              })
            }
          >
            {activeWorkers.map(item => (
              <MenuItem key={item.id} value={item.id}>
                {item.name} ({item.employeeId || 'No Employee ID'})
              </MenuItem>
            ))}
          </TextField>

          <Box sx={{ mt: 2 }}>
            <Typography fontWeight={600} sx={{ mb: 1 }}>
              Assign Workers
            </Typography>

            <Paper
              variant="outlined"
              sx={{
                maxHeight: 240,
                overflowY: 'auto',
                p: 1
              }}
            >
              {activeWorkers.length > 0 ? (
                activeWorkers.map(item => (
                  <Box
                    key={item.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      borderBottom: '1px solid #eee'
                    }}
                  >
                    <Checkbox
                      checked={team.workerIds.includes(item.id)}
                      onChange={e =>
                        handleWorkerSelection(
                          item.id,
                          e.target.checked
                        )
                      }
                      disabled={saving}
                    />

                    <ListItemText
                      primary={item.name}
                      secondary={item.employeeId || 'No Employee ID'}
                    />
                  </Box>
                ))
              ) : (
                <Typography color="text.secondary" sx={{ p: 2 }}>
                  No active workers available.
                </Typography>
              )}
            </Paper>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 1 }}
            >
              Selected workers: {team.workerIds.length}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block' }}
            >
              The team leader will automatically be included when saving.
            </Typography>
          </Box>

          <TextField
            select
            label="Team Status"
            fullWidth
            margin="normal"
            value={team.status}
            onChange={e =>
              setTeam({
                ...team,
                status: e.target.value
              })
            }
          >
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </TextField>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            color="inherit"
            onClick={() => setOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{ bgcolor: '#2563EB' }}
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Team'
                : 'Save Team'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Teams;
