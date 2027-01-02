
import React, { useEffect, useState } from "react";
import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  collection,
  doc,
  onSnapshot,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { auth, db } from "../../firebase";
import lineSafeLogo from "../../assets/linesafe-logo.png";

const menuItems = [
  { name: "Dashboard", icon: "▦", path: "/admin/dashboard" },
  { name: "Worker Management", icon: "👷", path: "/admin/dashboard/workers" },
  { name: "Team Management", icon: "👥", path: "/admin/dashboard/teams" },
  { name: "Transmission Lines", icon: "⚡", path: "/admin/dashboard/lines" },
  { name: "Inspection Assignments", icon: "📋", path: "/admin/dashboard/assignments" },
  { name: "Inspection Reports", icon: "📄", path: "/admin/dashboard/reports" },
  { name: "Emergency Management", icon: "🚨", path: "/admin/dashboard/emergency" },
  { name: "Notifications", icon: "🔔", path: "/admin/dashboard/notifications" },
];

function DashboardOverview() {
  const [counts, setCounts] = useState({
    workers: 0,
    teams: 0,
    lines: 0,
    assignments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const collections = [
      { name: "workers", key: "workers" },
      { name: "teams", key: "teams" },
      { name: "lines", key: "lines" },
      { name: "assignments", key: "assignments" },
    ];

    const unsubscribers = collections.map(({ name, key }) =>
      onSnapshot(
        collection(db, name),
        (snapshot) => {
          setCounts((previous) => ({
            ...previous,
            [key]: snapshot.size,
          }));
          setError("");
          setLoading(false);
        },
        (err) => {
          console.error(`Error loading ${name}:`, err);
          setError(
            "Unable to load some dashboard data. Check Firebase permissions."
          );
          setLoading(false);
        }
      )
    );

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);

  const stats = [
    {
      title: "Total Workers",
      value: counts.workers,
      detail: "Workers registered in database",
      icon: "👷",
    },
    {
      title: "Total Teams",
      value: counts.teams,
      detail: "Teams registered in database",
      icon: "👥",
    },
    {
      title: "Transmission Lines",
      value: counts.lines,
      detail: "Lines registered in database",
      icon: "⚡",
    },
    {
      title: "Total Assignments",
      value: counts.assignments,
      detail: "Assignments stored in database",
      icon: "📋",
    },
  ];

  return (
    <>
      <div className="ls-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome to the Line Safe administration panel.</p>
        </div>
        <span className="ls-date">Admin Dashboard</span>
      </div>

      {error && <div className="ls-error">{error}</div>}

      <div className="ls-stats">
        {stats.map((item) => (
          <div className="ls-card ls-stat" key={item.title}>
            <div className="ls-stat-top">
              <span>{item.title}</span>
              <span className="ls-stat-icon">{item.icon}</span>
            </div>
            <h2>{loading ? "..." : item.value}</h2>
            <p>{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="ls-card ls-database">
        <h3>Database Connection</h3>
        <p className="ls-muted">
          Dashboard data is retrieved directly from Firebase Firestore.
        </p>

        <div className="ls-connection">
          <span className="ls-connection-dot" />
          {loading ? "Loading database data..." : "Live database updates enabled"}
        </div>

        <p className="ls-muted">
          Counts update automatically when records are added or removed.
        </p>
      </div>
    </>
  );
}

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminDetails, setAdminDetails] = useState({});
  const [loggingOut, setLoggingOut] = useState(false);

  const isOverview =
    location.pathname.replace(/\/$/, "") === "/admin/dashboard";

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) return;

    const adminRef = doc(db, "admins", currentUser.uid);

    const unsubscribe = onSnapshot(
      adminRef,
      (snapshot) => {
        setAdminDetails(snapshot.exists() ? snapshot.data() : {});
      },
      (error) => {
        console.error("Unable to load admin profile:", error);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    const closeDropdown = (event) => {
      if (!event.target.closest(".ls-admin-wrapper")) {
        setAdminOpen(false);
      }
    };

    document.addEventListener("click", closeDropdown);

    return () => {
      document.removeEventListener("click", closeDropdown);
    };
  }, []);

  const adminName =
    adminDetails.name ||
    adminDetails.fullName ||
    currentUser?.displayName ||
    "Admin";

  const adminEmail =
    adminDetails.email ||
    currentUser?.email ||
    "No email available";

  const handleLogout = async () => {
    if (loggingOut) return;

    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    try {
      setLoggingOut(true);
      await signOut(auth);
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      window.alert("Unable to logout. Please try again.");
      setLoggingOut(false);
    }
  };

  return (
    <div className="ls-layout">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .ls-layout {
          display: flex;
          width: 100%;
          min-height: 100vh;
          background: #F8FAFC;
          color: #263445;
          font-family: Arial, sans-serif;
        }

        .ls-sidebar {
          width: 255px;
          min-height: 100vh;
          height: 100vh;
          position: sticky;
          top: 0;
          overflow-y: auto;
          background: #243447;
          color: white;
          padding: 24px 14px;
          flex-shrink: 0;
        }

        .ls-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 4px 10px 27px;
          border-bottom: 1px solid #33466B;
          margin-bottom: 23px;
        }

        .ls-logo-image {
          width: 42px;
          height: 42px;
          object-fit: contain;
        }

        .ls-brand h2 {
          margin: 0;
          font-size: 20px;
        }

        .ls-brand small {
          color: #B8C7E2;
          font-size: 11px;
        }

        .ls-menu-title {
          color: #A8B8D3;
          font-size: 11px;
          padding: 0 12px;
          margin-bottom: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .ls-menu {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .ls-menu a {
          text-decoration: none;
          color: #D7E2F4;
          padding: 11px 12px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          gap: 11px;
          font-size: 13px;
          line-height: 1.4;
        }

        .ls-menu a:hover,
        .ls-menu a.active {
          background: #2563EB;
          color: white;
        }

        .ls-menu-icon {
          width: 20px;
          flex-shrink: 0;
          text-align: center;
        }

        .ls-main {
          flex: 1;
          min-width: 0;
        }

        .ls-header {
          min-height: 70px;
          background: white;
          border-bottom: 1px solid #E2E8F0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 30px;
          gap: 15px;
          position: relative;
          z-index: 20;
        }

        .ls-header strong {
          font-size: 15px;
        }

        .ls-admin-wrapper {
          position: relative;
        }

        .ls-admin-button {
          border: 1px solid transparent;
          background: white;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px 10px;
          border-radius: 8px;
          cursor: pointer;
          color: #263445;
          font-size: 13px;
          max-width: 260px;
        }

        .ls-admin-button:hover {
          background: #F1F5F9;
          border-color: #E2E8F0;
        }

        .ls-avatar {
          background: #DBEAFE;
          color: #1D4ED8;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-weight: bold;
          flex-shrink: 0;
        }

        .ls-admin-button-text {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 3px;
          min-width: 0;
        }

        .ls-admin-button-text strong {
          font-size: 13px;
          max-width: 145px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .ls-admin-button-text small {
          font-size: 11px;
          color: #64748B;
        }

        .ls-admin-arrow {
          color: #64748B;
          font-size: 12px;
        }

        .ls-admin-dropdown {
          position: absolute;
          right: 0;
          top: calc(100% + 12px);
          width: 270px;
          background: white;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          box-shadow: 0 12px 35px rgba(15, 23, 42, 0.15);
          padding: 10px;
          z-index: 100;
        }

        .ls-dropdown-profile {
          padding: 12px;
          border-bottom: 1px solid #E2E8F0;
          margin-bottom: 7px;
          min-width: 0;
        }

        .ls-dropdown-profile strong {
          display: block;
          font-size: 14px;
          margin-bottom: 5px;
          overflow-wrap: anywhere;
        }

        .ls-dropdown-profile small {
          display: block;
          font-size: 12px;
          color: #64748B;
          overflow-wrap: anywhere;
          line-height: 1.5;
        }

        .ls-dropdown-link,
        .ls-dropdown-logout {
          display: flex;
          width: 100%;
          align-items: center;
          gap: 11px;
          padding: 11px 12px;
          border: none;
          border-radius: 7px;
          background: white;
          text-decoration: none;
          color: #334155;
          font-size: 13px;
          text-align: left;
          cursor: pointer;
        }

        .ls-dropdown-link:hover {
          background: #EFF6FF;
          color: #1D4ED8;
        }

        .ls-dropdown-logout {
          color: #DC2626;
        }

        .ls-dropdown-logout:hover {
          background: #FEF2F2;
        }

        .ls-content {
          padding: 27px 30px;
        }

        .ls-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 23px;
        }

        .ls-heading h1 {
          font-size: 25px;
          margin: 0 0 7px;
        }

        .ls-heading p,
        .ls-muted {
          color: #64748B;
          font-size: 13px;
          margin: 0;
          line-height: 1.5;
        }

        .ls-date {
          background: #EFF6FF;
          color: #2563EB;
          border-radius: 5px;
          padding: 9px 13px;
          font-size: 12px;
          white-space: nowrap;
        }

        .ls-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .ls-card {
          background: white;
          border: 1px solid #E2E8F0;
          border-radius: 8px;
          padding: 19px;
          margin-bottom: 18px;
          min-width: 0;
        }

        .ls-stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          color: #64748B;
          font-size: 12px;
        }

        .ls-stat-icon {
          background: #EFF6FF;
          padding: 8px;
          border-radius: 6px;
          font-size: 17px;
          flex-shrink: 0;
        }

        .ls-stat h2 {
          font-size: 28px;
          margin: 14px 0 5px;
        }

        .ls-stat p {
          color: #64748B;
          font-size: 11px;
          margin: 0;
          line-height: 1.5;
        }

        .ls-database {
          margin-top: 22px;
        }

        .ls-database h3 {
          margin: 0 0 8px;
          font-size: 16px;
        }

        .ls-connection {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 20px 0 12px;
          font-size: 13px;
          color: #15803D;
        }

        .ls-connection-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #16A34A;
          flex-shrink: 0;
        }

        .ls-error {
          background: #FEE2E2;
          color: #B91C1C;
          border: 1px solid #FECACA;
          padding: 12px;
          border-radius: 6px;
          margin-bottom: 16px;
          font-size: 13px;
        }

        @media (max-width: 1050px) {
          .ls-sidebar {
            width: 220px;
          }

          .ls-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .ls-layout {
            display: block;
          }

          .ls-sidebar {
            width: 100%;
            height: auto;
            min-height: auto;
          }

          .ls-menu {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .ls-header {
            padding: 10px 15px;
          }

          .ls-header strong {
            font-size: 12px;
          }

          .ls-admin-button-text {
            display: none;
          }

          .ls-content {
            padding: 18px 14px;
          }

          .ls-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .ls-stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <aside className="ls-sidebar">
        <div className="ls-brand">
          <img
            src={lineSafeLogo}
            alt="LineSafe"
            className="ls-logo-image"
          />

          <div>
            <h2>Line Safe</h2>
            <small>Safety Management System</small>
          </div>
        </div>

        <div className="ls-menu-title">Main Menu</div>

        <nav className="ls-menu">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={
                location.pathname.replace(/\/$/, "") === item.path
                  ? "active"
                  : ""
              }
            >
              <span className="ls-menu-icon">{item.icon}</span>
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="ls-main">
        <header className="ls-header">
          <strong>Line Safe / Administration</strong>

          <div className="ls-admin-wrapper">
            <button
              type="button"
              className="ls-admin-button"
              onClick={() => setAdminOpen((previous) => !previous)}
              aria-expanded={adminOpen}
            >
              <span className="ls-avatar">
                {adminName.charAt(0).toUpperCase()}
              </span>

              <span className="ls-admin-button-text">
                <strong>{adminName}</strong>
                <small>Admin Profile</small>
              </span>

              <span className="ls-admin-arrow">
                {adminOpen ? "▲" : "▼"}
              </span>
            </button>

            {adminOpen && (
              <div className="ls-admin-dropdown">
                <div className="ls-dropdown-profile">
                  <strong>{adminName}</strong>
                  <small>{adminEmail}</small>

                  {adminDetails.phone && (
                    <small>{adminDetails.phone}</small>
                  )}
                </div>

                <Link
                  to="/admin/dashboard/settings"
                  className="ls-dropdown-link"
                  onClick={() => setAdminOpen(false)}
                >
                  <span>⚙</span>
                  Settings
                </Link>

                <button
                  type="button"
                  className="ls-dropdown-logout"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  <span>↪</span>
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </header>

        <section className="ls-content">
          {isOverview ? <DashboardOverview /> : <Outlet />}
        </section>
      </main>
    </div>
  );
}
