import React from 'react';
import './RoleSelection.css';

const RoleSelection = ({ onSelect }) => {
  return (
    <div className="role-page">
      <div className="role-container">
        <h1>Welcome to LineSafe</h1>
        <p>Select your portal to continue</p>

        <div className="role-cards">
          <div className="role-card">
            <div className="role-icon">👷</div>
            <h2>Worker Portal</h2>
            <p>Access your worker account, tasks and dashboard.</p>
            <button onClick={() => onSelect('worker')}>
              Continue as Worker
            </button>
          </div>

          <div className="role-card">
            <div className="role-icon">🛡️</div>
            <h2>Admin Portal</h2>
            <p>Access administration and system management.</p>
            <button onClick={() => onSelect('admin')}>
              Continue as Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;