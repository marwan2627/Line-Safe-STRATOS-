
import React, { useEffect, useState } from 'react';
import './App.css';
import LoginSignup from './Components/LoginSignup/LoginSignup';
import WorkerDashboard from './worker dashboard/WorkerDashboard';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

function App() {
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

  return user ? (
    <WorkerDashboard />
  ) : (
    <LoginSignup onLogin={() => setUser(auth.currentUser)} />
  );
}

export default App;
