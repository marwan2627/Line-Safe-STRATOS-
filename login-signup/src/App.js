
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { CssBaseline } from '@mui/material';

import './App.css';
import LoginSignup from './Components/LoginSignup/LoginSignup';
import WorkerDashboard from './worker dashboard/WorkerDashboard';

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
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [role, setRole] = useState('Worker');
    const navigate = useNavigate();

    const handleLogin = () => {
        setIsLoggedIn(true);

        if (role === 'Admin') {
            navigate('/admin/dashboard');
        } else {
            navigate('/worker/dashboard');
        }
    };

    if (!isLoggedIn) {
        return (
            <div>
                <div style={{
                    textAlign: 'center',
                    margin: '20px auto',
                    fontSize: '16px'
                }}>
                    <label htmlFor="user-role">Login as: </label>
                    <select
                        id="user-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        style={{
                            padding: '9px 15px',
                            borderRadius: '6px',
                            marginLeft: '8px'
                        }}
                    >
                        <option value="Worker">Worker</option>
                        <option value="Admin">Admin</option>
                    </select>
                </div>

                <LoginSignup onLogin={handleLogin} />
            </div>
        );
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
                element={
                    <Navigate
                        to={role === 'Admin' ? '/admin/dashboard' : '/worker/dashboard'}
                        replace
                    />
                }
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