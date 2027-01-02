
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
  Chip,
  InputAdornment,
  CircularProgress,
  Alert,
  MenuItem
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';

import { db } from '../../firebase';

const emptyWorker = {
  name: '',
  employeeId: '',
  phone: '',
  email: '',
  team: '',
  status: 'Active'
};

const Workers = () => {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [worker, setWorker] = useState({ ...emptyWorker });
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Listen continuously for Firestore worker changes.
  useEffect(() => {
    setLoading(true);
    setError('');

    const unsubscribe = onSnapshot(
      collection(db, 'workers'),

      (snapshot) => {
        const workerList = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }));

        setWorkers(workerList);
        setLoading(false);
      },

      (err) => {
        console.error('Unable to load workers:', err);

        setError(
          `Unable to load workers: ${err.message || 'Unknown Firebase error'}`
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleEdit = (item) => {
    setWorker({
      ...emptyWorker,
      ...item,
      team: item.team || '',
      phone: item.phone || '',
      employeeId: item.employeeId || '',
      status: item.status || 'Active'
    });

    setEditingId(item.id);
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleSave = async () => {
    if (
      !worker.name.trim() ||
      !worker.employeeId.trim() ||
      !worker.phone.trim() ||
      !worker.email.trim()
    ) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(worker.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!/^[0-9]{10}$/.test(worker.phone.trim())) {
      setError('Enter a valid 10-digit phone number.');
      return;
    }

    const duplicate = workers.some(
      item =>
        item.employeeId?.toLowerCase() ===
          worker.employeeId.trim().toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      setError('Employee ID already exists.');
      return;
    }

    if (!editingId) {
      setError('Select an existing worker account to edit.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await updateDoc(doc(db, 'workers', editingId), {
        name: worker.name.trim(),
        email: worker.email.trim(),
        employeeId: worker.employeeId.trim(),
        phone: worker.phone.trim(),
        team: worker.team.trim(),
        status: worker.status,
        updatedAt: serverTimestamp()
      });

      // The Firestore listener updates the table automatically.
      setOpen(false);
      setWorker({ ...emptyWorker });
      setEditingId(null);
      setSuccess('Worker information updated successfully.');

    } catch (err) {
      console.error('Unable to update worker:', err);

      setError(
        `Unable to save worker information: ${err.message || 'Unknown error'}`
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredWorkers = workers.filter(item =>
    `${item.name || ''} ${item.employeeId || ''} ${item.team || ''} ${item.phone || ''} ${item.email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = workers.filter(
    item => item.status !== 'Inactive'
  ).length;

  const inactiveCount = workers.length - activeCount;

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, width: '100%' }}>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight="700" color="#1E293B">
          Worker Management
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Manage registered field worker accounts.
        </Typography>
      </Box>

      {error && !open && (
        <Alert severity="error" sx={{ mb: 2 }}>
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
          { label: 'Total Workers', value: workers.length },
          { label: 'Active Workers', value: activeCount },
          { label: 'Inactive Workers', value: inactiveCount }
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

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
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
                      <TableCell>{item.employeeId || '—'}</TableCell>
                      <TableCell>{item.name || '—'}</TableCell>
                      <TableCell>{item.phone || '—'}</TableCell>
                      <TableCell>{item.email || '—'}</TableCell>
                      <TableCell>{item.team || '—'}</TableCell>

                      <TableCell>
                        <Chip
                          label={item.status || 'Active'}
                          size="small"
                          color={
                            item.status === 'Inactive'
                              ? 'default'
                              : 'success'
                          }
                          variant="outlined"
                        />
                      </TableCell>

                      <TableCell align="center">
                        <Button
                          size="small"
                          onClick={() => handleEdit(item)}
                          startIcon={<EditIcon />}
                        >
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                      {search
                        ? 'No matching workers found.'
                        : 'No registered worker accounts found.'}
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
        <DialogTitle>Edit Worker</DialogTitle>

        <DialogContent>
          <TextField
            label="Worker Name"
            fullWidth
            margin="normal"
            value={worker.name}
            onChange={e =>
              setWorker({ ...worker, name: e.target.value })
            }
          />

          <TextField
            label="Employee ID"
            fullWidth
            margin="normal"
            value={worker.employeeId}
            onChange={e =>
              setWorker({ ...worker, employeeId: e.target.value })
            }
          />

          <TextField
            label="Phone Number"
            fullWidth
            margin="normal"
            value={worker.phone}
            onChange={e =>
              setWorker({ ...worker, phone: e.target.value })
            }
          />

          <TextField
            label="Email Address"
            fullWidth
            margin="normal"
            value={worker.email}
            onChange={e =>
              setWorker({ ...worker, email: e.target.value })
            }
          />

          <TextField
            label="Team"
            fullWidth
            margin="normal"
            value={worker.team}
            onChange={e =>
              setWorker({ ...worker, team: e.target.value })
            }
          />

          <TextField
            select
            label="Status"
            fullWidth
            margin="normal"
            value={worker.status || 'Active'}
            onChange={e =>
              setWorker({ ...worker, status: e.target.value })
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
            onClick={() => setOpen(false)}
            color="inherit"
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
            {saving ? 'Saving...' : 'Update Worker'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Workers;
