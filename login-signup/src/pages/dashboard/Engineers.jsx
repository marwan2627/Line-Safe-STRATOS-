
import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, MenuItem, Paper, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField
} from '@mui/material';

const STORAGE_KEY = 'linesafe_engineers';

const readData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

export default function Engineers() {
  const [engineers, setEngineers] = useState(() => readData(STORAGE_KEY));
  const [teams] = useState(() => readData('linesafe_teams'));
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    engineerId: '',
    name: '',
    phone: '',
    email: '',
    specialization: '',
    teamId: '',
    experience: '',
    status: 'Active'
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(engineers));
  }, [engineers]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const handleEdit = (engineer) => {
    setEditingId(engineer.id);
    setForm({
      engineerId: engineer.engineerId || '',
      name: engineer.name || '',
      phone: engineer.phone || '',
      email: engineer.email || '',
      specialization: engineer.specialization || '',
      teamId: engineer.teamId || '',
      experience: engineer.experience || '',
      status: engineer.status || 'Active'
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (
      !form.engineerId.trim() ||
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.specialization.trim() ||
      !form.teamId ||
      form.experience === ''
    ) {
      alert('Please fill in all required fields.');
      return;
    }

    if (!/^\d{10}$/.test(form.phone.trim())) {
      alert('Enter a valid 10-digit phone number.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      alert('Enter a valid email address.');
      return;
    }

    if (Number(form.experience) < 0 || Number(form.experience) > 60) {
      alert('Enter a valid experience between 0 and 60 years.');
      return;
    }

    const duplicate = engineers.some(engineer =>
      engineer.engineerId.toLowerCase() === form.engineerId.trim().toLowerCase() &&
      engineer.id !== editingId
    );

    if (duplicate) {
      alert('Engineer ID already exists.');
      return;
    }

    const updated = {
      ...form,
      engineerId: form.engineerId.trim(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim()
    };

    if (editingId) {
      setEngineers(prev => prev.map(engineer =>
        engineer.id === editingId ? { ...engineer, ...updated } : engineer
      ));
    } else {
      setEngineers(prev => [
        ...prev,
        { id: Date.now().toString(), ...updated }
      ]);
    }

    setOpen(false);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this engineer?')) {
      setEngineers(prev => prev.filter(engineer => engineer.id !== id));
    }
  };

  const getTeamName = (id) => {
    const team = teams.find(t =>
      String(t.id) === String(id) || String(t.teamId) === String(id)
    );
    return team ? team.teamName : 'Not assigned';
  };

  const filtered = engineers.filter(engineer => {
    const term = search.toLowerCase();
    return (
      engineer.engineerId.toLowerCase().includes(term) ||
      engineer.name.toLowerCase().includes(term) ||
      engineer.email.toLowerCase().includes(term) ||
      engineer.specialization.toLowerCase().includes(term) ||
      getTeamName(engineer.teamId).toLowerCase().includes(term)
    );
  });

  const statCard = (title, value) => (
    <Grid item xs={12} sm={6} md={4}>
      <Card sx={{ boxShadow: 'none', border: '1px solid #E2E8F0', borderRadius: 2 }}>
        <CardContent>
          <Box color="#64748B" fontSize={14}>{title}</Box>
          <Box fontSize={28} fontWeight={700} color="#1E293B" mt={1}>{value}</Box>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: '#F8FAFC', minHeight: '100%' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center"
        flexWrap="wrap" gap={2} mb={3}>
        <Box>
          <Box fontSize={24} fontWeight={700} color="#1E293B">
            Engineer Management
          </Box>
          <Box color="#64748B" mt={0.5}>
            Manage engineer information and team assignments.
          </Box>
        </Box>
        <Button variant="contained" onClick={handleAdd}
          sx={{ bgcolor: '#2563EB', textTransform: 'none' }}>
          + Add Engineer
        </Button>
      </Box>

      <Grid container spacing={2} mb={3}>
        {statCard('Total Engineers', engineers.length)}
        {statCard('Active Engineers', engineers.filter(e => e.status === 'Active').length)}
        {statCard('Inactive Engineers', engineers.filter(e => e.status === 'Inactive').length)}
      </Grid>

      <Paper sx={{ p: 2, boxShadow: 'none', border: '1px solid #E2E8F0', borderRadius: 2 }}>
        <TextField
          size="small"
          placeholder="Search engineer..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ mb: 2, width: { xs: '100%', sm: 400 } }}
        />

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#EFF6FF' }}>
                {['Engineer ID', 'Name', 'Phone', 'Email', 'Specialization', 'Team', 'Experience', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5, color: '#64748B' }}>
                    No engineers found. Click Add Engineer to begin.
                  </TableCell>
                </TableRow>
              ) : filtered.map(engineer => (
                <TableRow key={engineer.id} hover>
                  <TableCell>{engineer.engineerId}</TableCell>
                  <TableCell>{engineer.name}</TableCell>
                  <TableCell>{engineer.phone}</TableCell>
                  <TableCell>{engineer.email}</TableCell>
                  <TableCell>{engineer.specialization}</TableCell>
                  <TableCell>{getTeamName(engineer.teamId)}</TableCell>
                  <TableCell>{engineer.experience} years</TableCell>
                  <TableCell>
                    <Chip size="small" label={engineer.status}
                      color={engineer.status === 'Active' ? 'success' : 'default'} />
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Button size="small" onClick={() => handleEdit(engineer)}>Edit</Button>
                    <Button size="small" color="error" onClick={() => handleDelete(engineer.id)}>Delete</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={700}>
          {editingId ? 'Edit Engineer' : 'Add Engineer'}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Engineer ID" name="engineerId" value={form.engineerId}
              onChange={handleChange} required fullWidth />
            <TextField label="Engineer Name" name="name" value={form.name}
              onChange={handleChange} required fullWidth />
            <TextField label="Phone Number" name="phone" value={form.phone}
              onChange={handleChange} inputProps={{ maxLength: 10 }} required fullWidth />
            <TextField label="Email Address" name="email" type="email" value={form.email}
              onChange={handleChange} required fullWidth />
            <TextField label="Specialization" name="specialization" value={form.specialization}
              onChange={handleChange} placeholder="Example: Electrical Engineering"
              required fullWidth />
            <TextField select label="Assigned Team" name="teamId" value={form.teamId}
              onChange={handleChange} required fullWidth>
              {teams.filter(t => t.status === 'Active').map(team => (
                <MenuItem key={team.id} value={team.id}>
                  {team.teamId} - {team.teamName}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Experience (Years)" name="experience" type="number"
              value={form.experience} onChange={handleChange}
              inputProps={{ min: 0, max: 60 }} required fullWidth />
            <TextField select label="Engineer Status" name="status" value={form.status}
              onChange={handleChange} fullWidth>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSave}
            sx={{ bgcolor: '#2563EB', textTransform: 'none' }}>
            {editingId ? 'Update Engineer' : 'Save Engineer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
