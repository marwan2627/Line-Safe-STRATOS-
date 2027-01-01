import linesafeLogo from '../Components/Assets/linesafe-logo.png';
import React, { useState, useEffect } from 'react'
import './WorkerDashboard.css'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [location, setLocation] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    location: ''
  })
  const [tasks, setTasks] = useState([])
  const [photos, setPhotos] = useState([])
  const [notifications, setNotifications] = useState([])
  const [syncStatus, setSyncStatus] = useState('idle')
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showInstallButton, setShowInstallButton] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPriority, setFilterPriority] = useState('all')
  const [taskStatusFilter, setTaskStatusFilter] = useState('all');
  const [sosStatus, setSosStatus] = useState('inactive')

  // Check online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Load tasks from localStorage
  useEffect(() => {
    const savedTasks = JSON.parse(localStorage.getItem('LineSafeTasks') || '[]')
    setTasks(savedTasks)

    const savedPhotos = JSON.parse(localStorage.getItem('LineSafePhotos') || '[]')
    setPhotos(savedPhotos)
  }, [])

  // View Assignments to localStorage
  useEffect(() => {
    localStorage.setItem('LineSafeTasks', JSON.stringify(tasks))
  }, [tasks])

  // Save photos to localStorage
  useEffect(() => {
    localStorage.setItem('LineSafePhotos', JSON.stringify(photos))
  }, [photos])

  // Request notification permission and show welcome notification
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        console.log('Notification permission:', permission);
      });
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('LineSafe', {
        body: 'Welcome to Field Service Management App!',
        icon: '/icon-192.png'
      });
    }
  }, []);

  // Listen for install prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallButton(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Simulate GPS location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: new Date().toISOString()
          }
          setLocation(locationData)
          setFormData(prev => ({
            ...prev,
            location: `${locationData.latitude.toFixed(6)}, ${locationData.longitude.toFixed(6)}`
          }))

          addNotification('Location captured successfully', 'success')
        },
        (error) => {
          console.error('Error getting location:', error)
          addNotification('Failed to get location', 'error')
        }
      )
    } else {
      addNotification('Geolocation is not supported by this browser', 'error')
    }
  }

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault()

    const newTask = {
      id: Date.now(),
      ...formData,
      createdAt: new Date().toISOString(),
      status: 'pending',
      synced: false
    }

    setTasks(prev => [newTask, ...prev])
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      location: ''
    })

    addNotification('Task saved successfully', 'success')
    setCurrentPage('tasks')
  }

  // Add notification
  const addNotification = (message, type) => {
    const newNotification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date().toISOString()
    }
    setNotifications(prev => [newNotification, ...prev.slice(0, 4)])

    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== newNotification.id))
    }, 5000)
  }

  // Show browser notification
  const showBrowserNotification = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: body,
        icon: '/icon-192.png'
      });
    }
  }

  // Simulate photo capture
  const capturePhoto = () => {
    const newPhoto = {
      id: Date.now(),
      url: `https://placehold.co/600x400?text=Photo+${photos.length + 1}`,
      timestamp: new Date().toISOString(),
      synced: false
    }

    setPhotos(prev => [newPhoto, ...prev])
    addNotification('Photo captured successfully', 'success')
    setCurrentPage('photos')
  }

  // Simulate data sync
  const syncData = () => {
    if (!isOnline) {
      addNotification('Cannot sync while offline', 'error')
      return
    }

    setSyncStatus('syncing')

    setTimeout(() => {
      setTasks(prev => prev.map(task => ({ ...task, synced: true })))
      setPhotos(prev => prev.map(photo => ({ ...photo, synced: true })))

      setSyncStatus('success')
      addNotification('Data synced successfully', 'success')
      showBrowserNotification('Sync Complete', 'All data has been synced successfully!')

      setTimeout(() => setSyncStatus('idle'), 2000)
    }, 2000)
  }
// Update Task Progress
const updateTaskProgress = (taskId, newProgress) => {
  setTasks(prev =>
    prev.map(task =>
      task.id === taskId
        ? {
            ...task,
            progressStatus: newProgress,
            status: newProgress === 'completed' ? 'completed' : 'pending'
          }
        : task
    )
  );

  addNotification('Task progress updated successfully', 'success');
};
  // Show install prompt
  const showInstallPrompt = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
        }
        setDeferredPrompt(null);
        setShowInstallButton(false);
      });
    }
  }

  // Export data
  const exportData = () => {
    const data = {
      tasks: tasks,
      photos: photos,
      exportedAt: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `field-sync-export-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();

    addNotification('Data exported successfully', 'success');
  }

  // Clear all data
  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data?')) {
      setTasks([])
      setPhotos([])
      localStorage.removeItem('LineSafeTasks')
      localStorage.removeItem('LineSafePhotos')
      addNotification('All data cleared', 'success')
    }
  }

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString()
  }

  // Navigation handler
  const navigateTo = (page) => {
    setCurrentPage(page)
  }
  // Task Status Overview Counts
const taskCounts = {
  assigned: tasks.length,

  pending: tasks.filter(task =>
    task.status === 'pending' &&
    task.progressStatus !== 'in-progress'
  ).length,

  inProgress: tasks.filter(task =>
    task.progressStatus === 'in-progress'
  ).length,

  completed: tasks.filter(task =>
    task.status === 'completed'
  ).length
};

  // Filter tasks
const filteredTasks = tasks.filter(task => {
  const matchesSearch =
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description.toLowerCase().includes(searchTerm.toLowerCase());

  const matchesFilter =
    filterPriority === 'all' || task.priority === filterPriority;

  const matchesStatus =
    taskStatusFilter === 'all' ||
    (taskStatusFilter === 'pending' &&
      task.status === 'pending' &&
      task.progressStatus !== 'in-progress') ||
    (taskStatusFilter === 'in-progress' &&
      task.progressStatus === 'in-progress') ||
    (taskStatusFilter === 'completed' &&
      task.status === 'completed');

  return matchesSearch && matchesFilter && matchesStatus;
});
  // Dashboard Component
  const Dashboard = () => {
    const totalTasks = tasks.length
const pendingTasks = tasks.filter(task => task.status !== 'completed').length
const completedTasks = tasks.filter(task => task.status === 'completed').length
const pendingPhotos = photos.filter(photo => !photo.synced).length;
const totalPhotos = photos.length

    return (
      <div>
        <h2 className="section-title">Dashboard</h2>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Assignments</h3>
            <p className="stat-number">{totalTasks}</p>
          </div>
          <div className="stat-card">
            <h3>Pending Tasks</h3>
            <p className="stat-number">{pendingTasks}</p>
          </div>
          <div className="stat-card">
            <h3>Completed Tasks</h3>
            <p className="stat-number">{completedTasks}</p>
          </div>
          <div className="stat-card">
            <h3>SOS Status</h3>
            <p className="stat-number">{sosStatus === 'active' ? 'Active' : 'Inactive'}</p>
          </div>
        </div>

        <div className="card">
          <h3>Sync Status</h3>
          <div className="sync-status">
            <div className="status-item">
              <span>Network:</span>
              <span className={isOnline ? 'status-online' : 'status-offline'}>
                {isOnline ? '🟢 Online' : '🔴 Offline'}
              </span>
            </div>
            <div className="status-item">
              <span>Last Sync:</span>
              <span>{new Date().toLocaleTimeString()}</span>
            </div>
            <button
              className={`btn btn-secondary ${syncStatus === 'syncing' ? 'disabled' : ''}`}
              onClick={syncData}
              disabled={syncStatus === 'syncing'}
            >
              {syncStatus === 'syncing' ? '🔄 Syncing...' : '⇅ Sync Now'}
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            {tasks.slice(0, 3).map(task => (
              <div key={task.id} className="activity-item">
                <div className="activity-icon">📋</div>
                <div className="activity-content">
                  <div className="activity-title">{task.title}</div>
                  <div className="activity-time">{formatDate(task.createdAt)}</div>
                </div>
                <div className={`activity-status ${task.synced ? 'synced' : 'pending'}`}>
                  {task.synced ? 'Synced' : 'Pending'}
                </div>
              </div>
            ))}
            {photos.slice(0, 2).map(photo => (
              <div key={photo.id} className="activity-item">
                <div className="activity-icon">📸</div>
                <div className="activity-content">
                  <div className="activity-title">Photo captured</div>
                  <div className="activity-time">{formatDate(photo.timestamp)}</div>
                </div>
                <div className={`activity-status ${photo.synced ? 'synced' : 'pending'}`}>
                  {photo.synced ? 'Synced' : 'Pending'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

 
// Tasks Component
const Tasks = () => (
  <div>
    <h2 className="section-title">My Assigned Task</h2>

    <div className="task-overview-grid">
      <div className="task-overview-card" onClick={() => setTaskStatusFilter('all')}>
        <span>📋</span>
        <h3>{taskCounts.assigned}</h3>
        <p>Assigned Tasks</p>
      </div>

      <div className="task-overview-card" onClick={() => setTaskStatusFilter('pending')}>
        <span>⏳</span>
        <h3>{taskCounts.pending}</h3>
        <p>Pending</p>
      </div>

      <div className="task-overview-card" onClick={() => setTaskStatusFilter('in-progress')}>
        <span>🔄</span>
        <h3>{taskCounts.inProgress}</h3>
        <p>In Progress</p>
      </div>

      <div className="task-overview-card" onClick={() => setTaskStatusFilter('completed')}>
        <span>✅</span>
        <h3>{taskCounts.completed}</h3>
        <p>Completed</p>
      </div>
    </div>

    <section className="card assignment-filters">
      <h3>Assignment Filters</h3>

      <div className="form-group">
        <select
          value={taskStatusFilter}
          onChange={(e) => setTaskStatusFilter(e.target.value)}
          className="form-control"
        >
          <option value="all">All Tasks</option>
          <option value="pending">Pending Tasks</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed Tasks</option>
        </select>
      </div>

      <div className="form-group">
        <input
          type="text"
          placeholder="Search assignments..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-control"
        />
      </div>

      <div className="form-group">
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="form-control"
        >
          <option value="all">All Assignment Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
    </section>

    <section className="card">
      <h3>Assigned Tasks ({filteredTasks.length})</h3>

      {filteredTasks.length === 0 ? (
        <div className="empty-tasks">
          <div className="empty-tasks-icon">📋</div>
          <h3>No Assigned Tasks</h3>
          <p>You currently have no tasks assigned to you.</p>
          <span>New assignments from your admin will appear here.</span>
        </div>
      ) : (
        <div className="task-list">
          {filteredTasks.map(task => (
            <div key={task.id} className="task-item">
              <div className="task-header">
                <h4>{task.title}</h4>
                <span className={`badge ${
                  task.priority === 'high' ? 'badge-danger' :
                  task.priority === 'medium' ? 'badge-warning' : 'badge-success'
                }`}>
                  {task.priority}
                </span>
              </div>

              <p>{task.description}</p>

              <div className="task-team-details">
                {task.teamId && (
                  <p><strong>Team ID:</strong> {task.teamId}</p>
                )}

                {task.teamLeader && (
                  <p><strong>Team Leader:</strong> {task.teamLeader}</p>
                )}

                {task.teamMembers?.length > 0 && (
                  <div>
                    <strong>Team Members:</strong>
                    <ul>
                      {task.teamMembers.map((member, index) => (
                        <li key={index}>{member}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="team-progress">
                <h4>Overall Team Progress</h4>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${task.teamProgress || 0}%` }}
                  ></div>
                </div>
                <p>{task.teamProgress || 0}% Completed</p>
              </div>

              <div className="task-progress">
                <h4>My Progress</h4>
                <select
                  value={task.progressStatus || 'assigned'}
                  onChange={(e) => updateTaskProgress(task.id, e.target.value)}
                  className="form-control"
                  disabled={task.status === 'completed'}
                >
                  <option value="assigned">Assigned</option>
                  <option value="reached">Reached Location</option>
                  <option value="in-progress">Work in Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="task-meta">
                <span>{formatDate(task.createdAt)}</span>
                {task.synced ? (
                  <span className="badge badge-success">Synced</span>
                ) : (
                  <span className="badge badge-warning">Pending</span>
                )}
              </div>

              {task.location && (
                <div className="task-location">
                  📍 {task.location}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  </div>
);
// Inspection Photos Component
const Photos = () => (
  <div>
    <h2 className="section-title">Photo Gallery</h2>

    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total Inspection Photos</h3>
        <p className="stat-number">{photos.length}</p>
      </div>

      <div className="stat-card">
        <h3>Photos Pending Upload</h3>
        <p className="stat-number">
          {photos.filter(photo => !photo.synced).length}
        </p>
      </div>
    </div>

      <section className="card">
        <h3>Capture New Photo</h3>
        <button
          className="btn btn-secondary btn-block"
          onClick={capturePhoto}
        >
          📷 Capture Inspection Photos
        </button>
      </section>

      <section className="card">
        <h3>Inspection Gallery ({photos.length})</h3>
        {photos.length === 0 ? (
          <p>No photos captured yet.</p>
        ) : (
          <div className="photo-grid">
            {photos.map(photo => (
              <div key={photo.id} className="photo-item">
                <img src={photo.url} alt="Captured" />
                <div className="photo-meta">
                  <span>{formatDate(photo.timestamp)}</span>
                  {photo.synced ? (
                    <span className="badge badge-success">Synced</span>
                  ) : (
                    <span className="badge badge-warning">Pending</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )

  // Settings Component
 // Settings Component
const Settings = () => {
  const [notifications, setNotifications] = useState({
    assignments: true,
    safety: true,
    updates: true,
    taskStatus: true
  });

  const toggleNotification = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div>
      <h2 className="section-title">Settings</h2>

      <div className="card">
        <h3>👤 Worker Profile</h3>
        <div className="settings-info">
          <p><strong>Name:</strong> Worker Name</p>
          <p><strong>Worker ID:</strong> Not assigned</p>
          <p><strong>Email:</strong> Not available</p>
        </div>
        <button className="btn btn-primary"
          onClick={() => alert("Profile editing will be available soon.")}>
          Edit Profile
        </button>
        <button className="btn btn-secondary"
          onClick={() => alert("Password change will be connected to Firebase.")}>
          Change Password
        </button>
      </div>

      <div className="card">
        <h3>🔔 Notification Settings</h3>
        {[
          ["assignments", "New assignment added"],
          ["safety", "Important safety alerts"],
          ["updates", "Work updates"],
          ["taskStatus", "Task status notifications"]
        ].map(([key, label]) => (
          <div className="status-item" key={key}>
            <span>{label}</span>
            <button
              className={`btn ${notifications[key] ? "btn-success" : "btn-secondary"}`}
              onClick={() => toggleNotification(key)}
            >
              {notifications[key] ? "ON" : "OFF"}
            </button>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>📍 Location Settings</h3>
        <p>Manage location sharing for worker monitoring.</p>
        <button className="btn btn-primary"
          onClick={() => alert("Location permission can be managed through your browser settings.")}>
          Manage Location
        </button>
      </div>

      <div className="card">
        <h3>🛡️ Safety Settings</h3>
        <div className="settings-actions">
          <button className="btn btn-secondary" onClick={() => alert("Emergency contact details")}>Emergency Contact</button>
          <button className="btn btn-secondary" onClick={() => alert("SOS assistance information")}>SOS Assistance</button>
          <button className="btn btn-secondary" onClick={() => alert("Safety guidelines")}>Safety Guidelines</button>
          <button className="btn btn-secondary" onClick={() => alert("Emergency reporting history")}>Emergency History</button>
        </div>
      </div>

      <div className="card">
        <h3>⚙️ General Settings</h3>
        <div className="settings-actions">
          <button className="btn btn-secondary" onClick={() => alert("Language settings")}>Language</button>
          <button className="btn btn-secondary" onClick={() => alert("Theme settings")}>Theme</button>
          <button className="btn btn-secondary" onClick={() => alert("Help and support")}>Help & Support</button>
          <button className="btn btn-secondary" onClick={() => alert("Privacy policy")}>Privacy Policy</button>
          <button className="btn btn-secondary" onClick={() => alert("Terms and conditions")}>Terms & Conditions</button>
        </div>
      </div>

      {showInstallButton && (
        <div className="card">
          <h3>Install App</h3>
          <p>Install LineSafe on your device for quick access.</p>
          <button className="btn btn-primary" onClick={showInstallPrompt}>
            📲 Install App
          </button>
        </div>
      )}

      <div className="card">
        <h3>Data Management</h3>
        <div className="settings-actions">
          <button className="btn btn-primary" onClick={syncData}>🔁 Sync Data Now</button>
          <button className="btn btn-secondary"
            onClick={() => showBrowserNotification("Test Notification", "This is a test push notification!")}>
            📢 Test Notification
          </button>
          <button className="btn btn-secondary" onClick={exportData}>📤 Export Data</button>
          <button className="btn btn-danger" onClick={clearAllData}>🗑️ Clear All Data</button>
        </div>
      </div>

      <div className="card">
        <h3>About LineSafe</h3>
        <p>
          LineSafe is a Progressive Web App designed for field service workers.
          It works offline and syncs data when online.
        </p>
      </div>

      <div className="card">
        <h3>🚪 Logout</h3>
        <button
          className="btn btn-danger"
          onClick={() => alert("Logout feature is not connected yet.")}
        >
          Logout
        </button>
      </div>
    </div>
  );
};
// SOS Emergency Page
// SOS Emergency Page
const SOS = () => {
  const [locationError, setLocationError] = useState('');

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocationError('');
      },
      () => {
        setLocationError('Unable to get location. Please allow location access.');
      }
    );
  };

  const activateSOS = () => {
    setSosStatus('active');
    addNotification('SOS mode activated', 'success');
  };

  const deactivateSOS = () => {
    setSosStatus('inactive');
    addNotification('SOS mode deactivated', 'success');
  };

  return (
    <div>
      <h2 className="section-title">Emergency SOS</h2>

      <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
        <h3>SOS Status</h3>

        <h1 style={{
          color: sosStatus === 'active' ? '#2563eb' : '#dc2626',
          fontSize: '36px'
        }}>
          {sosStatus === 'active' ? 'Active' : 'Inactive'}
        </h1>

        <p>
          {sosStatus === 'active'
            ? 'Emergency mode is currently active.'
            : 'Emergency mode is currently inactive.'}
        </p>

        <button
          className="btn btn-danger"
          onClick={activateSOS}
          disabled={sosStatus === 'active'}
        >
          🚨 Send SOS Alert
        </button>

        <button
          className="btn btn-primary"
          onClick={deactivateSOS}
          disabled={sosStatus === 'inactive'}
          style={{ marginLeft: '10px' }}
        >
          Deactivate SOS
        </button>

        <p style={{ fontSize: '12px', marginTop: '12px' }}>
          Demo mode: No real emergency message is sent.
        </p>
      </div>

      <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
        <h3>📍 Worker Location</h3>

        <button
          className="btn btn-primary"
          onClick={getCurrentLocation}
        >
          Get Current Location
        </button>

        {location ? (
          <div>
            <p><strong>Status:</strong> Location Available</p>
            <p><strong>Latitude:</strong> {location.latitude.toFixed(4)}</p>
            <p><strong>Longitude:</strong> {location.longitude.toFixed(4)}</p>
          </div>
        ) : (
          <p><strong>Status:</strong> Location Not Available</p>
        )}

        {locationError && <p>{locationError}</p>}
      </div>

      <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
        <h3>Emergency Help</h3>
        <p>
          If you face an emergency while working, contact your supervisor.
        </p>
        <p><strong>Supervisor:</strong> Site Supervisor</p>
      </div>
    </div>
  );
};
  // Render current page
  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard':
        return <Dashboard />
      case 'tasks':
        return <Tasks />
      case 'photos':
        return <Photos />
        case 'sos':
  return <SOS />
      case 'settings':
        return <Settings />
      default:
        return <Dashboard />
    }
  }


return (
  <div className="app-layout">

    {/* Left Sidebar */}
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src={linesafeLogo} alt="LineSafe Logo" />
        <h2>LineSafe</h2>
      </div>

      <nav className="sidebar-menu">
        <a href="#" className={`sidebar-link ${currentPage === 'dashboard' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); navigateTo('dashboard') }}>
          <span>🏠</span> Dashboard
        </a>

        <a href="#" className={`sidebar-link ${currentPage === 'tasks' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); navigateTo('tasks') }}>
          <span>📋</span> Tasks
        </a>

        <a href="#" className={`sidebar-link ${currentPage === 'photos' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); navigateTo('photos') }}>
          <span>🖼️</span> Photos
        </a>

        <a href="#" className={`sidebar-link ${currentPage === 'sos' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); navigateTo('sos') }}>
          <span>🚨</span> SOS
        </a>

        <a href="#" className={`sidebar-link ${currentPage === 'settings' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); navigateTo('settings') }}>
          <span>⚙️</span> Settings
        </a>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-icon">🛡️</div>
        <p>Safe Work,<br />Better Tomorrow</p>
      </div>
    </aside>

    {/* Main Content */}
    <div className="app-main">

      <header className="topbar">
        <div className="topbar-status">
          <span className={`status-dot ${!isOnline ? 'offline' : ''}`}></span>
          {isOnline ? 'Online' : 'Offline'}
        </div>
      </header>

      {!isOnline && (
        <div className="offline-indicator">
          ⚠️ You are currently offline. Data will be synced when online.
        </div>
      )}

      <main className="main-content">
        <div className="container">

          {location && (
            <div className="status-bar">
              <span>📍 Location: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</span>
            </div>
          )}

          {notifications.length > 0 && (
            <div className="notifications">
              {notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`notification ${notification.type}`}
                >
                  {notification.type === 'success' ? '✓' : '⚠️'}
                  {notification.message}
                </div>
              ))}
            </div>
          )}

                 {renderPage()}

        </div>
      </main>
    </div>
  </div>
);
}

export default App;