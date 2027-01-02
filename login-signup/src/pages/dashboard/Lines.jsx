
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
  Alert
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import {
  collection,
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';

import { db } from '../../firebase';

const emptyLine = {
  lineId: '',
  lineName: '',
  voltage: '',
  startLocation: '',
  endLocation: '',
  teamId: '',
  status: 'Active'
};

const Lines = () => {
  const [lines, setLines] = useState([]);
  const [teams, setTeams] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [line, setLine] = useState({ ...emptyLine });
  const [editingId, setEditingId] = useState(null);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Listen to Firestore lines and teams.
  useEffect(() => {
    let linesLoaded = false;
    let teamsLoaded = false;

    const updateLoading = () => {
      if (linesLoaded && teamsLoaded) {
        setLoading(false);
      }
    };

    const unsubscribeLines = onSnapshot(
      collection(db, 'lines'),
      snapshot => {
        const list = snapshot.docs.map(item => ({
          ...item.data(),
          id: item.id
        }));

        setLines(list);
        linesLoaded = true;
        updateLoading();
      },
      err => {
        console.error('Line loading error:', err);
        setError(`Unable to load lines: ${err.message}`);
        setLoading(false);
      }
    );

    const unsubscribeTeams = onSnapshot(
      collection(db, 'teams'),
      snapshot => {
        const list = snapshot.docs.map(item => ({
          ...item.data(),
          id: item.id
        }));

        setTeams(list);
        teamsLoaded = true;
        updateLoading();
      },
      err => {
        console.error('Team loading error:', err);
        setError(`Unable to load teams: ${err.message}`);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeLines();
      unsubscribeTeams();
    };
  }, []);

  const handleAdd = () => {
    setLine({ ...emptyLine });
    setEditingId(null);
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleEdit = item => {
    setLine({
      ...emptyLine,
      ...item,
      teamId: item.teamId || ''
    });

    setEditingId(item.id);
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleSave = async () => {
    if (
      !line.lineId.trim() ||
      !line.lineName.trim() ||
      !line.voltage ||
      !line.startLocation.trim() ||
      !line.endLocation.trim() ||
      !line.teamId
    ) {
      setError('Please fill all fields.');
      return;
    }

    if (
      line.startLocation.trim().toLowerCase() ===
      line.endLocation.trim().toLowerCase()
    ) {
      setError('Start and end locations must be different.');
      return;
    }

    const duplicate = lines.some(
      item =>
        item.lineId?.toLowerCase() ===
          line.lineId.trim().toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      setError('This Line ID already exists.');
      return;
    }

    const selectedTeam = teams.find(
      item => item.id === line.teamId && item.status === 'Active'
    );

    if (!selectedTeam) {
      setError('Please select a valid active team.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const lineData = {
        lineId: line.lineId.trim(),
        lineName: line.lineName.trim(),
        voltage: line.voltage,
        startLocation: line.startLocation.trim(),
        endLocation: line.endLocation.trim(),
        teamId: line.teamId,
        status: line.status,
        updatedAt: serverTimestamp()
      };

      if (editingId) {
        await updateDoc(
          doc(db, 'lines', editingId),
          lineData
        );
      } else {
        await addDoc(collection(db, 'lines'), {
          ...lineData,
          createdAt: serverTimestamp()
        });
      }

      setOpen(false);
      setLine({ ...emptyLine });
      setEditingId(null);

      setSuccess(
        editingId
          ? 'Transmission line updated successfully.'
          : 'Transmission line added successfully.'
      );

    } catch (err) {
      console.error('Line save error:', err);
      setError(`Unable to save line: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async id => {
    if (
      !window.confirm(
        'Are you sure you want to delete this transmission line?'
      )
    ) {
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await deleteDoc(doc(db, 'lines', id));
      setSuccess('Transmission line deleted successfully.');
    } catch (err) {
      console.error('Line deletion error:', err);
      setError(`Unable to delete line: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const getTeamName = id => {
    const found = teams.find(item => item.id === id);
    return found ? found.teamName : 'Team not found';
  };

  const filteredLines = lines.filter(item =>
    `${item.lineId || ''} ${item.lineName || ''} ${
      item.voltage || ''
    } ${item.startLocation || ''} ${item.endLocation || ''} ${
      getTeamName(item.teamId)
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = lines.filter(
    item => item.status === 'Active'
  ).length;

  const inactiveCount = lines.filter(
    item => item.status === 'Inactive'
  ).length;

  const maintenanceCount = lines.filter(
    item => item.status === 'Under Maintenance'
  ).length;

  const statusColor = status => {
    if (status === 'Active') return 'success';
    if (status === 'Under Maintenance') return 'warning';
    return 'default';
  };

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
            Transmission Line Management
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Manage transmission lines, locations and operational status.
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
          Add Transmission Line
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
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)'
          },
          gap: 2,
          mb: 3
        }}
      >
        {[
          { label: 'Total Lines', value: lines.length },
          { label: 'Active Lines', value: activeCount },
          { label: 'Inactive Lines', value: inactiveCount },
          { label: 'Under Maintenance', value: maintenanceCount }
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
          placeholder="Search by line ID, name, voltage or location..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ mb: 2, maxWidth: 480 }}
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
                  <TableCell><b>Line ID</b></TableCell>
                  <TableCell><b>Line Name</b></TableCell>
                  <TableCell><b>Voltage</b></TableCell>
                  <TableCell><b>Start Location</b></TableCell>
                  <TableCell><b>End Location</b></TableCell>
                  <TableCell><b>Assigned Team</b></TableCell>
                  <TableCell><b>Status</b></TableCell>
                  <TableCell align="center"><b>Actions</b></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredLines.length > 0 ? (
                  filteredLines.map(item => (
                    <TableRow key={item.id} hover>
                      <TableCell>{item.lineId}</TableCell>
                      <TableCell>{item.lineName}</TableCell>
                      <TableCell>{item.voltage}</TableCell>
                      <TableCell>{item.startLocation}</TableCell>
                      <TableCell>{item.endLocation}</TableCell>
                      <TableCell>{getTeamName(item.teamId)}</TableCell>

                      <TableCell>
                        <Chip
                          label={item.status || 'Active'}
                          size="small"
                          color={statusColor(item.status)}
                          variant="outlined"
                        />
                      </TableCell>

                      <TableCell align="center">
                        <IconButton
                          color="primary"
                          onClick={() => handleEdit(item)}
                          title="Edit line"
                          disabled={saving}
                        >
                          <EditIcon />
                        </IconButton>

                        <IconButton
                          color="error"
                          onClick={() => handleDelete(item.id)}
                          title="Delete line"
                          disabled={saving}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                      {search
                        ? 'No matching transmission lines found.'
                        : 'No transmission lines added yet. Click Add Transmission Line to get started.'}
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
          {editingId ? 'Edit Transmission Line' : 'Add Transmission Line'}
        </DialogTitle>

        <DialogContent>
          <TextField
            label="Line ID"
            fullWidth
            margin="normal"
            value={line.lineId}
            onChange={e =>
              setLine({ ...line, lineId: e.target.value })
            }
          />

          <TextField
            label="Line Name"
            fullWidth
            margin="normal"
            value={line.lineName}
            onChange={e =>
              setLine({ ...line, lineName: e.target.value })
            }
          />

          <TextField
            select
            label="Voltage Level"
            fullWidth
            margin="normal"
            value={line.voltage}
            onChange={e =>
              setLine({ ...line, voltage: e.target.value })
            }
          >
            <MenuItem value="11 kV">11 kV</MenuItem>
            <MenuItem value="33 kV">33 kV</MenuItem>
            <MenuItem value="66 kV">66 kV</MenuItem>
            <MenuItem value="132 kV">132 kV</MenuItem>
            <MenuItem value="220 kV">220 kV</MenuItem>
            <MenuItem value="400 kV">400 kV</MenuItem>
            <MenuItem value="765 kV">765 kV</MenuItem>
          </TextField>

          <TextField
            label="Start Location"
            fullWidth
            margin="normal"
            value={line.startLocation}
            onChange={e =>
              setLine({ ...line, startLocation: e.target.value })
            }
          />

          <TextField
            label="End Location"
            fullWidth
            margin="normal"
            value={line.endLocation}
            onChange={e =>
              setLine({ ...line, endLocation: e.target.value })
            }
          />

          <TextField
            select
            label="Assigned Team"
            fullWidth
            margin="normal"
            value={line.teamId}
            onChange={e =>
              setLine({ ...line, teamId: e.target.value })
            }
          >
            {teams
              .filter(item => item.status === 'Active')
              .map(item => (
                <MenuItem key={item.id} value={item.id}>
                  {item.teamName} ({item.teamId})
                </MenuItem>
              ))}
          </TextField>

          <TextField
            select
            label="Line Status"
            fullWidth
            margin="normal"
            value={line.status}
            onChange={e =>
              setLine({ ...line, status: e.target.value })
            }
          >
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
            <MenuItem value="Under Maintenance">Under Maintenance</MenuItem>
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
                ? 'Update Line'
                : 'Save Line'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default Lines;
