
import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import {
  collection,
  doc,
  onSnapshot,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../../firebase';

export default function InspectionReports() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Listen for worker-submitted reports in real time
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'inspectionReports'),
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }));

        data.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0;
          const dateB = b.createdAt?.toMillis?.() || 0;
          return dateB - dateA;
        });

        setReports(data);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Error loading inspection reports:', err);
        setError('Unable to load inspection reports. Please check Firebase permissions.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Mark report as reviewed
  const handleMarkReviewed = async (report) => {
    if (report.status === 'Reviewed' || report.status === 'Approved') {
      return;
    }

    try {
      setUpdatingId(report.id);

      await updateDoc(doc(db, 'inspectionReports', report.id), {
        status: 'Reviewed',
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      if (selectedReport?.id === report.id) {
        setSelectedReport({
          ...report,
          status: 'Reviewed'
        });
      }
    } catch (err) {
      console.error('Error updating report:', err);
      alert('Could not update the report. Please check Firebase permissions.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Critical':
        return 'error';
      case 'High':
        return 'warning';
      case 'Medium':
        return 'info';
      default:
        return 'success';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Reviewed':
        return 'info';
      default:
        return 'warning';
    }
  };

  const getPhotoUrl = (photo) => {
    if (typeof photo === 'string') return photo;
    return photo?.url || photo?.downloadURL || photo?.image || '';
  };

  const getPhotos = (report) => {
    const photos = report.photoUrls || report.photos || [];
    return Array.isArray(photos)
      ? photos.map(getPhotoUrl).filter(Boolean)
      : [];
  };

  const getDate = (value) => {
    if (!value) return 'Not provided';

    if (typeof value === 'string') return value;

    if (value?.toDate) {
      return value.toDate().toLocaleDateString();
    }

    return 'Not provided';
  };

  const filteredReports = reports.filter((report) => {
    const term = search.toLowerCase();

    return (
      String(report.reportId || '').toLowerCase().includes(term) ||
      String(report.assignmentId || '').toLowerCase().includes(term) ||
      String(report.lineId || '').toLowerCase().includes(term) ||
      String(report.workerName || '').toLowerCase().includes(term) ||
      String(report.riskLevel || '').toLowerCase().includes(term) ||
      String(report.status || '').toLowerCase().includes(term)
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

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        backgroundColor: '#F8FAFC',
        minHeight: '100%'
      }}
    >
      <Box mb={3}>
        <Typography fontSize={24} fontWeight={700} color="#1E293B">
          Inspection Reports
        </Typography>

        <Typography color="#64748B" mt={0.5}>
          View inspection reports and photos submitted by workers.
        </Typography>
      </Box>

      <Grid container spacing={2} mb={3}>
        {statCard('Total Reports', reports.length)}
        {statCard(
          'Pending',
          reports.filter((r) => (r.status || 'Pending') === 'Pending').length
        )}
        {statCard(
          'Reviewed',
          reports.filter((r) => r.status === 'Reviewed').length
        )}
        {statCard(
          'Approved',
          reports.filter((r) => r.status === 'Approved').length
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
          placeholder="Search by report ID, worker, line, risk or status..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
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
              <TableRow sx={{ backgroundColor: '#EFF6FF' }}>
                {[
                  'Report ID',
                  'Worker',
                  'Assignment ID',
                  'Transmission Line',
                  'Inspection Date',
                  'Risk Level',
                  'Photos',
                  'Status',
                  'Actions'
                ].map((heading) => (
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
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    Loading inspection reports...
                  </TableCell>
                </TableRow>
              ) : filteredReports.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    align="center"
                    sx={{ py: 5, color: '#64748B' }}
                  >
                    No worker inspection reports found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredReports.map((report) => {
                  const status = report.status || 'Pending';
                  const photos = getPhotos(report);

                  return (
                    <TableRow key={report.id} hover>
                      <TableCell>
                        {report.reportId || report.id}
                      </TableCell>

                      <TableCell>
                        <Typography fontWeight={600}>
                          {report.workerName || 'Worker'}
                        </Typography>
                        <Typography fontSize={12} color="#64748B">
                          {report.workerEmail || ''}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        {report.assignmentId || '—'}
                      </TableCell>

                      <TableCell>
                        {report.lineId || '—'}
                      </TableCell>

                      <TableCell>
                        {getDate(report.inspectionDate)}
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={report.riskLevel || 'Not specified'}
                          color={getRiskColor(report.riskLevel)}
                        />
                      </TableCell>

                      <TableCell>
                        {photos.length} photo(s)
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={status}
                          color={getStatusColor(status)}
                        />
                      </TableCell>

                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Button
                          size="small"
                          onClick={() => setSelectedReport(report)}
                        >
                          View
                        </Button>

                        {status === 'Pending' && (
                          <Button
                            size="small"
                            color="success"
                            disabled={updatingId === report.id}
                            onClick={() => handleMarkReviewed(report)}
                          >
                            {updatingId === report.id
                              ? 'Updating...'
                              : 'Mark Reviewed'}
                          </Button>
                        )}

                        {status === 'Reviewed' && (
                          <Chip
                            size="small"
                            color="info"
                            label="Reviewed"
                          />
                        )}

                        {status === 'Approved' && (
                          <Chip
                            size="small"
                            color="success"
                            label="Approved"
                          />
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

      {/* Report details and inspection photos */}
      <Dialog
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        fullWidth
        maxWidth="md"
      >
        {selectedReport && (
          <>
            <DialogTitle>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography fontWeight={700} fontSize={20}>
                  Inspection Report Details
                </Typography>

                <IconButton onClick={() => setSelectedReport(null)}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>

            <DialogContent dividers>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography color="#64748B" fontSize={13}>
                    Report ID
                  </Typography>
                  <Typography fontWeight={600}>
                    {selectedReport.reportId || selectedReport.id}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography color="#64748B" fontSize={13}>
                    Worker
                  </Typography>
                  <Typography fontWeight={600}>
                    {selectedReport.workerName || 'Worker'}
                  </Typography>
                  <Typography color="#64748B" fontSize={13}>
                    {selectedReport.workerEmail || ''}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography color="#64748B" fontSize={13}>
                    Assignment ID
                  </Typography>
                  <Typography fontWeight={600}>
                    {selectedReport.assignmentId || '—'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography color="#64748B" fontSize={13}>
                    Transmission Line
                  </Typography>
                  <Typography fontWeight={600}>
                    {selectedReport.lineId || '—'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography color="#64748B" fontSize={13}>
                    Inspection Date
                  </Typography>
                  <Typography fontWeight={600}>
                    {getDate(selectedReport.inspectionDate)}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography color="#64748B" fontSize={13}>
                    Risk Level
                  </Typography>
                  <Chip
                    size="small"
                    label={selectedReport.riskLevel || 'Not specified'}
                    color={getRiskColor(selectedReport.riskLevel)}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography color="#64748B" fontSize={13}>
                    Inspection Findings
                  </Typography>
                  <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedReport.findings || 'No findings provided.'}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography color="#64748B" fontSize={13}>
                    Faults / Issues Identified
                  </Typography>
                  <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedReport.faults || 'No faults reported.'}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography color="#64748B" fontSize={13}>
                    Recommended Actions
                  </Typography>
                  <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedReport.recommendedActions ||
                      'No recommended actions provided.'}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography fontWeight={700} mb={1}>
                    Inspection Photos
                  </Typography>

                  {getPhotos(selectedReport).length === 0 ? (
                    <Typography color="#64748B">
                      No photos attached to this report.
                    </Typography>
                  ) : (
                    <Grid container spacing={2}>
                      {getPhotos(selectedReport).map((url, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                          <Box
                            component="a"
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ display: 'block' }}
                          >
                            <Box
                              component="img"
                              src={url}
                              alt={`Inspection photo ${index + 1}`}
                              sx={{
                                width: '100%',
                                height: 190,
                                objectFit: 'cover',
                                borderRadius: 2,
                                border: '1px solid #E2E8F0'
                              }}
                            />
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                </Grid>

                <Grid item xs={12}>
                  <Typography color="#64748B" fontSize={13}>
                    Current Status
                  </Typography>
                  <Chip
                    label={selectedReport.status || 'Pending'}
                    color={getStatusColor(selectedReport.status || 'Pending')}
                  />
                </Grid>
              </Grid>

              {(!selectedReport.status ||
                selectedReport.status === 'Pending') && (
                <Box mt={3} display="flex" justifyContent="flex-end">
                  <Button
                    variant="contained"
                    color="success"
                    disabled={updatingId === selectedReport.id}
                    onClick={() => handleMarkReviewed(selectedReport)}
                  >
                    {updatingId === selectedReport.id
                      ? 'Updating...'
                      : 'Mark as Reviewed'}
                  </Button>
                </Box>
              )}
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}
