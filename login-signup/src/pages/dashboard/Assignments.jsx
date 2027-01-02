
import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, MenuItem, Paper, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography, Checkbox, ListItemText
} from '@mui/material';

import {
  collection, onSnapshot, addDoc, updateDoc,
  deleteDoc, doc, serverTimestamp
} from 'firebase/firestore';

import { db } from '../../firebase';

const toArray = value => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map(item => item.trim()).filter(Boolean);
  }
  return [];
};

const selectMenuProps = {
  anchorOrigin: {
    vertical: 'bottom',
    horizontal: 'left'
  },
  transformOrigin: {
    vertical: 'top',
    horizontal: 'left'
  },
  PaperProps: {
    sx: {
      maxHeight: 240,
      mt: 0.5
    }
  }
};

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [lines, setLines] = useState([]);
  const [teams, setTeams] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  const emptyForm = {
    assignmentId: '',
    lineId: '',
    teamId: '',
    workerIds: [],
    inspectionDate: '',
    priority: 'Medium',
    status: 'Pending',
    remarks: ''
  };

  const [form, setForm] = useState(emptyForm);

  // FIRESTORE REAL-TIME CONNECTION
  useEffect(() => {
    const loaded = new Set();

    const sources = [
      ['assignments', setAssignments],
      ['lines', setLines],
      ['teams', setTeams],
      ['workers', setWorkers]
    ];

    const unsubscribers = sources.map(([name, setter]) =>
      onSnapshot(
        collection(db, name),
        snapshot => {
          setter(snapshot.docs.map(item => ({
            ...item.data(),
            id: item.id
          })));

          loaded.add(name);
          if (loaded.size === 4) setLoading(false);
        },
        error => {
          console.error(`Error loading ${name}:`, error);
          setLoading(false);
          alert(`Unable to load ${name}. Check Firebase permissions.`);
        }
      )
    );

    return () => unsubscribers.forEach(unsubscribe => unsubscribe());
  }, []);

  const activeLines = lines.filter(line => line.status === 'Active');
  const activeTeams = teams.filter(team => team.status === 'Active');

  const getLine = id =>
    lines.find(line => String(line.id) === String(id));

  const getTeam = id =>
    teams.find(team => String(team.id) === String(id));

  const getLineName = id => {
    const line = getLine(id);
    return line
      ? `${line.lineId || ''} - ${line.lineName || 'Transmission Line'}`
      : 'Unknown Line';
  };

  const getTeamName = id => {
    const team = getTeam(id);
    return team
      ? `${team.teamId || ''} - ${team.teamName || 'Team'}`
      : 'Unknown Team';
  };

  // WORKERS BELONGING TO THE SELECTED TEAM
  const selectedTeam = getTeam(form.teamId);
  const teamWorkerIds = toArray(selectedTeam?.workerIds);

  const teamWorkers = workers.filter(worker =>
    teamWorkerIds.some(id => String(id) === String(worker.id))
  );

  // FORM INPUT HANDLING
  const handleChange = event => {
    const { name, value } = event.target;

    if (name === 'teamId') {
      const team = getTeam(value);
      const ids = toArray(team?.workerIds);

      const availableIds = ids.filter(id =>
        workers.some(worker => String(worker.id) === String(id))
      );

      setForm(prev => ({
        ...prev,
        teamId: value,
        workerIds: availableIds
      }));
      return;
    }

    if (name === 'workerIds') {
      setForm(prev => ({
        ...prev,
        workerIds: toArray(value)
      }));
      return;
    }

    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm, workerIds: [] });
    setOpen(true);
  };

  const handleEdit = assignment => {
    setEditingId(assignment.id);

    setForm({
      assignmentId: assignment.assignmentId || '',
      lineId: assignment.lineId || '',
      teamId: assignment.teamId || '',
      workerIds: toArray(assignment.workerIds),
      inspectionDate: assignment.inspectionDate || '',
      priority: assignment.priority || 'Medium',
      status: assignment.status || 'Pending',
      remarks: assignment.remarks || ''
    });

    setOpen(true);
  };

  const handleClose = () => {
    if (saving) return;
    setOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm, workerIds: [] });
  };

  // SAVE TO FIRESTORE
  const handleSave = async () => {
    const selectedWorkerIds = toArray(form.workerIds);

    if (
      !form.assignmentId.trim() ||
      !form.lineId ||
      !form.teamId ||
      !form.inspectionDate ||
      selectedWorkerIds.length === 0
    ) {
      alert('Please fill all required fields and select at least one worker.');
      return;
    }

    const team = getTeam(form.teamId);

    if (!team) {
      alert('Selected team could not be found.');
      return;
    }

    const validTeamWorkerIds = toArray(team.workerIds);

    const invalidWorker = selectedWorkerIds.some(id =>
      !validTeamWorkerIds.some(teamId => String(teamId) === String(id)) ||
      !workers.some(worker => String(worker.id) === String(id))
    );

    if (invalidWorker) {
      alert('A selected worker does not belong to this team. Please select again.');
      return;
    }

    const duplicate = assignments.some(item =>
      (item.assignmentId || '').toLowerCase() ===
        form.assignmentId.trim().toLowerCase() &&
      item.id !== editingId
    );

    if (duplicate) {
      alert('Assignment ID already exists.');
      return;
    }

    const assignmentData = {
      assignmentId: form.assignmentId.trim(),
      lineId: form.lineId,
      teamId: form.teamId,
      workerIds: selectedWorkerIds,
      inspectionDate: form.inspectionDate,
      priority: form.priority,
      status: form.status,
      remarks: form.remarks,
      updatedAt: serverTimestamp()
    };

    setSaving(true);

    try {
      if (editingId) {
        await updateDoc(
          doc(db, 'assignments', editingId),
          assignmentData
        );
      } else {
        await addDoc(collection(db, 'assignments'), {
          ...assignmentData,
          createdAt: serverTimestamp()
        });
      }

      setOpen(false);
      setEditingId(null);
      setForm({ ...emptyForm, workerIds: [] });

      alert(
        editingId
          ? 'Assignment updated successfully!'
          : 'Assignment created successfully!'
      );
    } catch (error) {
      console.error('Assignment save error:', error);
      alert(`Unable to save assignment: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  // DELETE FROM FIRESTORE
  const handleDelete = async id => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'assignments', id));
      alert('Assignment deleted successfully!');
    } catch (error) {
      console.error('Assignment delete error:', error);
      alert(`Unable to delete assignment: ${error.message}`);
    }
  };

  const filteredAssignments = assignments.filter(item => {
    const searchText = search.toLowerCase();

    return (
      (item.assignmentId || '').toLowerCase().includes(searchText) ||
      getLineName(item.lineId).toLowerCase().includes(searchText) ||
      getTeamName(item.teamId).toLowerCase().includes(searchText) ||
      (item.status || '').toLowerCase().includes(searchText)
    );
  });

  const statusColor = status => {
    if (status === 'Completed') return 'success';
    if (status === 'In Progress') return 'info';
    if (status === 'Cancelled') return 'error';
    return 'warning';
  };

  const statCard = (title, value) => (
    <Grid item xs={12} sm={6} md={3}>
      <Card sx={{
        border: '1px solid #E2E8F0',
        boxShadow: 'none',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography color="text.secondary" fontSize={14}>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={700} mt={1}>
            {value}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Box sx={{
      p: { xs: 2, md: 3 },
      backgroundColor: '#F8FAFC',
      minHeight: '100%'
    }}>

      <Box display="flex" justifyContent="space-between"
        alignItems="center" flexWrap="wrap" gap={2} mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="#1E293B">
            Inspection Assignments
          </Typography>
          <Typography color="text.secondary" mt={0.5}>
            Create and manage transmission line inspection assignments.
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={handleAdd}
          sx={{
            backgroundColor: '#2563EB',
            textTransform: 'none',
            px: 3
          }}
        >
          + Add Assignment
        </Button>
      </Box>

      <Grid container spacing={2} mb={3}>
        {statCard('Total Assignments', assignments.length)}
        {statCard('Pending', assignments.filter(a => a.status === 'Pending').length)}
        {statCard('In Progress', assignments.filter(a => a.status === 'In Progress').length)}
        {statCard('Completed', assignments.filter(a => a.status === 'Completed').length)}
      </Grid>

      <Paper sx={{
        p: 2,
        border: '1px solid #E2E8F0',
        boxShadow: 'none',
        borderRadius: 2
      }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search by assignment ID, line, team or status..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ mb: 2, maxWidth: 450 }}
        />

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#EFF6FF' }}>
                {[
                  'Assignment ID', 'Transmission Line', 'Team',
                  'Workers', 'Inspection Date', 'Priority',
                  'Status', 'Actions'
                ].map(head => (
                  <TableCell key={head}
                    sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {head}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    Loading assignments...
                  </TableCell>
                </TableRow>
              ) : filteredAssignments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center"
                    sx={{ py: 5, color: '#64748B' }}>
                    No inspection assignments found. Click Add Assignment to create one.
                  </TableCell>
                </TableRow>
              ) : filteredAssignments.map(item => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.assignmentId}</TableCell>
                  <TableCell>{getLineName(item.lineId)}</TableCell>
                  <TableCell>{getTeamName(item.teamId)}</TableCell>
                  <TableCell>{toArray(item.workerIds).length}</TableCell>
                  <TableCell>{item.inspectionDate}</TableCell>
                  <TableCell>
                    <Chip size="small" label={item.priority}
                      color={
                        item.priority === 'High'
                          ? 'error'
                          : item.priority === 'Low'
                            ? 'default'
                            : 'warning'
                      } />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={item.status}
                      color={statusColor(item.status)} />
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Button size="small" onClick={() => handleEdit(item)}>
                      Edit
                    </Button>
                    <Button size="small" color="error"
                      onClick={() => handleDelete(item.id)}>
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
        scroll="paper"
        PaperProps={{
          sx: {
            maxHeight: '90vh',
            borderRadius: 2
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          {editingId ? 'Edit Inspection Assignment' : 'Add Inspection Assignment'}
        </DialogTitle>

        <DialogContent dividers sx={{ overflowY: 'auto' }}>
          <Box display="flex" flexDirection="column" gap={2.5} py={1}>

            <TextField
              label="Assignment ID"
              name="assignmentId"
              value={form.assignmentId}
              onChange={handleChange}
              required
              fullWidth
              placeholder="Example: IA001"
            />

            <TextField
              select
              label="Transmission Line"
              name="lineId"
              value={form.lineId}
              onChange={handleChange}
              required
              fullWidth
              SelectProps={{ MenuProps: selectMenuProps }}
            >
              {activeLines.map(line => (
                <MenuItem key={line.id} value={line.id}>
                  {line.lineId} - {line.lineName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Assign Team"
              name="teamId"
              value={form.teamId}
              onChange={handleChange}
              required
              fullWidth
              SelectProps={{ MenuProps: selectMenuProps }}
            >
              {activeTeams.map(team => (
                <MenuItem key={team.id} value={team.id}>
                  {team.teamId} - {team.teamName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Assigned Workers"
              name="workerIds"
              value={toArray(form.workerIds)}
              onChange={handleChange}
              SelectProps={{
                multiple: true,
                MenuProps: selectMenuProps,
                renderValue: selected =>
                  selected.map(id =>
                    workers.find(worker => worker.id === id)?.name || id
                  ).join(', ')
              }}
              required
              fullWidth
              disabled={!form.teamId}
              helperText={
                !form.teamId
                  ? 'Select a team first.'
                  : teamWorkers.length === 0
                    ? 'No workers found for this team.'
                    : 'Select one or more workers from this team.'
              }
            >
              {teamWorkers.map(worker => (
                <MenuItem key={worker.id} value={worker.id}>
                  <Checkbox checked={toArray(form.workerIds).includes(worker.id)} />
                  <ListItemText
                    primary={worker.name || 'Unnamed Worker'}
                    secondary={worker.employeeId || ''}
                  />
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Inspection Date"
              name="inspectionDate"
              type="date"
              value={form.inspectionDate}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              required
              fullWidth
            />

            <TextField
              select
              label="Priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              fullWidth
              SelectProps={{ MenuProps: selectMenuProps }}
            >
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
            </TextField>

            <TextField
              select
              label="Assignment Status"
              name="status"
              value={form.status}
              onChange={handleChange}
              fullWidth
              SelectProps={{ MenuProps: selectMenuProps }}
            >
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </TextField>

            <TextField
              label="Remarks"
              name="remarks"
              value={form.remarks}
              onChange={handleChange}
              multiline
              rows={3}
              fullWidth
              placeholder="Enter additional inspection instructions..."
            />

          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} color="inherit" disabled={saving}>
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{
              backgroundColor: '#2563EB',
              textTransform: 'none',
              minWidth: 150
            }}
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Assignment'
                : 'Save Assignment'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
