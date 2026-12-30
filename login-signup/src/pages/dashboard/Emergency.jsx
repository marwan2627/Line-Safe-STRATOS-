
import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, MenuItem, Paper, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField
} from '@mui/material';

const STORAGE_KEY = 'linesafe_emergencies';

const readData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

export default function Emergency() {
  const [emergencies, setEmergencies] = useState(() => readData(STORAGE_KEY));
  const [lines] = useState(() => readData('linesafe_lines'));
  const [engineers] = useState(() => readData('linesafe_engineers'));
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    emergencyId: '',
    emergencyType: 'Electrical Fault',
    lineId: '',
    location: '',
    reportedBy: '',
    dateTime: '',
    severity: 'Medium',
    description: '',
    status: 'Reported'
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(emergencies));
  }, [emergencies]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      emergencyId: item.emergencyId || '',
      emergencyType: item.emergencyType || 'Electrical Fault',
      lineId: item.lineId || '',
      location: item.location || '',
      reportedBy: item.reportedBy || '',
      dateTime: item.dateTime || '',
      severity: item.severity || 'Medium',
      description: item.description || '',
      status: item.status || 'Reported'
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (
      !form.emergencyId.trim() ||
      !form.emergencyType ||
      !form.lineId ||
      !form.location.trim() ||
      !form.reportedBy ||
      !form.dateTime ||
      !form.severity ||
      !form.description.trim()
    ) {
      alert('Please fill in all required fields.');
      return;
    }

    const duplicate = emergencies.some(item =>
      item.emergencyId.toLowerCase() === form.emergencyId.trim().toLowerCase() &&
      item.id !== editingId
    );

    if (duplicate) {
      alert('Emergency ID already exists.');
      return;
    }

    const updated = {
      ...form,
      emergencyId: form.emergencyId.trim(),
      location: form.location.trim(),
      description: form.description.trim()
    };

    if (editingId) {
      setEmergencies(prev => prev.map(item =>
        item.id === editingId ? { ...item, ...updated } : item
      ));
    } else {
      setEmergencies(prev => [
        ...prev,
        { id: Date.now().toString(), ...updated }
      ]);
    }

    setOpen(false);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this emergency record?')) {
      setEmergencies(prev => prev.filter(item => item.id !== id));
    }
  };

  const getLineName = (id) => {
    const line = lines.find(item =>
      String(item.id) === String(id) || String(item.lineId) === String(id)
    );
    return line ? `${line.lineId} - ${line.lineName}` : 'Unknown Line';
  };

  const filtered = emergencies.filter(item => {
    const term = search.toLowerCase();
    return (
      item.emergencyId.toLowerCase().includes(term) ||
      item.emergencyType.toLowerCase().includes(term) ||
      item.location.toLowerCase().includes(term) ||
      item.severity.toLowerCase().includes(term) ||
      item.status.toLowerCase().includes(term)
    );
  });

  const statCard = (title, value) => (
    <Grid item xs={12} sm={6} md={3}>
      <Card sx={{ border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: 2 }}>
        <CardContent>
          <Box color="#64748B" fontSize={14}>{title}</Box>
          <Box fontSize={28} fontWeight={700} color="#1E293B" mt={1}>{value}</Box>
        </CardContent>
      </Card>
    </Grid>
  );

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

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: '#F8FAFC', minHeight: '100%' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center"
        flexWrap="wrap" gap={2} mb={3}>
        <Box>
          <Box fontSize={24} fontWeight={700} color="#1E293B">
            Emergency Management
          </Box>
          <Box color="#64748B" mt={0.5}>
            Record emergencies and monitor response progress.
          </Box>
        </Box>
        <Button variant="contained" onClick={handleAdd}
          sx={{ bgcolor: '#2563EB', textTransform: 'none' }}>
          + Report Emergency
        </Button>
      </Box>

      <Grid container spacing={2} mb={3}>
        {statCard('Total Emergencies', emergencies.length)}
        {statCard('Critical', emergencies.filter(e => e.severity === 'Critical').length)}
        {statCard('Team Dispatched', emergencies.filter(e => e.status === 'Team Dispatched').length)}
        {statCard('Resolved', emergencies.filter(e => e.status === 'Resolved').length)}
      </Grid>

      <Paper sx={{ p: 2, border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: 2 }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Search emergency ID, type, location or status..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ mb: 2, maxWidth: 450 }}
        />

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#EFF6FF' }}>
                {['Emergency ID', 'Type', 'Transmission Line', 'Location', 'Reported By', 'Date & Time', 'Severity', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5, color: '#64748B' }}>
                    No emergency records found.
                  </TableCell>
                </TableRow>
              ) : filtered.map(item => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.emergencyId}</TableCell>
                  <TableCell>{item.emergencyType}</TableCell>
                  <TableCell>{getLineName(item.lineId)}</TableCell>
                  <TableCell>{item.location}</TableCell>
                  <TableCell>{item.reportedBy}</TableCell>
                  <TableCell>{item.dateTime.replace('T', ' ')}</TableCell>
                  <TableCell>
                    <Chip size="small" label={item.severity} color={severityColor(item.severity)} />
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
        <DialogTitle fontWeight={700}>
          {editingId ? 'Edit Emergency' : 'Report Emergency'}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Emergency ID" name="emergencyId" value={form.emergencyId}
              onChange={handleChange} placeholder="Example: EM001" required fullWidth />

            <TextField select label="Emergency Type" name="emergencyType"
              value={form.emergencyType} onChange={handleChange} fullWidth>
              <MenuItem value="Electrical Fault">Electrical Fault</MenuItem>
              <MenuItem value="Line Damage">Line Damage</MenuItem>
              <MenuItem value="Equipment Failure">Equipment Failure</MenuItem>
              <MenuItem value="Fire">Fire</MenuItem>
              <MenuItem value="Weather Damage">Weather Damage</MenuItem>
              <MenuItem value="Worker Accident">Worker Accident</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>

            <TextField select label="Transmission Line" name="lineId"
              value={form.lineId} onChange={handleChange} required fullWidth>
              {lines.map(line => (
                <MenuItem key={line.id} value={line.id || line.lineId}>
                  {line.lineId} - {line.lineName}
                </MenuItem>
              ))}
            </TextField>

            <TextField label="Emergency Location" name="location"
              value={form.location} onChange={handleChange}
              placeholder="Enter location" required fullWidth />

            <TextField select label="Reported By" name="reportedBy"
              value={form.reportedBy} onChange={handleChange} required fullWidth>
              {engineers.filter(e => e.status === 'Active').map(engineer => (
                <MenuItem key={engineer.id} value={engineer.name}>
                  {engineer.name} - {engineer.engineerId}
                </MenuItem>
              ))}
              <MenuItem value="Admin">Admin</MenuItem>
              <MenuItem value="Worker">Worker</MenuItem>
            </TextField>

            <TextField label="Emergency Date & Time" name="dateTime"
              type="datetime-local" value={form.dateTime} onChange={handleChange}
              InputLabelProps={{ shrink: true }} required fullWidth />

            <TextField select label="Severity" name="severity"
              value={form.severity} onChange={handleChange} fullWidth>
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Critical">Critical</MenuItem>
            </TextField>

            <TextField label="Emergency Description" name="description"
              value={form.description} onChange={handleChange}
              multiline rows={3} required fullWidth />

            <TextField select label="Response Status" name="status"
              value={form.status} onChange={handleChange} fullWidth>
              <MenuItem value="Reported">Reported</MenuItem>
              <MenuItem value="Team Dispatched">Team Dispatched</MenuItem>
              <MenuItem value="Resolved">Resolved</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSave}
            sx={{ bgcolor: '#2563EB', textTransform: 'none' }}>
            {editingId ? 'Update Emergency' : 'Save Emergency'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
