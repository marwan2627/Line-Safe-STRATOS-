
import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  FormControl,
  InputLabel,
  Select,
  OutlinedInput,
  Checkbox,
  ListItemText,
  Typography
} from '@mui/material';

import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';

import { db } from '../../firebase';

export default function Emergency() {
  const [emergencies, setEmergencies] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedEmergency, setSelectedEmergency] = useState(null);
  const [dispatchOpen, setDispatchOpen] = useState(false);
  const [selectedWorkers, setSelectedWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Live emergency alerts
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'emergencyAlerts'),
      (snapshot) => {
        const data = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }));

        data.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0;
          const dateB = b.createdAt?.toMillis?.() || 0;
          return dateB - dateA;
        });

        setEmergencies(data);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Emergency loading error:', err);
        setError('Unable to load emergency alerts. Check Firestore permissions.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Live worker list
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'workers'),
      (snapshot) => {
        setWorkers(
          snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
          }))
        );
      },
      (err) => {
        console.error('Worker loading error:', err);
      }
    );

    return () => unsubscribe();
  }, []);

  const activeWorkers = workers.filter(
    worker => worker.status === 'Active'
  );

  const getWorkerName = (id) => {
    const worker = workers.find(item => item.id === id);
    return worker?.name || 'Unknown Worker';
  };

  const getDate = (value) => {
    if (!value) return 'Not available';

    if (typeof value === 'string') {
      return value.replace('T', ' ');
    }

    if (value?.toDate) {
      return value.toDate().toLocaleString();
    }

    return 'Not available';
  };

  const getStatus = (item) => item.status || 'Reported';

  const severityColor = (value) => {
    if (value === 'Critical') return 'error';
    if (value === 'High') return 'warning';
    if (value === 'Medium') return 'info';
    return 'success';
  };

  const statusColor = (value) => {
    if (value === 'Resolved') return 'success';
    if (value === 'Team Dispatched') return 'info';
    return 'warning';
  };

  const filtered = emergencies.filter(item => {
    const term = search.toLowerCase();

    return (
      String(item.emergencyId || item.id).toLowerCase().includes(term) ||
      String(item.workerName || item.reportedBy || '').toLowerCase().includes(term) ||
      String(item.location || '').toLowerCase().includes(term) ||
      String(item.emergencyType || item.type || '').toLowerCase().includes(term) ||
      String(item.status || '').toLowerCase().includes(term)
    );
  });

  const statCard = (title, value) => (
    <Grid item xs={12} sm={6} md={3}>
      <Card
        sx={{
          border: '1px solid #E2E8F0',
          boxShadow: 'none',
          borderRadius: 2
        }}
      >
        <CardContent>
          <Typography color="#64748B" fontSize={14}>
            {title}
          </Typography>
          <Typography
            fontSize={28}
            fontWeight={700}
            color="#1E293B"
            mt={1}
          >
            {value}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );

  const openDispatch = (emergency) => {
    setSelectedEmergency(emergency);
    setSelectedWorkers([]);
    setDispatchOpen(true);
  };

  // Dispatch selected workers and create in-app notifications
  const handleDispatch = async () => {
    if (!selectedEmergency || selectedWorkers.length === 0) {
      alert('Please select at least one worker.');
      return;
    }

    try {
      setSaving(true);

      const batch = writeBatch(db);

      const emergencyRef = doc(
        db,
        'emergencyAlerts',
        selectedEmergency.id
      );

      const selectedNames = selectedWorkers.map(getWorkerName);

      batch.update(emergencyRef, {
        status: 'Team Dispatched',
        dispatchedWorkerIds: selectedWorkers,
        dispatchedWorkerNames: selectedNames,
        dispatchedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      selectedWorkers.forEach(workerId => {
        const worker = workers.find(item => item.id === workerId);

        const notificationRef = doc(collection(db, 'notifications'));

        batch.set(notificationRef, {
          recipientId: workerId,
          recipientRole: 'worker',
          title: 'Emergency Assistance Required',
          message:
            `You have been assigned to assist at ${selectedEmergency.location || 'the emergency site'}. ` +
            `Emergency: ${selectedEmergency.emergencyType || selectedEmergency.type || 'SOS'}. ` +
            `Details: ${selectedEmergency.description || 'Please contact the site team.'}`,
          type: 'emergency_dispatch',
          emergencyId: selectedEmergency.id,
          location: selectedEmergency.location || '',
          workerName: worker?.name || '',
          read: false,
          createdAt: serverTimestamp()
        });
      });

      await batch.commit();

      setDispatchOpen(false);
      setSelectedWorkers([]);
      setSelectedEmergency(null);

      alert('Workers dispatched. In-app notifications have been sent.');
    } catch (err) {
      console.error('Dispatch error:', err);
      alert('Unable to dispatch workers. Please check Firestore permissions.');
    } finally {
      setSaving(false);
    }
  };

  // Resolve an emergency
  const handleResolve = async (emergency) => {
    if (!window.confirm('Mark this emergency as resolved?')) return;

    try {
      const batch = writeBatch(db);

      batch.update(
        doc(db, 'emergencyAlerts', emergency.id),
        {
          status: 'Resolved',
          resolvedAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }
      );

      await batch.commit();

      setSelectedEmergency(null);
    } catch (err) {
      console.error('Resolve error:', err);
      alert('Unable to update emergency status. Check Firestore permissions.');
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        bgcolor: '#F8FAFC',
        minHeight: '100%'
      }}
    >
      <Box mb={3}>
        <Typography fontSize={24} fontWeight={700} color="#1E293B">
          Emergency Management
        </Typography>

        <Typography color="#64748B" mt={0.5}>
          Monitor worker SOS alerts and coordinate emergency assistance.
        </Typography>
      </Box>

      <Grid container spacing={2} mb={3}>
        {statCard('Total Emergencies', emergencies.length)}
        {statCard(
          'Active Emergencies',
          emergencies.filter(e => getStatus(e) === 'Reported' || getStatus(e) === 'Active').length
        )}
        {statCard(
          'Team Dispatched',
          emergencies.filter(e => getStatus(e) === 'Team Dispatched').length
        )}
        {statCard(
          'Resolved',
          emergencies.filter(e => getStatus(e) === 'Resolved').length
        )}
      </Grid>

      <Paper
        sx={{
          p: 2,
          border: '1px solid #E2E8F0',
          boxShadow: 'none',
          borderRadius: 2
        }}
      >
        <TextField
          size="small"
          fullWidth
          placeholder="Search emergency ID, worker, location or status..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ mb: 2, maxWidth: 450 }}
        />

        {error && (
          <Typography color="error" mb={2}>
            {error}
          </Typography>
        )}

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#EFF6FF' }}>
                {[
                  'Emergency ID',
                  'Worker',
                  'Emergency Type',
                  'Location',
                  'Date & Time',
                  'Severity',
                  'Status',
                  'Actions'
                ].map(heading => (
                  <TableCell
                    key={heading}
                    sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    Loading emergency alerts...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    align="center"
                    sx={{ py: 5, color: '#64748B' }}
                  >
                    No worker SOS alerts found.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(item => {
                  const status = getStatus(item);

                  return (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        {item.emergencyId || item.id}
                      </TableCell>

                      <TableCell>
                        {item.workerName || item.reportedBy || 'Worker'}
                      </TableCell>

                      <TableCell>
                        {item.emergencyType || item.type || 'SOS Emergency'}
                      </TableCell>

                      <TableCell>
                        {item.location || 'Location not provided'}
                      </TableCell>

                      <TableCell>
                        {getDate(item.dateTime || item.createdAt)}
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={item.severity || 'High'}
                          color={severityColor(item.severity || 'High')}
                        />
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={status}
                          color={statusColor(status)}
                        />
                      </TableCell>

                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Button
                          size="small"
                          onClick={() => setSelectedEmergency(item)}
                        >
                          View
                        </Button>

                        {status !== 'Team Dispatched' &&
                          status !== 'Resolved' && (
                            <Button
                              size="small"
                              color="error"
                              onClick={() => openDispatch(item)}
                            >
                              Dispatch
                            </Button>
                          )}

                        {status !== 'Resolved' && (
                          <Button
                            size="small"
                            color="success"
                            onClick={() => handleResolve(item)}
                          >
                            Resolve
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Emergency details */}
      <Dialog
        open={Boolean(selectedEmergency) && !dispatchOpen}
        onClose={() => setSelectedEmergency(null)}
        fullWidth
        maxWidth="sm"
      >
        {selectedEmergency && (
          <>
            <DialogTitle>Emergency Details</DialogTitle>

            <DialogContent dividers>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box>
                  <Typography color="#64748B" fontSize={13}>
                    Emergency ID
                  </Typography>
                  <Typography fontWeight={600}>
                    {selectedEmergency.emergencyId || selectedEmergency.id}
                  </Typography>
                </Box>

                <Box>
                  <Typography color="#64748B" fontSize={13}>
                    Reported By
                  </Typography>
                  <Typography fontWeight={600}>
                    {selectedEmergency.workerName ||
                      selectedEmergency.reportedBy ||
                      'Worker'}
                  </Typography>
                </Box>

                <Box>
                  <Typography color="#64748B" fontSize={13}>
                    Worker ID
                  </Typography>
                  <Typography>
                    {selectedEmergency.workerId || 'Not available'}
                  </Typography>
                </Box>

                <Box>
                  <Typography color="#64748B" fontSize={13}>
                    Location
                  </Typography>
                  <Typography>
                    {selectedEmergency.location || 'Not provided'}
                  </Typography>
                </Box>

                <Box>
                  <Typography color="#64748B" fontSize={13}>
                    Description
                  </Typography>
                  <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedEmergency.description || 'No details provided.'}
                  </Typography>
                </Box>

                <Box>
                  <Typography color="#64748B" fontSize={13}>
                    Assigned Workers
                  </Typography>
                  <Typography>
                    {selectedEmergency.dispatchedWorkerNames?.join(', ') ||
                      'No workers dispatched yet.'}
                  </Typography>
                </Box>

                <Box>
                  <Typography color="#64748B" fontSize={13}>
                    Status
                  </Typography>
                  <Chip
                    label={getStatus(selectedEmergency)}
                    color={statusColor(getStatus(selectedEmergency))}
                  />
                </Box>

                {getStatus(selectedEmergency) !== 'Resolved' && (
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => handleResolve(selectedEmergency)}
                  >
                    Mark Emergency as Resolved
                  </Button>
                )}
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog>

      {/* Dispatch workers */}
      <Dialog
        open={dispatchOpen}
        onClose={() => !saving && setDispatchOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Dispatch Workers to Emergency Site</DialogTitle>

        <DialogContent>
          <Typography color="#64748B" mb={2}>
            Select the active workers who should receive the emergency
            notification.
          </Typography>

          {selectedEmergency && (
            <Paper sx={{ p: 2, mb: 2, bgcolor: '#FFF7ED' }}>
              <Typography fontWeight={700}>
                {selectedEmergency.emergencyType ||
                  selectedEmergency.type ||
                  'SOS Emergency'}
              </Typography>
              <Typography fontSize={14}>
                Location: {selectedEmergency.location || 'Not provided'}
              </Typography>
              <Typography fontSize={14}>
                Worker: {selectedEmergency.workerName ||
                  selectedEmergency.reportedBy || 'Worker'}
              </Typography>
            </Paper>
          )}

          <FormControl fullWidth>
            <InputLabel>Select Workers</InputLabel>

            <Select
              multiple
              value={selectedWorkers}
              onChange={e => setSelectedWorkers(e.target.value)}
              input={<OutlinedInput label="Select Workers" />}
              renderValue={selected =>
                selected.map(getWorkerName).join(', ')
              }
            >
              {activeWorkers.map(worker => (
                <MenuItem key={worker.id} value={worker.id}>
                  <Checkbox checked={selectedWorkers.includes(worker.id)} />
                  <ListItemText
                    primary={worker.name || 'Worker'}
                    secondary={worker.employeeId || worker.email || ''}
                  />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {activeWorkers.length === 0 && (
            <Typography color="error" mt={2}>
              No active workers are currently available.
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            color="inherit"
            onClick={() => setDispatchOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            onClick={handleDispatch}
            disabled={saving || selectedWorkers.length === 0}
          >
            {saving ? 'Sending...' : 'Dispatch Workers'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
