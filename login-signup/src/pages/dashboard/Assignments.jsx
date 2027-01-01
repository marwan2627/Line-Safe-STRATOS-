
import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, MenuItem, Paper, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography, IconButton
} from '@mui/material';

const STORAGE_KEY = 'linesafe_assignments';

const readData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

export default function Assignments() {
  const [assignments, setAssignments] = useState(() => readData(STORAGE_KEY));
  const [lines] = useState(() => readData('linesafe_lines'));
  const [teams] = useState(() => readData('linesafe_teams'));
  const [workers] = useState(() => readData('linesafe_workers'));

  const [open, setOpen] = useState(false);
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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
  }, [assignments]);

  const activeLines = lines.filter(line => line.status === 'Active');
  const activeTeams = teams.filter(team => team.status === 'Active');

  const getLine = (id) => lines.find(line => String(line.id) === String(id) ||
    String(line.lineId) === String(id));

  const getTeam = (id) => teams.find(team => String(team.id) === String(id) ||
    String(team.teamId) === String(id));

  const getWorker = (id) => workers.find(worker => String(worker.id) === String(id));

  const getLineName = (id) => {
    const line = getLine(id);
    return line ? `${line.lineId || ''} - ${line.lineName || 'Transmission Line'}` : 'Unknown Line';
  };

  const getTeamName = (id) => {
    const team = getTeam(id);
    return team ? `${team.teamId || ''} - ${team.teamName || 'Team'}` : 'Unknown Team';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === 'teamId') {
      const team = getTeam(value);
      setForm(prev => ({
        ...prev,
        teamId: value,
        workerIds: team?.assignedWorkers || []
      }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const handleEdit = (assignment) => {
    setEditingId(assignment.id);
    setForm({
      assignmentId: assignment.assignmentId || '',
      lineId: assignment.lineId || '',
      teamId: assignment.teamId || '',
      workerIds: assignment.workerIds || [],
      inspectionDate: assignment.inspectionDate || '',
      priority: assignment.priority || 'Medium',
      status: assignment.status || 'Pending',
      remarks: assignment.remarks || ''
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.assignmentId.trim() || !form.lineId || !form.teamId ||
        !form.inspectionDate || form.workerIds.length === 0) {
      alert('Please fill all required fields and select at least one worker.');
      return;
    }

    const duplicate = assignments.some(item =>
      item.assignmentId.toLowerCase() === form.assignmentId.trim().toLowerCase() &&
      item.id !== editingId
    );

    if (duplicate) {
      alert('Assignment ID already exists.');
      return;
    }

    if (editingId) {
      setAssignments(prev => prev.map(item =>
        item.id === editingId
          ? { ...item, ...form, assignmentId: form.assignmentId.trim() }
          : item
      ));
    } else {
      setAssignments(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          ...form,
          assignmentId: form.assignmentId.trim()
        }
      ]);
    }

    setOpen(false);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      setAssignments(prev => prev.filter(item => item.id !== id));
    }
  };

  const filteredAssignments = assignments.filter(item => {
    const searchText = search.toLowerCase();
    return (
      item.assignmentId.toLowerCase().includes(searchText) ||
      getLineName(item.lineId).toLowerCase().includes(searchText) ||
      getTeamName(item.teamId).toLowerCase().includes(searchText) ||
      item.status.toLowerCase().includes(searchText)
    );
  });

  const statusColor = (status) => {
    if (status === 'Completed') return 'success';
    if (status === 'In Progress') return 'info';
    if (status === 'Cancelled') return 'error';
    return 'warning';
  };

  const statCard = (title, value) => (
    <Grid item xs={12} sm={6} md={3}>
      <Card sx={{ border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: 2 }}>
        <CardContent>
          <Typography color="text.secondary" fontSize={14}>{title}</Typography>
          <Typography variant="h4" fontWeight={700} mt={1}>{value}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, backgroundColor: '#F8FAFC', minHeight: '100%' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="#1E293B">
            Inspection Assignments
          </Typography>
          <Typography color="text.secondary" mt={0.5}>
            Create and manage transmission line inspection assignments.
          </Typography>
        </Box>
        <Button variant="contained" onClick={handleAdd}
          sx={{ backgroundColor: '#2563EB', textTransform: 'none', px: 3 }}>
          + Add Assignment
        </Button>
      </Box>

      <Grid container spacing={2} mb={3}>
        {statCard('Total Assignments', assignments.length)}
        {statCard('Pending', assignments.filter(a => a.status === 'Pending').length)}
        {statCard('In Progress', assignments.filter(a => a.status === 'In Progress').length)}
        {statCard('Completed', assignments.filter(a => a.status === 'Completed').length)}
      </Grid>

      <Paper sx={{ p: 2, border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: 2 }}>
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
                {['Assignment ID', 'Transmission Line', 'Team', 'Workers', 'Inspection Date', 'Priority', 'Status', 'Actions'].map(head => (
                  <TableCell key={head} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{head}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAssignments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, color: '#64748B' }}>
                    No inspection assignments found. Click Add Assignment to create one.
                  </TableCell>
                </TableRow>
              ) : filteredAssignments.map(item => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.assignmentId}</TableCell>
                  <TableCell>{getLineName(item.lineId)}</TableCell>
                  <TableCell>{getTeamName(item.teamId)}</TableCell>
                  <TableCell>{item.workerIds.length}</TableCell>
                  <TableCell>{item.inspectionDate}</TableCell>
                  <TableCell>
                    <Chip size="small" label={item.priority}
                      color={item.priority === 'High' ? 'error' : item.priority === 'Low' ? 'default' : 'warning'} />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={item.status} color={statusColor(item.status)} />
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Button size="small" onClick={() => handleEdit(item)}>Edit</Button>
                    <Button size="small" color="error" onClick={() => handleDelete(item.id)}>Delete</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingId ? 'Edit Inspection Assignment' : 'Add Inspection Assignment'}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField
              label="Assignment ID"
              name="assignmentId"
              value={form.assignmentId}
              onChange={handleChange}
              required
              fullWidth
              placeholder="Example: IA001"
            />

            <TextField select label="Transmission Line" name="lineId"
              value={form.lineId} onChange={handleChange} required fullWidth>
              {activeLines.map(line => (
                <MenuItem key={line.id || line.lineId} value={line.id || line.lineId}>
                  {line.lineId} - {line.lineName}
                </MenuItem>
              ))}
            </TextField>

            <TextField select label="Assign Team" name="teamId"
              value={form.teamId} onChange={handleChange} required fullWidth>
              {activeTeams.map(team => (
                <MenuItem key={team.id || team.teamId} value={team.id || team.teamId}>
                  {team.teamId} - {team.teamName}
                </MenuItem>
              ))}
            </TextField>

            <TextField select label="Assigned Workers" name="workerIds"
              value={form.workerIds} onChange={handleChange}
              SelectProps={{ multiple: true }} required fullWidth>
              {workers.filter(worker => worker.status === 'Active').map(worker => (
                <MenuItem key={worker.id} value={worker.id}>
                  {worker.name} ({worker.employeeId})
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

            <TextField select label="Priority" name="priority"
              value={form.priority} onChange={handleChange} fullWidth>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
            </TextField>

            <TextField select label="Assignment Status" name="status"
              value={form.status} onChange={handleChange} fullWidth>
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
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSave}
            sx={{ backgroundColor: '#2563EB', textTransform: 'none' }}>
            {editingId ? 'Update Assignment' : 'Save Assignment'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
