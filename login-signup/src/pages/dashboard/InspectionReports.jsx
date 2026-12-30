
import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, MenuItem, Paper, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField
} from '@mui/material';

const STORAGE_KEY = 'linesafe_inspection_reports';

const readData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

export default function InspectionReports() {
  const [reports, setReports] = useState(() => readData(STORAGE_KEY));
  const [assignments] = useState(() => readData('linesafe_assignments'));
  const [lines] = useState(() => readData('linesafe_lines'));

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  const emptyForm = {
    reportId: '',
    assignmentId: '',
    lineId: '',
    inspectionDate: '',
    findings: '',
    faults: '',
    riskLevel: 'Low',
    recommendedActions: '',
    status: 'Pending'
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }, [reports]);

  const getAssignment = (id) =>
    assignments.find(a => String(a.id) === String(id));

  const getLine = (id) =>
    lines.find(line =>
      String(line.id) === String(id) ||
      String(line.lineId) === String(id)
    );

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === 'assignmentId') {
      const assignment = getAssignment(value);
      setForm(prev => ({
        ...prev,
        assignmentId: value,
        lineId: assignment?.lineId || '',
        inspectionDate: assignment?.inspectionDate || prev.inspectionDate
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

  const handleEdit = (report) => {
    setEditingId(report.id);
    setForm({
      reportId: report.reportId || '',
      assignmentId: report.assignmentId || '',
      lineId: report.lineId || '',
      inspectionDate: report.inspectionDate || '',
      findings: report.findings || '',
      faults: report.faults || '',
      riskLevel: report.riskLevel || 'Low',
      recommendedActions: report.recommendedActions || '',
      status: report.status || 'Pending'
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (
      !form.reportId.trim() ||
      !form.assignmentId ||
      !form.inspectionDate ||
      !form.findings.trim() ||
      !form.riskLevel ||
      !form.status
    ) {
      alert('Please fill in all required fields.');
      return;
    }

    const duplicate = reports.some(report =>
      report.reportId.toLowerCase() === form.reportId.trim().toLowerCase() &&
      report.id !== editingId
    );

    if (duplicate) {
      alert('Report ID already exists. Please use another ID.');
      return;
    }

    if (editingId) {
      setReports(prev => prev.map(report =>
        report.id === editingId
          ? { ...report, ...form, reportId: form.reportId.trim() }
          : report
      ));
    } else {
      setReports(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          ...form,
          reportId: form.reportId.trim()
        }
      ]);
    }

    setOpen(false);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      setReports(prev => prev.filter(report => report.id !== id));
    }
  };

  const getLineName = (id) => {
    const line = getLine(id);
    return line ? `${line.lineId || ''} - ${line.lineName || 'Transmission Line'}` : 'Unknown Line';
  };

  const filteredReports = reports.filter(report => {
    const term = search.toLowerCase();

    return (
      report.reportId.toLowerCase().includes(term) ||
      getLineName(report.lineId).toLowerCase().includes(term) ||
      report.riskLevel.toLowerCase().includes(term) ||
      report.status.toLowerCase().includes(term)
    );
  });

  const riskColor = (risk) => {
    if (risk === 'Critical') return 'error';
    if (risk === 'High') return 'warning';
    if (risk === 'Medium') return 'info';
    return 'success';
  };

  const statusColor = (status) => {
    if (status === 'Approved') return 'success';
    if (status === 'Reviewed') return 'info';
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
          <Box>
            <Box color="#64748B" fontSize={14}>{title}</Box>
            <Box fontSize={28} fontWeight={700} color="#1E293B" mt={1}>
              {value}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, backgroundColor: '#F8FAFC', minHeight: '100%' }}>
      <Box display="flex" justifyContent="space-between"
        alignItems="center" flexWrap="wrap" gap={2} mb={3}>
        <Box>
          <Box fontSize={24} fontWeight={700} color="#1E293B">
            Inspection Report Management
          </Box>
          <Box color="#64748B" mt={0.5}>
            Record inspection findings, faults and recommended actions.
          </Box>
        </Box>

        <Button variant="contained" onClick={handleAdd}
          sx={{ backgroundColor: '#2563EB', textTransform: 'none', px: 3 }}>
          + Add Inspection Report
        </Button>
      </Box>

      <Grid container spacing={2} mb={3}>
        {statCard('Total Reports', reports.length)}
        {statCard('Pending', reports.filter(r => r.status === 'Pending').length)}
        {statCard('Reviewed', reports.filter(r => r.status === 'Reviewed').length)}
        {statCard('Approved', reports.filter(r => r.status === 'Approved').length)}
      </Grid>

      <Paper sx={{
        p: 2,
        border: '1px solid #E2E8F0',
        boxShadow: 'none',
        borderRadius: 2
      }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Search by report ID, line, risk or status..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ mb: 2, maxWidth: 450 }}
        />

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#EFF6FF' }}>
                {[
                  'Report ID', 'Assignment ID', 'Transmission Line',
                  'Inspection Date', 'Risk Level', 'Status', 'Actions'
                ].map(heading => (
                  <TableCell key={heading} sx={{
                    fontWeight: 700,
                    whiteSpace: 'nowrap'
                  }}>
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredReports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center"
                    sx={{ py: 5, color: '#64748B' }}>
                    No inspection reports found. Click Add Inspection Report to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredReports.map(report => (
                  <TableRow key={report.id} hover>
                    <TableCell>{report.reportId}</TableCell>
                    <TableCell>
                      {getAssignment(report.assignmentId)?.assignmentId || 'Unknown'}
                    </TableCell>
                    <TableCell>{getLineName(report.lineId)}</TableCell>
                    <TableCell>{report.inspectionDate}</TableCell>
                    <TableCell>
                      <Chip size="small" label={report.riskLevel}
                        color={riskColor(report.riskLevel)} />
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={report.status}
                        color={statusColor(report.status)} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Button size="small" onClick={() => handleEdit(report)}>
                        Edit
                      </Button>
                      <Button size="small" color="error"
                        onClick={() => handleDelete(report.id)}>
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)}
        fullWidth maxWidth="sm">
        <DialogTitle fontWeight={700}>
          {editingId ? 'Edit Inspection Report' : 'Add Inspection Report'}
        </DialogTitle>

        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField
              label="Report ID"
              name="reportId"
              value={form.reportId}
              onChange={handleChange}
              placeholder="Example: IR001"
              required
              fullWidth
            />

            <TextField
              select
              label="Inspection Assignment"
              name="assignmentId"
              value={form.assignmentId}
              onChange={handleChange}
              required
              fullWidth
            >
              {assignments.map(assignment => (
                <MenuItem key={assignment.id} value={assignment.id}>
                  {assignment.assignmentId}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Transmission Line"
              value={form.lineId ? getLineName(form.lineId) : ''}
              fullWidth
              disabled
            />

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
              label="Inspection Findings"
              name="findings"
              value={form.findings}
              onChange={handleChange}
              multiline
              rows={3}
              placeholder="Describe the inspection findings..."
              required
              fullWidth
            />

            <TextField
              label="Faults / Issues Identified"
              name="faults"
              value={form.faults}
              onChange={handleChange}
              multiline
              rows={2}
              placeholder="Describe any faults or issues..."
              fullWidth
            />

            <TextField
              select
              label="Risk Level"
              name="riskLevel"
              value={form.riskLevel}
              onChange={handleChange}
              fullWidth
            >
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Critical">Critical</MenuItem>
            </TextField>

            <TextField
              label="Recommended Actions"
              name="recommendedActions"
              value={form.recommendedActions}
              onChange={handleChange}
              multiline
              rows={3}
              placeholder="Enter recommended corrective actions..."
              fullWidth
            />

            <TextField
              select
              label="Report Status"
              name="status"
              value={form.status}
              onChange={handleChange}
              fullWidth
            >
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Reviewed">Reviewed</MenuItem>
              <MenuItem value="Approved">Approved</MenuItem>
            </TextField>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSave}
            sx={{ backgroundColor: '#2563EB', textTransform: 'none' }}>
            {editingId ? 'Update Report' : 'Save Report'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
