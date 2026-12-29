import React, { useState } from 'react';
import './App.css';
import LoginSignup from './Components/LoginSignup/LoginSignup';
import WorkerDashboard from './worker dashboard/WorkerDashboard';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    return (
        <div>
            {isLoggedIn ? (
                <WorkerDashboard />
            ) : (
                <LoginSignup onLogin={() => setIsLoggedIn(true)} />
            )}
        </div>
    );
}

export default App;