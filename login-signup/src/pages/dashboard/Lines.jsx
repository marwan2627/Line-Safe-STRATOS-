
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
  const [lines, setLines] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('linesafe_lines')) || [];
    } catch {
      return [];
    }
  });

  const [teams, setTeams] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('linesafe_teams')) || [];
    } catch {
      return [];
    }
  });

  const [line, setLine] = useState(emptyLine);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('linesafe_lines', JSON.stringify(lines));
  }, [lines]);

  const refreshTeams = () => {
    try {
      setTeams(JSON.parse(localStorage.getItem('linesafe_teams')) || []);
    } catch {
      setTeams([]);
    }
  };

  const handleAdd = () => {
    refreshTeams();
    setLine(emptyLine);
    setEditingId(null);
    setError('');
    setOpen(true);
  };

  const handleEdit = (item) => {
    refreshTeams();
    setLine({ ...item });
    setEditingId(item.id);
    setError('');
    setOpen(true);
  };

  const handleSave = () => {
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

    if (line.startLocation.trim().toLowerCase() ===
        line.endLocation.trim().toLowerCase()) {
      setError('Start and end locations must be different.');
      return;
    }

    const duplicate = lines.some(
      item =>
        item.lineId.toLowerCase() === line.lineId.trim().toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      setError('This Line ID already exists.');
      return;
    }

    const updatedLine = {
      ...line,
      lineId: line.lineId.trim(),
      lineName: line.lineName.trim(),
      startLocation: line.startLocation.trim(),
      endLocation: line.endLocation.trim(),
      id: editingId || Date.now()
    };

    if (editingId) {
      setLines(previous =>
        previous.map(item =>
          item.id === editingId ? updatedLine : item
        )
      );
    } else {
      setLines(previous => [...previous, updatedLine]);
    }

    setOpen(false);
    setLine(emptyLine);
    setError('');
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transmission line?')) {
      setLines(previous => previous.filter(item => item.id !== id));
    }
  };

  const getTeamName = (id) => {
    const found = teams.find(item => String(item.id) === String(id));
    return found ? found.teamName : 'Team not found';
  };

  const filteredLines = lines.filter(item =>
    `${item.lineId} ${item.lineName} ${item.voltage} ${item.startLocation} ${item.endLocation} ${getTeamName(item.teamId)}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = lines.filter(item => item.status === 'Active').length;
  const inactiveCount = lines.filter(item => item.status === 'Inactive').length;
  const maintenanceCount = lines.filter(
    item => item.status === 'Under Maintenance'
  ).length;

  const statusColor = (status) => {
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
                        label={item.status}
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
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDelete(item.id)}
                        title="Delete line"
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
      </Paper>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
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
            onChange={e => setLine({ ...line, lineId: e.target.value })}
          />

          <TextField
            label="Line Name"
            fullWidth
            margin="normal"
            value={line.lineName}
            onChange={e => setLine({ ...line, lineName: e.target.value })}
          />

          <TextField
            select
            label="Voltage Level"
            fullWidth
            margin="normal"
            value={line.voltage}
            onChange={e => setLine({ ...line, voltage: e.target.value })}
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
            onChange={e => setLine({ ...line, startLocation: e.target.value })}
          />

          <TextField
            label="End Location"
            fullWidth
            margin="normal"
            value={line.endLocation}
            onChange={e => setLine({ ...line, endLocation: e.target.value })}
          />

          <TextField
            select
            label="Assigned Team"
            fullWidth
            margin="normal"
            value={line.teamId}
            onChange={e => setLine({ ...line, teamId: e.target.value })}
          >
            {teams
              .filter(item => item.status === 'Active')
              .map(item => (
                <MenuItem key={item.id} value={String(item.id)}>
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
            onChange={e => setLine({ ...line, status: e.target.value })}
          >
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
            <MenuItem value="Under Maintenance">Under Maintenance</MenuItem>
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
            {editingId ? 'Update Line' : 'Save Line'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default Lines;
