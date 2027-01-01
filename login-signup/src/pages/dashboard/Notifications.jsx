
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  TextField,
  MenuItem,
  Stack,
  IconButton,
  Divider
} from '@mui/material';
import {
  NotificationsActive,
  MarkEmailRead,
  MarkEmailUnread,
  Search,
  Refresh
} from '@mui/icons-material';

const STORAGE_KEY = 'linesafe_notifications';

const readStorage = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
};

const makeNotifications = () => {
  const assignments = readStorage('linesafe_assignments');
  const reports = readStorage('linesafe_inspection_reports');
  const emergencies = readStorage('linesafe_emergencies');

  const events = [];

  assignments.forEach((item) => {
    events.push({
      id: `assignment-${item.id}`,
      title: 'New Inspection Assignment',
      message: `Inspection assignment ${item.assignmentId || ''} has been created.`,
      type: 'Assignment',
      recipient: 'Team Leaders',
      priority: item.priority || 'Medium',
      dateTime: item.inspectionDate || new Date().toISOString(),
      status: 'Unread'
    });

    const inspectionDate = new Date(item.inspectionDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
      item.inspectionDate &&
      inspectionDate < today &&
      !['Completed', 'Cancelled'].includes(item.status)
    ) {
      events.push({
        id: `overdue-${item.id}`,
        title: 'Overdue Inspection',
        message: `Inspection assignment ${item.assignmentId || ''} is overdue.`,
        type: 'Inspection',
        recipient: 'Team Leaders',
        priority: 'High',
        dateTime: item.inspectionDate,
        status: 'Unread'
      });
    }
  });

  reports.forEach((item) => {
    events.push({
      id: `report-${item.id}`,
      title: 'Inspection Report Submitted',
      message: `Inspection report ${item.reportId || ''} has been submitted. Risk level: ${item.riskLevel || 'Not specified'}.`,
      type: 'Inspection',
      recipient: 'Admin',
      priority: ['High', 'Critical'].includes(item.riskLevel)
        ? 'High'
        : 'Medium',
      dateTime: item.inspectionDate || new Date().toISOString(),
      status: 'Unread'
    });
  });

  emergencies.forEach((item) => {
    events.push({
      id: `emergency-${item.id}`,
      title: 'Emergency Reported',
      message: `${item.emergencyType || 'Emergency'} reported at ${item.location || 'the specified location'}. ${item.description || ''}`,
      type: 'Emergency',
      recipient: 'Admin',
      priority: item.severity === 'Critical' || item.severity === 'High'
        ? 'High'
        : 'Medium',
      dateTime: item.dateTime || new Date().toISOString(),
      status: 'Unread'
    });
  });

  return events;
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const saved = readStorage(STORAGE_KEY);
    const savedMap = new Map(saved.map((item) => [item.id, item]));

    const generated = makeNotifications().map((item) => ({
      ...item,
      status: savedMap.get(item.id)?.status || 'Unread'
    }));

    setNotifications(generated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(generated));
  }, [refreshKey]);

  const updateNotifications = (updated) => {
    setNotifications(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const toggleRead = (id) => {
    const updated = notifications.map((item) =>
      item.id === id
        ? {
            ...item,
            status: item.status === 'Read' ? 'Unread' : 'Read'
          }
        : item
    );

    updateNotifications(updated);
  };

  const markAllRead = () => {
    const updated = notifications.map((item) => ({
      ...item,
      status: 'Read'
    }));

    updateNotifications(updated);
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.message.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === 'All' || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [notifications, search, filter]);

  const unreadCount = notifications.filter(
    (item) => item.status === 'Unread'
  ).length;

  const priorityColor = (priority) => {
    if (priority === 'High') return 'error';
    if (priority === 'Medium') return 'warning';
    return 'success';
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: '#F8FAFC', minHeight: '100%' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700} color="#1E293B">
            Notification Management
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            System alerts and important activity updates
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => setRefreshKey((key) => key + 1)}
            sx={{ textTransform: 'none' }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<MarkEmailRead />}
            onClick={markAllRead}
            disabled={unreadCount === 0}
            sx={{
              textTransform: 'none',
              background: '#2563EB',
              '&:hover': { background: '#1D4ED8' }
            }}
          >
            Mark All Read
          </Button>
        </Stack>
      </Stack>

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
          { label: 'Total Notifications', value: notifications.length },
          { label: 'Unread Notifications', value: unreadCount },
          {
            label: 'Read Notifications',
            value: notifications.length - unreadCount
          }
        ].map((card) => (
          <Paper
            key={card.label}
            elevation={0}
            sx={{
              p: 2.5,
              border: '1px solid #E2E8F0',
              borderRadius: 2
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {card.label}
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ mt: 1 }}>
              {card.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          border: '1px solid #E2E8F0',
          borderRadius: 2
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems="center"
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search notifications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: '#64748B' }} />
            }}
          />

          <TextField
            select
            size="small"
            label="Status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="All">All Notifications</MenuItem>
            <MenuItem value="Unread">Unread</MenuItem>
            <MenuItem value="Read">Read</MenuItem>
          </TextField>
        </Stack>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          border: '1px solid #E2E8F0',
          borderRadius: 2,
          overflow: 'hidden'
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography fontWeight={700} color="#1E293B">
            Recent Notifications
          </Typography>
        </Box>

        <Divider />

        {filteredNotifications.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 7, px: 2 }}>
            <NotificationsActive
              sx={{ fontSize: 42, color: '#94A3B8', mb: 1 }}
            />
            <Typography fontWeight={600} color="#334155">
              No notifications found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Notifications will appear when system activities are recorded.
            </Typography>
          </Box>
        ) : (
          filteredNotifications.map((item) => (
            <React.Fragment key={item.id}>
              <Box
                sx={{
                  p: 2,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 2,
                  background: item.status === 'Unread' ? '#F8FBFF' : '#FFFFFF'
                }}
              >
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: '#EFF6FF',
                    color: '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <NotificationsActive fontSize="small" />
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                  >
                    <Typography fontWeight={700} color="#1E293B">
                      {item.title}
                    </Typography>

                    {item.status === 'Unread' && (
                      <Chip
                        label="Unread"
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    )}
                  </Stack>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.7 }}
                  >
                    {item.message}
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={1}
                    useFlexGap
                    flexWrap="wrap"
                    sx={{ mt: 1.2, alignItems: 'center' }}
                  >
                    <Chip label={item.type} size="small" variant="outlined" />
                    <Chip
                      label={`${item.priority} Priority`}
                      size="small"
                      color={priorityColor(item.priority)}
                    />
                    <Typography variant="caption" color="text.secondary">
                      To: {item.recipient}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.dateTime
                        ? new Date(item.dateTime).toLocaleString()
                        : ''}
                    </Typography>
                  </Stack>
                </Box>

                <IconButton
                  size="small"
                  title={item.status === 'Read' ? 'Mark unread' : 'Mark read'}
                  onClick={() => toggleRead(item.id)}
                >
                  {item.status === 'Read' ? (
                    <MarkEmailUnread />
                  ) : (
                    <MarkEmailRead />
                  )}
                </IconButton>
              </Box>
              <Divider />
            </React.Fragment>
          ))
        )}
      </Paper>
    </Box>
  );
}
