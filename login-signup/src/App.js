import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';
import { CssBaseline } from '@mui/material';

import './App.css';

import RoleSelection from './RoleSelection';
import LoginSignup from './Components/LoginSignup/LoginSignup';
import AdminLogin from './AdminLogin';
import WorkerDashboard from './worker dashboard/WorkerDashboard';

import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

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
  const [role, setRole] = useState(null);
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!active) return;

      setUser(currentUser);
      setRole(null);
      setAuthError('');

      if (!currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const adminRef = doc(db, 'admins', currentUser.uid);
        const adminSnapshot = await getDoc(adminRef);

        if (active) {
          setRole(adminSnapshot.exists() ? 'admin' : 'worker');
        }
      } catch (error) {
        console.error('Role verification failed:', error);

        if (active) {
          setAuthError(
            'Unable to verify your account role. Please try again.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || !role || !selectedPortal) return;

    if (role !== selectedPortal) {
      setAuthError(
        `This account is not registered for the ${selectedPortal} portal.`
      );

      signOut(auth);
      setUser(null);
      setRole(null);
    }
  }, [user, role, selectedPortal]);

  if (loading || (user && !role && !authError)) {
    return <div>Loading LineSafe...</div>;
  }

  if (authError) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>{authError}</p>
        <button onClick={() => {
          setAuthError('');
          setSelectedPortal(null);
        }}>
          Back to Portal Selection
        </button>
      </div>
    );
  }

  if (!user) {
    if (!selectedPortal) {
      return (
        <RoleSelection
          onSelect={(portal) => setSelectedPortal(portal)}
        />
      );
    }

    if (selectedPortal === 'admin') {
      return (
        <AdminLogin
          onBack={() => setSelectedPortal(null)}
        />
      );
    }

    return (
      <LoginSignup
        onLogin={() => {}}
      />
    );
  }

  if (role === 'admin') {
    return (
      <Routes>
       <Route
  path="/admin/dashboard"
  element={<Dashboard onLogout={() => setSelectedPortal(null)} />}
>          <Route index element={<Navigate to="monitoring" replace />} />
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
          path="*"
          element={<Navigate to="/admin/dashboard" replace />}
        />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/worker/dashboard" element={<WorkerDashboard />} />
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