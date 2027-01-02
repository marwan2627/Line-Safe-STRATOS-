
import { jsPDF } from "jspdf";
import React, { useEffect, useRef, useState } from "react";
import linesafeLogo from "../Components/Assets/linesafe-logo.png";
import "./WorkerDashboard.css";

import {
  updateProfile,
  updateEmail,
  updatePassword,
  signOut
} from "firebase/auth";

import {
  doc,
  onSnapshot,
  updateDoc,
  addDoc,
  collection,
  serverTimestamp
} from "firebase/firestore";

import {
  ref,
  uploadBytes,
  getDownloadURL
} from "firebase/storage";

import { auth, db, storage } from "../firebase";

// =====================================================
// INSPECTION REPORTS PAGE
// =====================================================

function WorkerInspectionReports({ photos = [] }) {
  const [form, setForm] = useState({
    reportId: "",
    assignmentId: "",
    lineId: "",
    inspectionDate: new Date().toISOString().slice(0, 10),
    findings: "",
    faults: "",
    riskLevel: "Low",
    recommendedActions: ""
  });

  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const togglePhoto = (photoId) => {
    setSelectedPhotos((previous) =>
      previous.includes(photoId)
        ? previous.filter((id) => id !== photoId)
        : [...previous, photoId]
    );
  };

  const uploadPhoto = async (photo, reportId, index) => {
    if (!photo.image) {
      throw new Error("A selected photo does not contain image data.");
    }

    const response = await fetch(photo.image);
    const blob = await response.blob();

    const photoReference = ref(
      storage,
      `inspectionReports/${reportId}/photo-${index + 1}.jpg`
    );

    await uploadBytes(photoReference, blob, {
      contentType: "image/jpeg"
    });

    return getDownloadURL(photoReference);
  };

  const submitReport = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const worker = auth.currentUser;

    if (!worker) {
      setError("Please log in again before submitting a report.");
      return;
    }

    if (!form.findings.trim()) {
      setError("Please enter the inspection findings.");
      return;
    }

    setSubmitting(true);

    try {
      const reportReference = await addDoc(
        collection(db, "inspectionReports"),
        {
          reportId: form.reportId.trim() || `RPT-${Date.now()}`,
          assignmentId: form.assignmentId.trim(),
          lineId: form.lineId.trim(),
          inspectionDate: form.inspectionDate,
          findings: form.findings.trim(),
          faults: form.faults.trim(),
          riskLevel: form.riskLevel,
          recommendedActions: form.recommendedActions.trim(),
          status: "Pending",
          workerId: worker.uid,
          workerName: worker.displayName || worker.email || "Worker",
          workerEmail: worker.email || "",
          photoUrls: [],
          photoCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }
      );

      const selectedRecords = photos.filter((photo) =>
        selectedPhotos.includes(photo.id)
      );

      const photoUrls = [];

      for (let index = 0; index < selectedRecords.length; index++) {
        const url = await uploadPhoto(
          selectedRecords[index],
          reportReference.id,
          index
        );

        photoUrls.push(url);
      }

      await updateDoc(reportReference, {
        photoUrls,
        photoCount: photoUrls.length
      });

      setForm({
        reportId: "",
        assignmentId: "",
        lineId: "",
        inspectionDate: new Date().toISOString().slice(0, 10),
        findings: "",
        faults: "",
        riskLevel: "Low",
        recommendedActions: ""
      });

      setSelectedPhotos([]);
      setMessage("Inspection report submitted successfully!");
    } catch (submitError) {
      console.error("Report submission error:", submitError);
      setError(
        submitError.message ||
        "Unable to submit the report. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 950, margin: "0 auto" }}>
      <div className="page-heading">
        <div>
          <h1>Inspection Reports</h1>
          <p>Submit your site inspection report for Admin review.</p>
        </div>
      </div>

      <form
        onSubmit={submitReport}
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 14,
          border: "1px solid #e5eaf2",
          display: "grid",
          gap: 16
        }}
      >
        <h2 style={{ margin: 0, color: "#1d2b45" }}>
          Submit Inspection Report
        </h2>

        <label>
          Report ID (optional)
          <input
            name="reportId"
            value={form.reportId}
            onChange={updateField}
            placeholder="Automatically generated if blank"
            style={reportInputStyle}
          />
        </label>

        <label>
          Assignment ID
          <input
            name="assignmentId"
            value={form.assignmentId}
            onChange={updateField}
            placeholder="Enter your assignment ID"
            style={reportInputStyle}
          />
        </label>

        <label>
          Transmission Line ID
          <input
            name="lineId"
            value={form.lineId}
            onChange={updateField}
            placeholder="Enter the inspected line ID"
            style={reportInputStyle}
          />
        </label>

        <label>
          Inspection Date
          <input
            type="date"
            name="inspectionDate"
            value={form.inspectionDate}
            onChange={updateField}
            required
            style={reportInputStyle}
          />
        </label>

        <label>
          Inspection Findings
          <textarea
            name="findings"
            value={form.findings}
            onChange={updateField}
            rows={4}
            required
            placeholder="Describe what you observed..."
            style={reportInputStyle}
          />
        </label>

        <label>
          Faults Identified
          <textarea
            name="faults"
            value={form.faults}
            onChange={updateField}
            rows={3}
            placeholder="Describe any faults found..."
            style={reportInputStyle}
          />
        </label>

        <label>
          Risk Level
          <select
            name="riskLevel"
            value={form.riskLevel}
            onChange={updateField}
            style={reportInputStyle}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </label>

        <label>
          Recommended Actions
          <textarea
            name="recommendedActions"
            value={form.recommendedActions}
            onChange={updateField}
            rows={3}
            placeholder="Describe recommended actions..."
            style={reportInputStyle}
          />
        </label>

        <div>
          <h3>Attach Inspection Photos</h3>
          <p>Select photos from your existing Photo Gallery.</p>

          {photos.length === 0 ? (
            <p>No photos available. Capture photos from the Photos page first.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
                gap: 12
              }}
            >
              {photos.map((photo) => (
                <label
                  key={photo.id}
                  style={{
                    border: selectedPhotos.includes(photo.id)
                      ? "2px solid #2875df"
                      : "1px solid #ddd",
                    padding: 8,
                    borderRadius: 8,
                    cursor: "pointer"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedPhotos.includes(photo.id)}
                    onChange={() => togglePhoto(photo.id)}
                  />

                  {photo.image && (
                    <img
                      src={photo.image}
                      alt="Inspection"
                      style={{
                        width: "100%",
                        height: 100,
                        objectFit: "cover",
                        marginTop: 5
                      }}
                    />
                  )}

                  <small>{photo.createdAt}</small>
                </label>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p style={{ color: "#b42318" }} role="alert">
            {error}
          </p>
        )}

        {message && (
          <p style={{ color: "#18794e" }} role="status">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "13px 20px",
            border: 0,
            borderRadius: 8,
            background: "#2469c8",
            color: "#fff",
            fontWeight: 700,
            cursor: submitting ? "not-allowed" : "pointer"
          }}
        >
          {submitting ? "Submitting Report..." : "Submit Inspection Report"}
        </button>
      </form>
    </div>
  );
}

const reportInputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: 11,
  marginTop: 7,
  border: "1px solid #ccd4e0",
  borderRadius: 7,
  fontSize: 14
};

// =====================================================
// MAIN WORKER DASHBOARD
// =====================================================

function WorkerDashboard() {
  const [currentPage, setCurrentPage] = useState("dashboard");

  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("LineSafeTasks") || "[]");
    } catch {
      return [];
    }
  });

  const [photos, setPhotos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("LineSafePhotos") || "[]");
    } catch {
      return [];
    }
  });

  const [activities, setActivities] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("LineSafeActivities") || "[]");
    } catch {
      return [];
    }
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const [sosActive, setSosActive] = useState(true);
  const [workerLocation, setWorkerLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const [taskSearch, setTaskSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [workerProfile, setWorkerProfile] = useState({
    name: auth.currentUser?.displayName || "Worker",
    phone: "",
    email: auth.currentUser?.email || "",
    employeeId: "",
    team: "",
    status: "Active"
  });

  const [workerProfileLoading, setWorkerProfileLoading] = useState(true);
  const [workerProfileError, setWorkerProfileError] = useState("");


  // Profile state

  const [profileOpen, setProfileOpen] = useState(false);
  const [profileView, setProfileView] = useState("menu");

  const [profileName, setProfileName] = useState(
    () =>
      auth.currentUser?.displayName ||
      localStorage.getItem("LineSafeWorkerName") ||
      "Worker"
  );

  const [editedName, setEditedName] = useState(
    () =>
      auth.currentUser?.displayName ||
      localStorage.getItem("LineSafeWorkerName") ||
      "Worker"
  );

  const [editedEmail, setEditedEmail] = useState(
    () => auth.currentUser?.email || ""
  );

  const [newPassword, setNewPassword] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  // Worker Firestore profile listener
  useEffect(() => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setWorkerProfileLoading(false);
      return undefined;
    }

    const workerRef = doc(db, "workers", currentUser.uid);

    const unsubscribe = onSnapshot(
      workerRef,
      (workerSnapshot) => {
        if (workerSnapshot.exists()) {
          const data = workerSnapshot.data();

          setWorkerProfile({
            name: data.name || currentUser.displayName || "Worker",
            phone: data.phone || "",
            email: data.email || currentUser.email || "",
            employeeId: data.employeeId || "",
            team: data.team || "",
            status: data.status || "Active"
          });

          if (data.name) {
            setProfileName(data.name);
            localStorage.setItem("LineSafeWorkerName", data.name);
          }

          setWorkerProfileError("");
        } else {
          setWorkerProfileError("Worker profile details were not found.");
        }

        setWorkerProfileLoading(false);
      },
      (error) => {
        console.error("Worker profile listener error:", error);
        setWorkerProfileError("Unable to load your worker details.");
        setWorkerProfileLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Local storage
  useEffect(() => {
    localStorage.setItem("LineSafeTasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("LineSafePhotos", JSON.stringify(photos));
  }, [photos]);

  useEffect(() => {
    localStorage.setItem("LineSafeActivities", JSON.stringify(activities));
  }, [activities]);

  // Online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const addActivity = (type, description) => {
    const activity = {
      id: Date.now() + Math.random(),
      type,
      description,
      createdAt: new Date().toLocaleString()
    };

    setActivities((previous) =>
      [activity, ...previous].slice(0, 30)
    );
  };

  const navigateTo = (page) => {
    setCurrentPage(page);
  };

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const pending = tasks.length - completed - inProgress;
  const total = tasks.length;

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "tasks", label: "Tasks", icon: "✓" },
    { id: "reports", label: "Inspection Reports", icon: "📋" },
    { id: "sos", label: "SOS", icon: "🚨" },
    { id: "photos", label: "Photos", icon: "▧" },
    { id: "settings", label: "Settings", icon: "⚙" }
  ];

  const updateTask = (id, status) => {
    const selectedTask = tasks.find((task) => task.id === id);

    if (!selectedTask) return;

    setTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, status } : task
      )
    );

    if (
      status === "Completed" &&
      selectedTask.status !== "Completed"
    ) {
      addActivity(
        "Task Completed",
        `Completed task: ${selectedTask.title}`
      );
    }
  };

  // Camera functions
  const startCamera = async () => {
    setCameraError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported by this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });

      cameraStreamRef.current = stream;
      setCameraOpen(true);
    } catch (error) {
      console.error("Camera error:", error);

      setCameraError(
        error.name === "NotAllowedError"
          ? "Camera permission was denied. Please allow camera access."
          : "Unable to open the camera. Please check that a camera is available."
      );
    }
  };

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      cameraStreamRef.current = null;
    }

    setCameraOpen(false);
  };

  useEffect(() => {
    if (
      cameraOpen &&
      videoRef.current &&
      cameraStreamRef.current
    ) {
      videoRef.current.srcObject = cameraStreamRef.current;

      videoRef.current.play().catch((error) => {
        console.error("Camera preview error:", error);
      });
    }
  }, [cameraOpen]);

  useEffect(() => {
    return () => {
      if (cameraStreamRef.current) {
        cameraStreamRef.current
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, []);

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth) {
      setCameraError("Camera is not ready. Please try again.");
      return;
    }

    const maxWidth = 1280;
    const scale = Math.min(1, maxWidth / video.videoWidth);

    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);

    const context = canvas.getContext("2d");

    if (!context) {
      setCameraError("Unable to capture the photo.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const photoData = canvas.toDataURL("image/jpeg", 0.75);

    const newPhoto = {
      id: Date.now(),
      image: photoData,
      createdAt: new Date().toLocaleString()
    };

    setPhotos((previous) => [newPhoto, ...previous]);

    addActivity(
      "Photo Captured",
      "A new site inspection photo was captured."
    );

    stopCamera();
  };

  // Profile functions
  const saveProfileName = async (event) => {
    event.preventDefault();

    const cleanName = editedName.trim();

    if (!cleanName || !auth.currentUser) return;

    try {
      await updateProfile(auth.currentUser, {
        displayName: cleanName
      });

      await updateDoc(
        doc(db, "workers", auth.currentUser.uid),
        { name: cleanName }
      );

      setProfileName(cleanName);
      localStorage.setItem("LineSafeWorkerName", cleanName);

      setProfileMessage("Name updated successfully.");
      setProfileError("");
      setProfileView("details");
    } catch (error) {
      console.error(error);
      setProfileError("Unable to update your name. Please try again.");
    }
  };

  const saveWorkerEmail = async (event) => {
    event.preventDefault();

    const cleanEmail = editedEmail.trim();

    if (!cleanEmail || !auth.currentUser) return;

    try {
      await updateEmail(auth.currentUser, cleanEmail);

      await updateDoc(
        doc(db, "workers", auth.currentUser.uid),
        { email: cleanEmail }
      );

      setProfileMessage("Email updated successfully.");
      setProfileError("");
      setProfileView("details");
    } catch (error) {
      console.error(error);

      setProfileError(
        error.code === "auth/requires-recent-login"
          ? "Please log out and log in again before changing your email."
          : "Unable to update email. Please try again."
      );
    }
  };

  const saveWorkerPassword = async (event) => {
    event.preventDefault();

    if (!auth.currentUser || newPassword.length < 8) {
      setProfileError(
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    try {
      await updatePassword(auth.currentUser, newPassword);

      setNewPassword("");
      setProfileMessage("Password updated successfully.");
      setProfileError("");
      setProfileView("details");
    } catch (error) {
      console.error(error);

      setProfileError(
        error.code === "auth/requires-recent-login"
          ? "Please log out and log in again before changing your password."
          : "Unable to update your password. Please try again."
      );
    }
  };

  const logoutWorker = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
      setProfileError("Unable to log out. Please try again.");
    }
  };

  // DASHBOARD PAGE
  const Dashboard = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your work overview.</p>
        </div>

        <span className="date-label">
          {new Date().toLocaleDateString()}
        </span>
      </div>

      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon blue">▤</div>
          <div>
            <p>Total Tasks</p>
            <strong>{total}</strong>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon purple">▧</div>
          <div>
            <p>Total Photos</p>
            <strong>{photos.length}</strong>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon orange">◷</div>
          <div>
            <p>Pending Tasks</p>
            <strong>{pending}</strong>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon green">✓</div>
          <div>
            <p>Completed Tasks</p>
            <strong>{completed}</strong>
          </div>
        </article>
      </section>

      <section
        className="worker-details-card"
        style={{
          background: "#ffffff",
          border: "1px solid #e5eaf2",
          borderRadius: "14px",
          padding: "20px",
          marginBottom: "24px",
          boxShadow: "0 4px 14px rgba(25, 55, 100, 0.05)"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "16px"
          }}
        >
          <div>
            <h2 style={{ margin: 0, color: "#1d2b45" }}>
              My Worker Profile
            </h2>
            <p style={{ margin: "5px 0 0", color: "#68758a" }}>
              Your registered worker information
            </p>
          </div>

          <span
            style={{
              background:
                workerProfile.status.toLowerCase() === "active"
                  ? "#e7f7ef"
                  : "#fff3e5",
              color:
                workerProfile.status.toLowerCase() === "active"
                  ? "#18794e"
                  : "#9a5700",
              borderRadius: "20px",
              padding: "7px 12px",
              fontSize: "13px",
              fontWeight: 700
            }}
          >
            {workerProfileLoading
              ? "Loading status..."
              : workerProfile.status}
          </span>
        </div>

        {workerProfileLoading ? (
          <p style={{ color: "#68758a" }}>
            Loading your profile details...
          </p>
        ) : workerProfileError ? (
          <p role="alert" style={{ color: "#b42318" }}>
            {workerProfileError}
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "16px"
            }}
          >
            {[
              ["Worker Name", workerProfile.name],
              ["Phone Number", workerProfile.phone || "Not added"],
              ["Email Address", workerProfile.email || "Not available"],
              ["Employee ID", workerProfile.employeeId || "Not assigned"],
              ["Assigned Team", workerProfile.team || "Not assigned"],
              ["Work Status", workerProfile.status || "Not available"]
            ].map(([label, value]) => (
              <div key={label}>
                <p
                  style={{
                    margin: "0 0 5px",
                    color: "#68758a",
                    fontSize: "12px",
                    fontWeight: 600
                  }}
                >
                  {label}
                </p>
                <strong
                  style={{
                    color: "#1d2b45",
                    overflowWrap: "anywhere"
                  }}
                >
                  {value}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-panels">
        <article className="panel overview-panel">
          <div className="panel-heading">
            <h2>Task Overview</h2>
            <span>Current progress</span>
          </div>

          <div className="overview-content">
            <div
              className="donut-chart"
              style={{
                background: `conic-gradient(
                  #3978e7 0 ${total ? pending / total * 100 : 100}%,
                  #f2a43a ${total ? pending / total * 100 : 100}% ${total ? (pending + inProgress) / total * 100 : 100}%,
                  #31ad79 ${total ? (pending + inProgress) / total * 100 : 100}% 100%
                )`
              }}
            >
              <div className="donut-hole">
                <strong>{total}</strong>
                <span>Total Tasks</span>
              </div>
            </div>

            <div className="chart-legend">
              <p>
                <i className="legend-dot pending-dot"></i>
                Pending <b>{pending}</b>
              </p>
              <p>
                <i className="legend-dot progress-dot"></i>
                In Progress <b>{inProgress}</b>
              </p>
              <p>
                <i className="legend-dot complete-dot"></i>
                Completed <b>{completed}</b>
              </p>
            </div>
          </div>
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading">
            <h2>Recent Activity</h2>
            <button onClick={() => navigateTo("tasks")}>
              View all
            </button>
          </div>

          {activities.length ? (
            activities.slice(0, 6).map((activity) => (
              <div className="activity-row" key={activity.id}>
                <span className="activity-bullet">
                  {activity.type === "Photo Captured"
                    ? "📷"
                    : activity.type === "Task Assigned"
                    ? "📋"
                    : activity.type === "SOS Alert Recorded"
                    ? "🚨"
                    : "✓"}
                </span>

                <div>
                  <strong>{activity.type}</strong>
                  <small>{activity.description}</small>
                  <small>{activity.createdAt}</small>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-state">
              No recent activity yet. Your photo captures and task
              updates will appear here.
            </p>
          )}
        </article>
      </section>

      <section className="safety-banner">
        <div>
          <span className="banner-shield">✓</span>
          <h2>Safe Work, Better Tomorrow</h2>
          <p>Thank you for keeping our power lines safe!</p>
        </div>

        <div className="banner-tower" aria-hidden="true">
          ⚡
        </div>
      </section>
    </>
  );

  // TASKS PAGE
  const Tasks = () => {
    const filteredTasks = tasks.filter((task) => {
      const matchesSearch = String(task.title || "")
        .toLowerCase()
        .includes(taskSearch.toLowerCase());

      const priority = task.priority || "Medium";

      const matchesPriority =
        priorityFilter === "All" ||
        priority === priorityFilter;

      return matchesSearch && matchesPriority;
    });

    return (
      <div className="tasks-page-content">
        <div className="tasks-online">
          <span className="online-dot"></span>
          {isOnline ? "Online" : "Offline"}
        </div>

        <div className="tasks-title">
          <h1>My Assigned Task</h1>
          <p>View and manage your assigned work.</p>
        </div>

        <section className="assignment-filter-card">
          <h2>Assignment Filters</h2>

          <input
            type="text"
            placeholder="Search assignments..."
            value={taskSearch}
            onChange={(event) => setTaskSearch(event.target.value)}
          />

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            <option value="All">All Assignment Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <button
            className="clear-filter-button"
            onClick={() => {
              setTaskSearch("");
              setPriorityFilter("All");
            }}
          >
            Clear Filters
          </button>
        </section>

        <section className="assigned-tasks-card">
          <div className="assigned-tasks-heading">
            <h2>Assigned Tasks ({filteredTasks.length})</h2>
            <span>{tasks.length} total</span>
          </div>

          {filteredTasks.length > 0 ? (
            <div className="assigned-task-list">
              {filteredTasks.map((task) => (
                <article
                  className="assigned-task-item"
                  key={task.id}
                >
                  <div className="assigned-task-info">
                    <h3>{task.title}</h3>
                    <p>
                      Created: {task.createdAt || "Date unavailable"}
                    </p>

                    <div className="task-tags">
                      <span
                        className={`priority-tag ${(task.priority || "Medium").toLowerCase()}`}
                      >
                        {task.priority || "Medium"} Priority
                      </span>

                      <span
                        className={`task-status ${
                          task.status === "Completed"
                            ? "completed"
                            : task.status === "In Progress"
                            ? "in-progress"
                            : "pending"
                        }`}
                      >
                        {task.status || "Pending"}
                      </span>
                    </div>
                  </div>

                  <select
                    aria-label={`Update status for ${task.title}`}
                    value={task.status || "Pending"}
                    onChange={(event) =>
                      updateTask(task.id, event.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </article>
              ))}
            </div>
          ) : (
            <div className="no-assigned-tasks">
              <div className="no-task-icon">✓</div>
              <h3>
                {tasks.length === 0
                  ? "No assignments have been assigned to you yet."
                  : "No matching assignments found."}
              </h3>
              <p>
                {tasks.length === 0
                  ? "Your assigned tasks will appear here."
                  : "Try changing your search or priority filter."}
              </p>
            </div>
          )}
        </section>
      </div>
    );
  };

  // PHOTOS PAGE
  const Photos = () => (
    <div className="photos-page">
      <div className="photos-heading">
        <div>
          <span className="photos-eyebrow">
            WORKER INSPECTION CENTRE
          </span>
          <h1>Photo Gallery</h1>
          <p>Capture and manage your site inspection photos.</p>
        </div>

        <span className="photos-online">
          <i></i> {isOnline ? "Online" : "Offline"}
        </span>
      </div>

      <section className="photo-stats">
        <article className="photo-stat-card">
          <div className="photo-stat-icon">📷</div>
          <p>Total Inspection Photos</p>
          <strong>{photos.length}</strong>
        </article>

        <article className="photo-stat-card">
          <div className="photo-stat-icon pending-icon">☁</div>
          <p>Photos Pending Upload</p>
          <strong>{photos.length}</strong>
        </article>
      </section>

      <section className="capture-photo-card">
        <div>
          <h2>Capture New Photo</h2>
          <p>Use your device camera to capture a site inspection.</p>
        </div>

        <button
          className="capture-photo-button"
          onClick={startCamera}
          type="button"
        >
          📷 Capture Inspection Photo
        </button>

        {cameraError && (
          <p className="camera-error">{cameraError}</p>
        )}
      </section>

      <section className="inspection-gallery-card">
        <div className="gallery-heading">
          <div>
            <h2>Inspection Gallery ({photos.length})</h2>
            <p>Your captured inspection photos appear here.</p>
          </div>
        </div>

        {photos.length > 0 ? (
          <div className="inspection-photo-grid">
            {photos.map((photo) => (
              <article
                className="inspection-photo-item"
                key={photo.id}
              >
                {photo.image ? (
                  <img src={photo.image} alt="Site inspection" />
                ) : (
                  <div className="old-photo-placeholder">
                    📷 Photo record
                  </div>
                )}

                <div className="inspection-photo-info">
                  <strong>Site Inspection</strong>
                  <span>{photo.createdAt}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-photo-gallery">
            <div>📷</div>
            <h3>No photos captured yet</h3>
            <p>
              Click the capture button above to take your first
              inspection photo.
            </p>
          </div>
        )}
      </section>
    </div>
  );

  // =====================================================
  // SOS PAGE - CONNECTED TO FIRESTORE
  // =====================================================

  const SOS = () => {
    const [emergencyType, setEmergencyType] = useState("General Emergency");
    const [description, setDescription] = useState("");
    const [sendingSOS, setSendingSOS] = useState(false);
    const [sosMessage, setSosMessage] = useState("");
    const [sosError, setSosError] = useState("");

    const getWorkerLocation = () => {
      setLocationError("");

      if (!navigator.geolocation) {
        setLocationError(
          "Location services are not supported by this browser."
        );
        return;
      }

      setLocationLoading(true);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setWorkerLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });

          setLocationLoading(false);
        },
        (error) => {
          setLocationLoading(false);

          if (error.code === error.PERMISSION_DENIED) {
            setLocationError(
              "Location permission was denied. Please check browser permissions."
            );
          } else if (error.code === error.TIMEOUT) {
            setLocationError(
              "Location request timed out. Please try again."
            );
          } else {
            setLocationError(
              "Unable to get your location. You can still send an SOS without it."
            );
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      );
    };

    const sendSOSAlert = async () => {
      if (!sosActive || sendingSOS) return;

      const worker = auth.currentUser;

      if (!worker) {
        setSosError("Please log in again before sending an SOS.");
        return;
      }

      const confirmed = window.confirm(
        "Send an emergency SOS alert to the LineSafe Admin? This records an alert in LineSafe but does not contact emergency services."
      );

      if (!confirmed) return;

      setSendingSOS(true);
      setSosError("");
      setSosMessage("");

      try {
        const workerName =
          workerProfile.name ||
          worker.displayName ||
          worker.email ||
          "Worker";

        const location = workerLocation
          ? `${workerLocation.latitude}, ${workerLocation.longitude}`
          : "Location not available";

        await addDoc(collection(db, "emergencyAlerts"), {
          workerId: worker.uid,
          workerName,
          emergencyType,
          location,
          latitude: workerLocation?.latitude ?? null,
          longitude: workerLocation?.longitude ?? null,
          description:
            description.trim() ||
            "Emergency assistance requested by worker.",
          severity: "High",
          status: "Reported",
          createdAt: serverTimestamp()
        });

        addActivity(
          "SOS Alert Recorded",
          `SOS alert sent to Admin: ${emergencyType}`
        );

        setSosMessage(
          "SOS alert sent successfully. The Admin has been notified in LineSafe."
        );

        setDescription("");
      } catch (error) {
        console.error("SOS submission error:", error);

        setSosError(
          error.message ||
          "Unable to send SOS alert. Please try again."
        );
      } finally {
        setSendingSOS(false);
      }
    };

    return (
      <div className="sos-page">
        <div className="sos-page-heading">
          <span className="sos-heading-icon">🚨</span>
          <div>
            <h1>Emergency SOS</h1>
            <p>Worker safety and emergency assistance centre</p>
          </div>
        </div>

        <section className="sos-status-card">
          <div className="sos-card-icon">🛡️</div>
          <h2>SOS Status</h2>

          <h3 className={sosActive ? "sos-ready" : "sos-inactive"}>
            {sosActive ? "Active" : "Inactive"}
          </h3>

          <p>
            {sosActive
              ? "Emergency reporting is currently active."
              : "Emergency reporting is currently inactive."}
          </p>

          {sosActive ? (
            <>
              <label
                style={{
                  display: "block",
                  maxWidth: 420,
                  margin: "15px auto",
                  textAlign: "left"
                }}
              >
                Emergency Type

                <select
                  value={emergencyType}
                  onChange={(event) =>
                    setEmergencyType(event.target.value)
                  }
                  style={reportInputStyle}
                >
                  <option>General Emergency</option>
                  <option>Electrical Accident</option>
                  <option>Worker Injury</option>
                  <option>Fire Emergency</option>
                  <option>Equipment Failure</option>
                  <option>Other</option>
                </select>
              </label>

              <label
                style={{
                  display: "block",
                  maxWidth: 420,
                  margin: "15px auto",
                  textAlign: "left"
                }}
              >
                Emergency Details

                <textarea
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  placeholder="Describe the emergency..."
                  rows={3}
                  style={reportInputStyle}
                />
              </label>

              <button
                className="sos-alert-button"
                onClick={sendSOSAlert}
                type="button"
                disabled={sendingSOS}
              >
                {sendingSOS ? "Sending SOS..." : "🚨 Send SOS Alert"}
              </button>

              <button
                className="sos-deactivate-button"
                onClick={() => setSosActive(false)}
                type="button"
                disabled={sendingSOS}
              >
                Deactivate SOS
              </button>
            </>
          ) : (
            <button
              className="sos-activate-button"
              onClick={() => setSosActive(true)}
              type="button"
            >
              Activate SOS
            </button>
          )}

          {sosMessage && (
            <p
              role="status"
              style={{
                color: "#18794e",
                fontWeight: 600,
                marginTop: 15
              }}
            >
              {sosMessage}
            </p>
          )}

          {sosError && (
            <p
              role="alert"
              style={{
                color: "#b42318",
                fontWeight: 600,
                marginTop: 15
              }}
            >
              {sosError}
            </p>
          )}

          <p className="sos-disclaimer">
            This sends an in-app alert to the LineSafe Admin. It does not
            contact emergency services.
          </p>
        </section>

        <section className="sos-location-card">
          <div className="sos-section-title">
            <span>📍</span>
            <div>
              <h2>Worker Location</h2>
              <p>Share your current location with the Admin.</p>
            </div>
          </div>

          <button
            className="sos-location-button"
            type="button"
            onClick={getWorkerLocation}
            disabled={locationLoading}
          >
            {locationLoading
              ? "Getting Location..."
              : "📍 Get Current Location"}
          </button>

          {workerLocation ? (
            <div className="sos-location-details">
              <p>
                <strong>Status:</strong> Location Available
              </p>
              <p>
                <strong>Latitude:</strong>{" "}
                {workerLocation.latitude.toFixed(5)}
              </p>
              <p>
                <strong>Longitude:</strong>{" "}
                {workerLocation.longitude.toFixed(5)}
              </p>
            </div>
          ) : (
            <p className="sos-location-placeholder">
              Location has not been requested yet.
            </p>
          )}

          {locationError && (
            <p className="sos-location-error">{locationError}</p>
          )}
        </section>

        <section className="sos-help-card">
          <div className="sos-section-title">
            <span>🆘</span>
            <div>
              <h2>Emergency Help</h2>
              <p>Supervisor assistance</p>
            </div>
          </div>

          <div className="sos-contact-details">
            <p>
              If you face an emergency while working, move to a safe
              location if possible and contact your supervisor.
            </p>
            <p>
              <strong>Supervisor:</strong> Site Supervisor
            </p>
          </div>
        </section>
      </div>
    );
  };

  // SETTINGS PAGE
  const Settings = () => {
    const [openSection, setOpenSection] = useState("");
    const [darkMode, setDarkMode] = useState(false);
    const [language, setLanguage] = useState("English");

    const [emergencyName, setEmergencyName] = useState(
      localStorage.getItem("linesafeEmergencyName") || ""
    );

    const [emergencyPhone, setEmergencyPhone] = useState(
      localStorage.getItem("linesafeEmergencyPhone") || ""
    );

    const [contactSaved, setContactSaved] = useState(false);

    const toggleSection = (section) => {
      setOpenSection((current) =>
        current === section ? "" : section
      );
    };

    const exportDataPDF = () => {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 15;
      let y = 20;

      const addLine = (text, fontSize = 10, bold = false) => {
        pdf.setFont("helvetica", bold ? "bold" : "normal");
        pdf.setFontSize(fontSize);

        const lines = pdf.splitTextToSize(
          String(text),
          pageWidth - margin * 2
        );

        if (y + lines.length * 6 > 275) {
          pdf.addPage();
          y = 20;
        }

        pdf.text(lines, margin, y);
        y += lines.length * 6 + 3;
      };

      const addSection = (heading, data) => {
        y += 5;
        addLine(heading, 14, true);

        if (!Array.isArray(data) || data.length === 0) {
          addLine("No records available.");
          return;
        }

        data.forEach((item, index) => {
          addLine(`${index + 1}. ${JSON.stringify(item)}`);
        });
      };

      addLine("LineSafe - Worker Data Report", 18, true);
      addLine(`Generated: ${new Date().toLocaleString()}`);

      addSection("Tasks", tasks);
      addSection("Photo Records", photos);
      addSection("Recent Activity", activities);

      pdf.save("LineSafe-Worker-Report.pdf");
    };

    const saveEmergencyContact = () => {
      localStorage.setItem("linesafeEmergencyName", emergencyName);
      localStorage.setItem("linesafeEmergencyPhone", emergencyPhone);
      setContactSaved(true);
    };

    return (
      <div
        className={`settings-page ${darkMode ? "settings-dark" : ""}`}
      >
        <div className="settings-heading">
          <div>
            <h1>Settings</h1>
            <p>
              Manage your safety, preferences and LineSafe data.
            </p>
          </div>
          <div className="settings-heading-icon">⚙️</div>
        </div>

        <section className="settings-card safety-card">
          <h2>🛡️ Safety Settings</h2>
          <p className="settings-description">
            Keep important safety information easy to access.
          </p>

          <div className="settings-button-grid">
            <button onClick={() => toggleSection("contact")}>
              📞 Emergency Contact
            </button>
            <button onClick={() => toggleSection("sos")}>
              🚨 SOS Assistance
            </button>
            <button onClick={() => toggleSection("guidelines")}>
              📋 Safety Guidelines
            </button>
            <button onClick={() => toggleSection("history")}>
              🕘 Emergency History
            </button>
          </div>

          {openSection === "contact" && (
            <div className="settings-expanded">
              <h3>Emergency Contact</h3>

              <label>Contact person</label>
              <input
                value={emergencyName}
                onChange={(event) => {
                  setEmergencyName(event.target.value);
                  setContactSaved(false);
                }}
                placeholder="Enter contact person's name"
              />

              <label>Contact phone number</label>
              <input
                value={emergencyPhone}
                onChange={(event) => {
                  setEmergencyPhone(event.target.value);
                  setContactSaved(false);
                }}
                placeholder="Enter phone number"
              />

              <button
                className="settings-action"
                onClick={saveEmergencyContact}
              >
                Save Emergency Contact
              </button>

              {contactSaved && (
                <p className="settings-success">
                  Contact saved on this device.
                </p>
              )}
            </div>
          )}

          {openSection === "sos" && (
            <div className="settings-expanded">
              <h3>SOS Assistance</h3>
              <p>
                If there is an emergency, move to a safe location
                if possible and contact local emergency services
                or your site supervisor.
              </p>
              <p>
                LineSafe's SOS information panel does not
                automatically contact emergency services.
              </p>
            </div>
          )}

          {openSection === "guidelines" && (
            <div className="settings-expanded">
              <h3>Safety Guidelines</h3>
              <ul>
                <li>Follow your workplace safety procedures.</li>
                <li>
                  Use only equipment you are trained and authorised to use.
                </li>
                <li>Keep a safe distance from electrical hazards.</li>
                <li>Report unsafe conditions to your supervisor.</li>
                <li>
                  Take site photos only from a safe, authorised location.
                </li>
              </ul>
            </div>
          )}

          {openSection === "history" && (
            <div className="settings-expanded">
              <h3>Emergency History</h3>
              <p>
                {
                  activities.filter((item) =>
                    String(item.type || item.title || "")
                      .toLowerCase()
                      .includes("emergency")
                  ).length
                }{" "}
                emergency-related activity record(s) found.
              </p>
              <p>
                Emergency records are based on activity
                saved in this browser.
              </p>
            </div>
          )}
        </section>

        <section className="settings-card general-card">
          <h2>⚙️ General Settings</h2>
          <p className="settings-description">
            Personalise your LineSafe experience.
          </p>

          <div className="settings-button-grid">
            <button onClick={() => toggleSection("language")}>
              🌐 Language
            </button>
            <button onClick={() => toggleSection("theme")}>
              🎨 Theme
            </button>
            <button onClick={() => toggleSection("help")}>
              💬 Help &amp; Support
            </button>
            <button onClick={() => toggleSection("privacy")}>
              🔒 Privacy Policy
            </button>
            <button onClick={() => toggleSection("terms")}>
              📄 Terms &amp; Conditions
            </button>
          </div>

          {openSection === "language" && (
            <div className="settings-expanded">
              <h3>Choose Language</h3>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
              >
                <option>English</option>
                <option>Hindi</option>
                <option>Telugu</option>
              </select>
              <p>
                Selected language: {language}. This selection
                is a preference only; the page text is currently
                in English.
              </p>
            </div>
          )}

          {openSection === "theme" && (
            <div className="settings-expanded">
              <h3>Display Theme</h3>
              <button
                className="settings-action"
                onClick={() => setDarkMode(false)}
              >
                ☀️ Light Theme
              </button>
              <button
                className="settings-action"
                onClick={() => setDarkMode(true)}
              >
                🌙 Dark Theme
              </button>
              <p>Choose the appearance of this Settings page.</p>
            </div>
          )}

          {openSection === "help" && (
            <div className="settings-expanded">
              <h3>Help &amp; Support</h3>
              <p>
                For assistance with your tasks or account,
                contact your LineSafe administrator or site supervisor.
              </p>
            </div>
          )}

          {openSection === "privacy" && (
            <div className="settings-expanded">
              <h3>Privacy Information</h3>
              <p>
                This dashboard stores task, photo-record and
                activity information in this browser. Avoid
                entering confidential information on a shared device.
              </p>
            </div>
          )}

          {openSection === "terms" && (
            <div className="settings-expanded">
              <h3>Terms &amp; Conditions</h3>
              <p>
                LineSafe is a workplace record-keeping and
                safety-support application. Always follow your
                organisation's official safety rules and instructions.
              </p>
            </div>
          )}
        </section>

        <section className="settings-card data-card">
          <h2>📁 Data Management</h2>
          <p className="settings-description">
            Export or manage the records saved on this device.
          </p>

          <div className="settings-button-grid">
            <button
              className="settings-export"
              onClick={exportDataPDF}
            >
              📥 Export Data as PDF
            </button>

            <button
              className="settings-clear"
              onClick={() => {
                if (
                  window.confirm(
                    "Clear all locally saved tasks, photo records and activity?"
                  )
                ) {
                  setTasks([]);
                  setPhotos([]);
                  setActivities([]);
                }
              }}
            >
              🗑️ Clear All Data
            </button>
          </div>

          <p className="settings-note">
            The PDF includes the task, photo-record and
            recent-activity data currently available in this dashboard.
          </p>
        </section>

        <section className="settings-card about-card">
          <h2>ℹ️ About LineSafe</h2>
          <p>
            LineSafe is a worker-focused application designed
            to support workplace safety, task records and site
            photo documentation.
          </p>
          <span className="settings-version">
            LineSafe Worker Dashboard
          </span>
        </section>
      </div>
    );
  };

  // PAGE SELECTION
  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;

      case "tasks":
        return <Tasks />;

      case "reports":
        return <WorkerInspectionReports photos={photos} />;

      case "sos":
        return <SOS />;

      case "photos":
        return <Photos />;

      case "settings":
        return <Settings />;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app worker-dashboard">
      <header className="header">
        <div className="topbar">
          <button
            className="navbar-brand"
            onClick={() => navigateTo("dashboard")}
          >
            <img
              src={linesafeLogo}
              alt="LineSafe Logo"
              className="navbar-logo"
            />
            <span>LineSafe</span>
          </button>

          <div className="header-profile">
            <button
              className="header-profile-trigger"
              type="button"
              aria-expanded={profileOpen}
              onClick={() => {
                setProfileOpen((open) => !open);
                setProfileView("menu");
                setProfileMessage("");
                setProfileError("");
              }}
            >
              <span className="header-profile-avatar">
                {profileName.trim().charAt(0).toUpperCase() || "W"}
              </span>

              <span className="header-profile-name">
                {profileName}
              </span>

              <span
                className={`profile-chevron ${
                  profileOpen ? "expanded" : ""
                }`}
              >
                ⌄
              </span>
            </button>

            {profileOpen && (
              <div className="profile-dropdown header-profile-dropdown">
                {profileView === "menu" && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMessage("");
                        setProfileError("");
                        setProfileView("details");
                      }}
                    >
                      View Profile
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditedName(profileName);
                        setEditedEmail(auth.currentUser?.email || "");
                        setProfileMessage("");
                        setProfileError("");
                        setProfileView("edit");
                      }}
                    >
                      Edit Name &amp; Email
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setNewPassword("");
                        setProfileMessage("");
                        setProfileError("");
                        setProfileView("password");
                      }}
                    >
                      Change Password
                    </button>

                    <button type="button" onClick={logoutWorker}>
                      Logout
                    </button>
                  </>
                )}

                {profileView === "details" && (
                  <div className="profile-details">
                    <strong>{profileName}</strong>
                    <span>
                      {auth.currentUser?.email || "No email available"}
                    </span>

                    <span className="profile-connection">
                      <i className={isOnline ? "status-green" : "status-red"}>
                        ●
                      </i>
                      {isOnline ? "Online" : "Offline"}
                    </span>

                    <button
                      type="button"
                      onClick={() => setProfileView("menu")}
                    >
                      Back
                    </button>
                  </div>
                )}

                {profileView === "edit" && (
                  <div className="profile-edit-form">
                    <form onSubmit={saveProfileName}>
                      <label htmlFor="worker-profile-name">
                        Worker name
                      </label>

                      <input
                        id="worker-profile-name"
                        value={editedName}
                        onChange={(event) =>
                          setEditedName(event.target.value)
                        }
                        required
                        maxLength={40}
                      />

                      <button type="submit">Save Name</button>
                    </form>

                    <form onSubmit={saveWorkerEmail}>
                      <label htmlFor="worker-profile-email">
                        Email address
                      </label>

                      <input
                        id="worker-profile-email"
                        type="email"
                        value={editedEmail}
                        onChange={(event) =>
                          setEditedEmail(event.target.value)
                        }
                        required
                      />

                      <button type="submit">Save Email</button>
                    </form>

                    <button
                      type="button"
                      onClick={() => setProfileView("menu")}
                    >
                      Back
                    </button>
                  </div>
                )}

                {profileView === "password" && (
                  <form
                    className="profile-edit-form"
                    onSubmit={saveWorkerPassword}
                  >
                    <label htmlFor="worker-new-password">
                      New password
                    </label>

                    <input
                      id="worker-new-password"
                      type="password"
                      value={newPassword}
                      onChange={(event) =>
                        setNewPassword(event.target.value)
                      }
                      placeholder="Enter new password"
                      minLength={8}
                      required
                    />

                    <button type="submit">Update Password</button>

                    <button
                      type="button"
                      onClick={() => setProfileView("menu")}
                    >
                      Back
                    </button>
                  </form>
                )}

                {profileMessage && (
                  <p className="profile-success">{profileMessage}</p>
                )}

                {profileError && (
                  <p className="profile-error">{profileError}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="offline-indicator">
          You are currently offline. Your locally saved data
          remains available.
        </div>
      )}

      {cameraOpen && (
        <div className="camera-modal">
          <div className="camera-window">
            <div className="camera-window-heading">
              <div>
                <h2>Site Inspection Camera</h2>
                <p>
                  Position the camera towards the inspection area.
                </p>
              </div>

              <button
                type="button"
                className="camera-close-button"
                onClick={stopCamera}
                aria-label="Close camera"
              >
                ✕
              </button>
            </div>

            <video
              ref={videoRef}
              className="camera-preview"
              autoPlay
              muted
              playsInline
            />

            <canvas ref={canvasRef} hidden />

            {cameraError && (
              <p className="camera-error">{cameraError}</p>
            )}

            <div className="camera-controls">
              <button
                type="button"
                className="camera-cancel-button"
                onClick={stopCamera}
              >
                Cancel
              </button>

              <button
                type="button"
                className="camera-capture-button"
                onClick={capturePhoto}
              >
                📸 Capture Photo
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="worker-illustration" aria-hidden="true">
            👷
          </div>

          <h2>Welcome back, {profileName}!</h2>

          <p className="online-status">
            <span className={isOnline ? "status-green" : "status-red"}>
              ●
            </span>
            {isOnline ? "Online" : "Offline"}
          </p>

          <div className="sidebar-links">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={currentPage === item.id ? "selected" : ""}
                onClick={() => navigateTo(item.id)}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </aside>

        <main
          className={
            currentPage === "dashboard"
              ? "main-content dashboard-content"
              : "main-content"
          }
        >
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default WorkerDashboard;
