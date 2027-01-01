
import React, { useState } from 'react';
import {
  Box, Card, Typography, TextField, Button,
  Switch, Divider, Avatar
} from '@mui/material';

export default function Settings() {
  const [tab, setTab] = useState('Profile');
  const [name, setName] = useState('Admin');
  const [email, setEmail] = useState('admin@linesafe.com');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [assignmentAlerts, setAssignmentAlerts] = useState(true);
  const [emergencyAlerts, setEmergencyAlerts] = useState(true);
  const [message, setMessage] = useState('');

  const menus = [
    'Profile', 'Change Password', 'Notifications', 'Security', 'System Information'
  ];

  const fieldSx = {
    mb: 2,
    '& .MuiOutlinedInput-root': { borderRadius: 2 }
  };

  const save = () => {
    setMessage('Changes saved successfully.');
  };

  return (
    <Box sx={{ width: '100%', pb: 4 }}>
      <Typography variant="h4" fontWeight={700} color="#1E293B">
        Settings
      </Typography>
      <Typography color="#64748B" sx={{ mt: 0.5, mb: 3 }}>
        Manage your Line Safe account and system preferences.
      </Typography>

      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '240px 1fr' },
        gap: 3,
        alignItems: 'start'
      }}>
        <Card sx={{ p: 2, boxShadow: 'none', border: '1px solid #E2E8F0' }}>
          <Box display="flex" alignItems="center" gap={1.5} mb={3}>
            <Avatar sx={{ bgcolor: '#DBEAFE', color: '#2563EB' }}>LS</Avatar>
            <Box>
              <Typography fontWeight={700}>Line Safe</Typography>
              <Typography fontSize={12} color="#64748B">Admin Settings</Typography>
            </Box>
          </Box>

          {menus.map(item => (
            <Box key={item} onClick={() => {
              setTab(item);
              setMessage('');
            }} sx={{
              p: 1.5,
              mb: 0.7,
              borderRadius: 1.5,
              cursor: 'pointer',
              bgcolor: tab === item ? '#EFF6FF' : 'transparent',
              color: tab === item ? '#2563EB' : '#475569',
              fontWeight: tab === item ? 700 : 500,
              '&:hover': { bgcolor: '#F1F5F9' }
            }}>
              <Typography fontSize={14} fontWeight="inherit">
                {item}
              </Typography>
            </Box>
          ))}
        </Card>

        <Card sx={{
          p: { xs: 2, sm: 3 },
          boxShadow: 'none',
          border: '1px solid #E2E8F0',
          minHeight: 430
        }}>
          {tab === 'Profile' && <>
            <Typography variant="h6" fontWeight={700}>Admin Profile</Typography>
            <Typography color="#64748B" fontSize={13} mb={3}>
              Manage your administrator information.
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <Avatar sx={{ width: 60, height: 60, bgcolor: '#DBEAFE', color: '#2563EB', fontSize: 23 }}>
                {name.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography fontWeight={700}>{name}</Typography>
                <Typography fontSize={13} color="#64748B">System Administrator</Typography>
              </Box>
            </Box>
            <TextField fullWidth label="Full Name" value={name}
              onChange={e => setName(e.target.value)} sx={fieldSx} />
            <TextField fullWidth label="Email Address" value={email}
              onChange={e => setEmail(e.target.value)} sx={fieldSx} />
            <TextField fullWidth label="Phone Number" value={phone}
              onChange={e => setPhone(e.target.value)} sx={fieldSx} />
            <Button variant="contained" onClick={save}>Save Profile</Button>
          </>}

          
{tab === 'Change Password' && <>
  <Typography variant="h6" fontWeight={700}>
    Change Password
  </Typography>
  <Typography color="#64748B" fontSize={13} mb={3}>
    Update your administrator account password.
  </Typography>

  <Divider sx={{ mb: 3 }} />

  <TextField
    fullWidth
    type="password"
    label="Current Password"
    value={currentPassword}
    onChange={e => setCurrentPassword(e.target.value)}
    sx={fieldSx}
  />

  <TextField
    fullWidth
    type="password"
    label="New Password"
    value={newPassword}
    onChange={e => setNewPassword(e.target.value)}
    sx={fieldSx}
  />

  <TextField
    fullWidth
    type="password"
    label="Confirm New Password"
    value={confirmPassword}
    onChange={e => setConfirmPassword(e.target.value)}
    sx={fieldSx}
  />

  <Button
    variant="contained"
    onClick={() => {
      if (!currentPassword || !newPassword || !confirmPassword) {
        setMessage('Please fill in all password fields.');
      } else if (newPassword !== confirmPassword) {
        setMessage('New password and confirm password do not match.');
      } else if (currentPassword === newPassword) {
        setMessage('New password must be different.');
      } else {
        setMessage('Password change requires backend authentication.');
      }
    }}
  >
    Update Password
  </Button>
</>}
          {tab === 'Notifications' && <>
            <Typography variant="h6" fontWeight={700}>Notification Preferences</Typography>
            <Typography color="#64748B" fontSize={13} mb={3}>
              Choose which alerts you want to receive.
            </Typography>
            <Divider />
            {[
              ['Email Notifications', emailAlerts, setEmailAlerts],
              ['Inspection Assignment Alerts', assignmentAlerts, setAssignmentAlerts],
              ['Emergency Alerts', emergencyAlerts, setEmergencyAlerts]
            ].map(([label, value, setter]) => (
              <Box key={label} display="flex" justifyContent="space-between"
                alignItems="center" py={2} borderBottom="1px solid #E2E8F0">
                <Typography fontSize={14}>{label}</Typography>
                <Switch checked={value} onChange={e => setter(e.target.checked)} />
              </Box>
            ))}
            <Button variant="contained" onClick={save} sx={{ mt: 3 }}>
              Save Preferences
            </Button>
          </>}

          {tab === 'Security' && <>
            <Typography variant="h6" fontWeight={700}>Security Settings</Typography>
            <Typography color="#64748B" fontSize={13} mb={3}>
              Administrator access and security information.
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {[
              ['Administrator Access', 'Admin-only access is enabled for the dashboard.'],
              ['Authentication', 'JWT-based authentication is planned for backend integration.'],
              ['Access Control', 'Administrator account management.']
            ].map(([heading, description]) => (
              <Box key={heading} py={2} borderBottom="1px solid #E2E8F0">
                <Typography fontWeight={600}>{heading}</Typography>
                <Typography fontSize={13} color="#64748B" mt={0.5}>
                  {description}
                </Typography>
              </Box>
            ))}
          </>}

          {tab === 'System Information' && <>
            <Typography variant="h6" fontWeight={700}>System Information</Typography>
            <Typography color="#64748B" fontSize={13} mb={3}>
              Application and technology details.
            </Typography>
            <Divider />
            {[
              ['Application', 'Line Safe Administration Portal'],
              ['Version', '1.0.0'],
              ['Frontend', 'React.js'],
              ['Backend', 'Express.js'],
              ['Database', 'PostgreSQL'],
              ['Authentication', 'JWT']
            ].map(([label, value]) => (
              <Box key={label} display="flex" justifyContent="space-between"
                gap={2} py={2} borderBottom="1px solid #E2E8F0">
                <Typography color="#64748B" fontSize={13}>{label}</Typography>
                <Typography fontWeight={600} fontSize={13}>{value}</Typography>
              </Box>
            ))}
          </>}
          {message && <Typography color="primary" mt={3}>{message}</Typography>}
        </Card>
      </Box>
    </Box>
  );
}
