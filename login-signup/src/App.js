import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import { onAuthStateChanged } from 'firebase/auth';

import './App.css';
import LoginSignup from './Components/LoginSignup/LoginSignup';
import WorkerDashboard from './worker dashboard/WorkerDashboard';
import { auth } from './firebase';

import Dashboard from './pages/dashboard/Dashboard';
import Workers from './pages/dashboard/Workers';
import Teams from './pages/dashboard/Teams';
import Lines from './pages/dashboard/Lines';
import Assignments from './pages/dashboard/Assignments';
import InspectionReports from './pages/dashboard/InspectionReports';
import Engineers from './pages/dashboard/Engineers';
import Emergency from './pages/dashboard/Emergency';
import Notifications from './pages/dashboard/Notifications';
import Monitoring from './pages/dashboard/Monitoring';
import Settings from './pages/settings/Settings';

function AppContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div>Loading LineSafe...</div>;
  }

  if (!user) {
    return <LoginSignup onLogin={() => setUser(auth.currentUser)} />;
  }

  return (
    <Routes>
      <Route
        path="/admin/dashboard"
        element={<Dashboard />}
      >
        <Route index element={<Navigate to="monitoring" replace />} />
        <Route path="workers" element={<Workers />} />
        <Route path="teams" element={<Teams />} />
        <Route path="lines" element={<Lines />} />
        <Route path="assignments" element={<Assignments />} />
        <Route path="reports" element={<InspectionReports />} />
        <Route path="engineers" element={<Engineers />} />
        <Route path="emergency" element={<Emergency />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="monitoring" element={<Monitoring />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="/worker/dashboard"
        element={<WorkerDashboard />}
      />

      <Route
        path="*"
        element={<Navigate to="/worker/dashboard" replace />}
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CssBaseline />
      <AppContent />
    </BrowserRouter>
  );
}

export default App;