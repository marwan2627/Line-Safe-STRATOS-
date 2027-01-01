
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
  InputAdornment
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const emptyTeam = {
  teamId: '',
  teamName: '',
  leaderId: '',
  workerIds: [],
  status: 'Active'
};

const Teams = () => {
  const [teams, setTeams] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('linesafe_teams')) || [];
    } catch {
      return [];
    }
  });

  const [workers, setWorkers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('linesafe_workers')) || [];
    } catch {
      return [];
    }
  });

  const [team, setTeam] = useState(emptyTeam);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('linesafe_teams', JSON.stringify(teams));
  }, [teams]);

  const refreshWorkers = () => {
    try {
      setWorkers(JSON.parse(localStorage.getItem('linesafe_workers')) || []);
    } catch {
      setWorkers([]);
    }
  };

  const handleAdd = () => {
    refreshWorkers();
    setTeam(emptyTeam);
    setEditingId(null);
    setError('');
    setOpen(true);
  };

  const handleEdit = (item) => {
    refreshWorkers();
    setTeam({ ...item, workerIds: item.workerIds || [] });
    setEditingId(item.id);
    setError('');
    setOpen(true);
  };

  const handleSave = () => {
    if (!team.teamId.trim() || !team.teamName.trim() || !team.leaderId) {
      setError('Please enter Team ID, Team Name and select a Team Leader.');
      return;
    }

    const duplicate = teams.some(
      item =>
        item.teamId.toLowerCase() === team.teamId.trim().toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      setError('This Team ID already exists.');
      return;
    }

    const leader = workers.find(
      item => String(item.id) === String(team.leaderId)
    );

    if (!leader) {
      setError('Please select a valid team leader.');
      return;
    }

    if (team.workerIds.includes(String(team.leaderId)) === false) {
      team.workerIds = [...team.workerIds, String(team.leaderId)];
    }

    const updatedTeam = {
      ...team,
      teamId: team.teamId.trim(),
      teamName: team.teamName.trim(),
      leaderId: String(team.leaderId),
      id: editingId || Date.now()
    };

    if (editingId) {
      setTeams(previous =>
        previous.map(item => item.id === editingId ? updatedTeam : item)
      );
    } else {
      setTeams(previous => [...previous, updatedTeam]);
    }

    setOpen(false);
    setTeam(emptyTeam);
    setError('');
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      setTeams(previous => previous.filter(item => item.id !== id));
    }
  };

  const getWorkerName = (id) => {
    const found = workers.find(item => String(item.id) === String(id));
    return found ? found.name : 'Worker not found';
  };

  const filteredTeams = teams.filter(item =>
    `${item.teamId} ${item.teamName} ${getWorkerName(item.leaderId)}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = teams.filter(item => item.status === 'Active').length;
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

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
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
            sx={{ p: 2.5, border: '1px solid #E2E8F0', borderRadius: 2 }}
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
        sx={{ border: '1px solid #E2E8F0', borderRadius: 2, p: 2 }}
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
                    <TableCell>{getWorkerName(item.leaderId)}</TableCell>
                    <TableCell>{(item.workerIds || []).length}</TableCell>
                    <TableCell>
                      <Chip
                        label={item.status}
                        size="small"
                        color={item.status === 'Active' ? 'success' : 'default'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        onClick={() => handleEdit(item)}
                        title="Edit team"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDelete(item.id)}
                        title="Delete team"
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
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          {editingId ? 'Edit Team' : 'Add New Team'}
        </DialogTitle>

        <DialogContent>
          <TextField
            label="Team ID"
            fullWidth
            margin="normal"
            value={team.teamId}
            onChange={e => setTeam({ ...team, teamId: e.target.value })}
          />

          <TextField
            label="Team Name"
            fullWidth
            margin="normal"
            value={team.teamName}
            onChange={e => setTeam({ ...team, teamName: e.target.value })}
          />

          <TextField
            select
            label="Team Leader"
            fullWidth
            margin="normal"
            value={team.leaderId}
            onChange={e => setTeam({ ...team, leaderId: e.target.value })}
          >
            {workers
              .filter(item => item.status === 'Active')
              .map(item => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.name} ({item.employeeId})
                </MenuItem>
              ))}
          </TextField>

          <TextField
            select
            label="Assign Workers"
            fullWidth
            margin="normal"
            SelectProps={{ multiple: true }}
            value={team.workerIds}
            onChange={e => setTeam({ ...team, workerIds: e.target.value })}
          >
            {workers
              .filter(item => item.status === 'Active')
              .map(item => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.name} ({item.employeeId})
                </MenuItem>
              ))}
          </TextField>

          <TextField
            select
            label="Team Status"
            fullWidth
            margin="normal"
            value={team.status}
            onChange={e => setTeam({ ...team, status: e.target.value })}
          >
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </TextField>

          {error && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button color="inherit" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            sx={{ bgcolor: '#2563EB' }}
          >
            {editingId ? 'Update Team' : 'Save Team'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default Teams;
