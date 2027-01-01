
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

const emptyWorker = {
  name: '',
  employeeId: '',
  phone: '',
  email: '',
  team: '',
  status: 'Active'
};

const Workers = () => {
  const [workers, setWorkers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('linesafe_workers')) || [];
    } catch {
      return [];
    }
  });

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [worker, setWorker] = useState(emptyWorker);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('linesafe_workers', JSON.stringify(workers));
  }, [workers]);

  const handleOpenAdd = () => {
    setWorker(emptyWorker);
    setEditingId(null);
    setError('');
    setOpen(true);
  };

  const handleEdit = (item) => {
    setWorker({ ...item });
    setEditingId(item.id);
    setError('');
    setOpen(true);
  };

  const handleSave = () => {
    if (
      !worker.name.trim() ||
      !worker.employeeId.trim() ||
      !worker.phone.trim() ||
      !worker.email.trim() ||
      !worker.team.trim()
    ) {
      setError('Please fill all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(worker.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!/^[0-9]{10}$/.test(worker.phone)) {
      setError('Enter a valid 10-digit phone number.');
      return;
    }

    const duplicate = workers.some(
      item =>
        item.employeeId.toLowerCase() === worker.employeeId.trim().toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      setError('Employee ID already exists.');
      return;
    }

    if (editingId) {
      setWorkers(previous =>
        previous.map(item =>
          item.id === editingId
            ? { ...worker, id: editingId }
            : item
        )
      );
    } else {
      setWorkers(previous => [
        ...previous,
        { ...worker, id: Date.now() }
      ]);
    }

    setOpen(false);
    setWorker(emptyWorker);
    setError('');
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this worker?')) {
      setWorkers(previous => previous.filter(item => item.id !== id));
    }
  };

  const filteredWorkers = workers.filter(item =>
    `${item.name} ${item.employeeId} ${item.team} ${item.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = workers.filter(
    item => item.status === 'Active'
  ).length;

  const inactiveCount = workers.length - activeCount;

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
            Worker Management
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Manage and maintain field worker information.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAdd}
          sx={{
            bgcolor: '#2563EB',
            '&:hover': { bgcolor: '#1D4ED8' },
            textTransform: 'none'
          }}
        >
          Add Worker
        </Button>
      </Box>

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
          { label: 'Total Workers', value: workers.length },
          { label: 'Active Workers', value: activeCount },
          { label: 'Inactive Workers', value: inactiveCount }
        ].map((item) => (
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
          placeholder="Search by name, employee ID, phone or team..."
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
                <TableCell><b>Employee ID</b></TableCell>
                <TableCell><b>Worker Name</b></TableCell>
                <TableCell><b>Phone</b></TableCell>
                <TableCell><b>Email</b></TableCell>
                <TableCell><b>Team</b></TableCell>
                <TableCell><b>Status</b></TableCell>
                <TableCell align="center"><b>Actions</b></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredWorkers.length > 0 ? (
                filteredWorkers.map(item => (
                  <TableRow key={item.id} hover>
                    <TableCell>{item.employeeId}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.phone}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell>{item.team}</TableCell>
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
                        title="Edit worker"
                      >
                        <EditIcon />
                      </IconButton>

                      <IconButton
                        color="error"
                        onClick={() => handleDelete(item.id)}
                        title="Delete worker"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                    {search
                      ? 'No matching workers found.'
                      : 'No workers added yet. Click Add Worker to get started.'}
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
          {editingId ? 'Edit Worker' : 'Add New Worker'}
        </DialogTitle>

        <DialogContent>
          <TextField
            label="Worker Name"
            fullWidth
            margin="normal"
            value={worker.name}
            onChange={e => setWorker({ ...worker, name: e.target.value })}
          />

          <TextField
            label="Employee ID"
            fullWidth
            margin="normal"
            value={worker.employeeId}
            onChange={e => setWorker({ ...worker, employeeId: e.target.value })}
          />

          <TextField
            label="Phone Number"
            fullWidth
            margin="normal"
            value={worker.phone}
            onChange={e => setWorker({ ...worker, phone: e.target.value })}
          />

          <TextField
            label="Email Address"
            fullWidth
            margin="normal"
            value={worker.email}
            onChange={e => setWorker({ ...worker, email: e.target.value })}
          />

          <TextField
            label="Team"
            fullWidth
            margin="normal"
            value={worker.team}
            onChange={e => setWorker({ ...worker, team: e.target.value })}
          />

          <TextField
            select
            label="Status"
            fullWidth
            margin="normal"
            value={worker.status}
            onChange={e => setWorker({ ...worker, status: e.target.value })}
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
          <Button onClick={() => setOpen(false)} color="inherit">
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            sx={{ bgcolor: '#2563EB' }}
          >
            {editingId ? 'Update Worker' : 'Save Worker'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default Workers;
