
import React, { useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Chip,
  TextField,
  MenuItem,
  Stack,
  Divider
} from '@mui/material';
import {
  ElectricalServices,
  Groups,
  Assignment,
  Description,
  Warning,
  Engineering,
  TrendingUp
} from '@mui/icons-material';

const getData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
};

export default function Monitoring() {
  const [period, setPeriod] = useState('All');

  const workers = getData('linesafe_workers');
  const teams = getData('linesafe_teams');
  const lines = getData('linesafe_lines');
  const assignments = getData('linesafe_assignments');
  const reports = getData('linesafe_inspection_reports');
  const emergencies = getData('linesafe_emergencies');
  const engineers = getData('linesafe_engineers');

  const isWithinPeriod = (date) => {
    if (period === 'All') return true;
    if (!date) return false;

    const recordDate = new Date(date);
    if (Number.isNaN(recordDate.getTime())) return false;

    const days = period === '7 Days' ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return recordDate >= cutoff;
  };

  const filteredAssignments = assignments.filter((item) =>
    isWithinPeriod(item.inspectionDate)
  );

  const filteredReports = reports.filter((item) =>
    isWithinPeriod(item.inspectionDate)
  );

  const filteredEmergencies = emergencies.filter((item) =>
    isWithinPeriod(item.dateTime)
  );

  const completedAssignments = assignments.filter(
    (item) => item.status === 'Completed'
  ).length;

  const pendingAssignments = assignments.filter(
    (item) => item.status === 'Pending'
  ).length;

  const activeLines = lines.filter(
    (item) => item.status === 'Active'
  ).length;

  const maintenanceLines = lines.filter(
    (item) => item.status === 'Under Maintenance'
  ).length;

  const criticalReports = reports.filter(
    (item) => ['High', 'Critical'].includes(item.riskLevel)
  ).length;

  const unresolvedEmergencies = emergencies.filter(
    (item) => item.status !== 'Resolved'
  ).length;

  const stats = [
    {
      title: 'Total Workers',
      value: workers.length,
      icon: <Groups />,
      color: '#2563EB'
    },
    {
      title: 'Active Teams',
      value: teams.filter((item) => item.status === 'Active').length,
      icon: <Engineering />,
      color: '#0891B2'
    },
    {
      title: 'Active Transmission Lines',
      value: activeLines,
      icon: <ElectricalServices />,
      color: '#16A34A'
    },
    {
      title: 'Pending Assignments',
      value: pendingAssignments,
      icon: <Assignment />,
      color: '#D97706'
    },
    {
      title: 'Completed Inspections',
      value: completedAssignments,
      icon: <TrendingUp />,
      color: '#16A34A'
    },
    {
      title: 'Inspection Reports',
      value: reports.length,
      icon: <Description />,
      color: '#7C3AED'
    },
    {
      title: 'High Risk Reports',
      value: criticalReports,
      icon: <Warning />,
      color: '#DC2626'
    },
    {
      title: 'Unresolved Emergencies',
      value: unresolvedEmergencies,
      icon: <Warning />,
      color: '#EA580C'
    }
  ];

  const reportCounts = useMemo(() => {
    return [
      {
        label: 'Pending Review',
        count: reports.filter((item) => item.status === 'Pending').length
      },
      {
        label: 'Reviewed',
        count: reports.filter((item) => item.status === 'Reviewed').length
      },
      {
        label: 'Approved',
        count: reports.filter((item) => item.status === 'Approved').length
      }
    ];
  }, [reports]);

  const recentActivities = [
    ...filteredAssignments.map((item) => ({
      title: 'Inspection Assignment',
      detail: `Assignment ${item.assignmentId || ''}`,
      date: item.inspectionDate,
      status: item.status || 'Pending'
    })),
    ...filteredReports.map((item) => ({
      title: 'Inspection Report',
      detail: `Report ${item.reportId || ''}`,
      date: item.inspectionDate,
      status: item.status || 'Pending'
    })),
    ...filteredEmergencies.map((item) => ({
      title: 'Emergency Activity',
      detail: item.emergencyType || 'Emergency reported',
      date: item.dateTime,
      status: item.status || 'Reported'
    }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <Box sx={{ p: { xs: 1, sm: 2 }, background: '#F8FAFC', minHeight: '100%' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700} color="#1E293B">
            Monitoring & Reports
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Monitor system activities and inspection performance
          </Typography>
        </Box>

        <TextField
          select
          size="small"
          label="Report Period"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          sx={{ minWidth: 150, background: 'white' }}
        >
          <MenuItem value="All">All Time</MenuItem>
          <MenuItem value="7 Days">Last 7 Days</MenuItem>
          <MenuItem value="30 Days">Last 30 Days</MenuItem>
        </TextField>
      </Stack>

      <Grid container spacing={2}>
        {stats.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.title}>
            <Paper
              elevation={0}
              sx={{
                p: 2.2,
                border: '1px solid #E2E8F0',
                borderRadius: 2,
                height: '100%'
              }}
            >
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">
                  {item.title}
                </Typography>
                <Box sx={{ color: item.color }}>{item.icon}</Box>
              </Stack>
              <Typography variant="h4" fontWeight={700} sx={{ mt: 1.5 }}>
                {item.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              border: '1px solid #E2E8F0',
              borderRadius: 2,
              height: '100%'
            }}
          >
            <Typography fontWeight={700} sx={{ mb: 2 }}>
              Inspection Performance
            </Typography>

            {[
              {
                label: 'Completed',
                count: completedAssignments,
                color: '#16A34A'
              },
              {
                label: 'Pending',
                count: pendingAssignments,
                color: '#D97706'
              },
              {
                label: 'In Progress',
                count: assignments.filter(
                  (item) => item.status === 'In Progress'
                ).length,
                color: '#2563EB'
              },
              {
                label: 'Cancelled',
                count: assignments.filter(
                  (item) => item.status === 'Cancelled'
                ).length,
                color: '#64748B'
              }
            ].map((item) => {
              const total = assignments.length || 1;
              const percentage = (item.count / total) * 100;

              return (
                <Box key={item.label} sx={{ mb: 2.5 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.8 }}>
                    <Typography variant="body2">{item.label}</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {item.count}
                    </Typography>
                  </Stack>
                  <Box sx={{ height: 9, background: '#E2E8F0', borderRadius: 5 }}>
                    <Box
                      sx={{
                        width: `${percentage}%`,
                        height: '100%',
                        background: item.color,
                        borderRadius: 5
                      }}
                    />
                  </Box>
                </Box>
              );
            })}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              border: '1px solid #E2E8F0',
              borderRadius: 2,
              height: '100%'
            }}
          >
            <Typography fontWeight={700} sx={{ mb: 2 }}>
              Inspection Report Summary
            </Typography>

            {reportCounts.map((item) => (
              <Stack
                key={item.label}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ py: 2, borderBottom: '1px solid #F1F5F9' }}
              >
                <Typography variant="body2">{item.label}</Typography>
                <Typography fontWeight={700}>{item.count}</Typography>
              </Stack>
            ))}

            <Divider sx={{ my: 2 }} />

            <Typography variant="body2" color="text.secondary">
              Engineers registered: <strong>{engineers.length}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Lines under maintenance: <strong>{maintenanceLines}</strong>
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper
        elevation={0}
        sx={{
          mt: 3,
          border: '1px solid #E2E8F0',
          borderRadius: 2,
          overflow: 'hidden'
        }}
      >
        <Box sx={{ p: 2.5 }}>
          <Typography fontWeight={700}>
            Recent System Activities
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Latest assignments, inspection reports and emergency records
          </Typography>
        </Box>

        <Divider />

        {recentActivities.length === 0 ? (
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No activities available for this period.
            </Typography>
          </Box>
        ) : (
          recentActivities.slice(0, 10).map((item, index) => (
            <React.Fragment key={`${item.title}-${index}`}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                sx={{ px: 2.5, py: 2 }}
              >
                <Box>
                  <Typography fontWeight={600} variant="body2">
                    {item.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.detail}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip label={item.status} size="small" variant="outlined" />
                  <Typography variant="caption" color="text.secondary">
                    {item.date
                      ? new Date(item.date).toLocaleDateString()
                      : 'Date unavailable'}
                  </Typography>
                </Stack>
              </Stack>
              {index < Math.min(recentActivities.length, 10) - 1 && <Divider />}
            </React.Fragment>
          ))
        )}
      </Paper>
    </Box>
  );
}
