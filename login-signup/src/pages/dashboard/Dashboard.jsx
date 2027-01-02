
import React from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import lineSafeLogo from "../../assets/linesafe-logo.png";

const menuItems = [
  { name: "Dashboard", icon: "▦", path: "/admin/dashboard" },
  { name: "Worker Management", icon: "👷", path: "/admin/dashboard/workers" },
  { name: "Team Management", icon: "👥", path: "/admin/dashboard/teams" },
  { name: "Transmission Lines", icon: "⚡", path: "/admin/dashboard/lines" },
  { name: "Inspection Assignments", icon: "📋", path: "/admin/dashboard/assignments" },
  { name: "Inspection Reports", icon: "📄", path: "/admin/dashboard/reports" },
  { name: "Engineer Management", icon: "🧑‍💻", path: "/admin/dashboard/engineers" },
  { name: "Emergency Management", icon: "🚨", path: "/admin/dashboard/emergency" },
  { name: "Notifications", icon: "🔔", path: "/admin/dashboard/notifications" },
  { name: "Monitoring & Reports", icon: "📊", path: "/admin/dashboard/monitoring" },
  { name: "Settings", icon: "⚙", path: "/admin/dashboard/settings" },
];

const stats = [
  { title: "Total Workers", value: "48", detail: "Registered workers", icon: "👷" },
  { title: "Total Teams", value: "12", detail: "Active teams", icon: "👥" },
  { title: "Transmission Lines", value: "36", detail: "Registered lines", icon: "⚡" },
  { title: "Pending Assignments", value: "08", detail: "Awaiting completion", icon: "📋" },
  { title: "Inspection Reports", value: "124", detail: "Reports submitted", icon: "📄" },
  { title: "Pending Reviews", value: "15", detail: "Awaiting engineer review", icon: "📝" },
  { title: "High Risk Cases", value: "04", detail: "Require attention", icon: "⚠️" },
  { title: "Emergency Alerts", value: "02", detail: "Sample SOS alerts", icon: "🚨" },
];

const activities = [
  { title: "Inspection report submitted", detail: "Team Alpha · Transmission Line 01", time: "10:30 AM" },
  { title: "New worker registered", detail: "Worker registration", time: "09:45 AM" },
  { title: "Inspection assignment created", detail: "Team Bravo · Line 04", time: "09:15 AM" },
  { title: "Risk report submitted", detail: "Transmission Line 08", time: "Yesterday" },
];

const lines = [
  { name: "Transmission Line 01", location: "Zone A", status: "Normal" },
  { name: "Transmission Line 02", location: "Zone B", status: "Under Inspection" },
  { name: "Transmission Line 03", location: "Zone C", status: "High Risk" },
  { name: "Transmission Line 04", location: "Zone D", status: "Normal" },
];

const risks = [
  { label: "Low Risk", value: 65, color: "#16A34A" },
  { label: "Medium Risk", value: 25, color: "#EAB308" },
  { label: "High Risk", value: 10, color: "#DC2626" },
];

function DashboardOverview() {
  const weeklyActivity = [45, 70, 55, 85, 62, 95, 75];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <>
      <div className="ls-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome to the LineSafe administration panel.</p>
        </div>
        <span className="ls-date">Admin Dashboard</span>
      </div>

      <div className="ls-stats">
        {stats.map((item) => (
          <div className="ls-card ls-stat" key={item.title}>
            <div className="ls-stat-top">
              <span>{item.title}</span>
              <span className="ls-stat-icon">{item.icon}</span>
            </div>
            <h2>{item.value}</h2>
            <p>{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="ls-charts">
        <div className="ls-card">
          <h3>Inspection Activity</h3>
          <p className="ls-muted">Weekly inspection overview</p>

          <div className="ls-bar-chart">
            {weeklyActivity.map((height, i) => (
              <div className="ls-bar-column" key={days[i]}>
                <div
                  className="ls-bar"
                  style={{ height: height + "%" }}
                ></div>
                <small>{days[i]}</small>
              </div>
            ))}
          </div>

          <p className="ls-chart-note">Illustrative dashboard data</p>
        </div>

        <div className="ls-card">
          <h3>Risk Distribution</h3>
          <p className="ls-muted">Overview of reported risk levels</p>

          {risks.map((risk) => (
            <div className="ls-risk" key={risk.label}>
              <div className="ls-risk-label">
                <span>{risk.label}</span>
                <strong>{risk.value}%</strong>
              </div>

              <div className="ls-track">
                <div
                  className="ls-progress"
                  style={{
                    width: risk.value + "%",
                    background: risk.color,
                  }}
                ></div>
              </div>
            </div>
          ))}

          <p className="ls-chart-note">Illustrative dashboard data</p>
        </div>
      </div>

      <div className="ls-bottom">
        <div className="ls-card">
          <h3>Recent Activities</h3>
          <p className="ls-muted">Latest system activities</p>

          {activities.map((activity, i) => (
            <div className="ls-activity" key={i}>
              <span className="ls-activity-dot"></span>
              <div>
                <strong>{activity.title}</strong>
                <p>{activity.detail}</p>
              </div>
              <small>{activity.time}</small>
            </div>
          ))}
        </div>

        <div className="ls-card">
          <h3>Transmission Line Status</h3>
          <p className="ls-muted">Sample line status overview</p>

          {lines.map((line) => (
            <div className="ls-line" key={line.name}>
              <div>
                <strong>{line.name}</strong>
                <p>{line.location}</p>
              </div>

              <span
                className={
                  "ls-status " +
                  line.status.toLowerCase().replace(/\s+/g, "-")
                }
              >
                {line.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="ls-card ls-alert">
        <h3>Emergency Alerts</h3>
        <p className="ls-muted">Sample emergency notifications</p>

        <div className="ls-alert-row">
          <span>🚨 SOS Alert #001</span>
          <strong>Requires attention</strong>
        </div>

        <div className="ls-alert-row">
          <span>🚨 SOS Alert #002</span>
          <strong>Requires attention</strong>
        </div>
      </div>
    </>
  );
}

export default function Dashboard({ onLogout }) {
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);

      if (onLogout) {
        onLogout();
      }
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    }
  };

  const isOverview =
    location.pathname.replace(/\/$/, "") === "/admin/dashboard";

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

        .ls-logo {
          width: 42px;
          height: 42px;
          flex-shrink: 0;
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
        }

        .ls-menu a:hover,
        .ls-menu a.active {
          background: #2563EB;
          color: white;
        }

        .ls-menu-icon {
          width: 20px;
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
          padding: 15px 28px;
          gap: 15px;
        }

        .ls-header h2 {
          margin: 0;
          font-size: 18px;
        }

        .ls-header span {
          color: #64748B;
          font-size: 13px;
        }

        .ls-logout {
          border: 0;
          border-radius: 6px;
          background: #DC2626;
          color: white;
          padding: 10px 18px;
          cursor: pointer;
        }

        .ls-logout:hover {
          background: #B91C1C;
        }

        .ls-content {
          padding: 28px;
          max-width: 1600px;
          margin: auto;
        }

        .ls-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 24px;
        }

        .ls-heading h1 {
          margin: 0 0 7px;
          font-size: 27px;
        }

        .ls-heading p,
        .ls-muted {
          color: #64748B;
          margin: 0;
          font-size: 13px;
        }

        .ls-date {
          color: #2563EB;
          font-size: 13px;
          font-weight: bold;
        }

        .ls-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 17px;
          margin-bottom: 20px;
        }

        .ls-card {
          background: white;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(15, 23, 42, .035);
          min-width: 0;
        }

        .ls-stat-top {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          color: #64748B;
          font-size: 12px;
        }

        .ls-stat-icon {
          font-size: 21px;
        }

        .ls-stat h2 {
          margin: 15px 0 5px;
          font-size: 28px;
          color: #1E293B;
        }

        .ls-stat p {
          margin: 0;
          color: #94A3B8;
          font-size: 11px;
        }

        .ls-charts,
        .ls-bottom {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }

        .ls-card h3 {
          margin: 0 0 8px;
          font-size: 16px;
        }

        .ls-bar-chart {
          height: 190px;
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          gap: 12px;
          padding: 20px 5px 5px;
          margin-top: 10px;
          border-bottom: 1px solid #E2E8F0;
        }

        .ls-bar-column {
          height: 100%;
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
        }

        .ls-bar {
          width: 65%;
          min-height: 4px;
          background: #2563EB;
          border-radius: 5px 5px 0 0;
        }

        .ls-bar-column small {
          color: #64748B;
          font-size: 10px;
        }

        .ls-chart-note {
          color: #94A3B8;
          font-size: 10px;
          margin-top: 15px;
        }

        .ls-risk {
          margin-top: 22px;
        }

        .ls-risk-label {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          margin-bottom: 8px;
        }

        .ls-track {
          height: 9px;
          background: #E2E8F0;
          border-radius: 10px;
          overflow: hidden;
        }

        .ls-progress {
          height: 100%;
          border-radius: 10px;
        }

        .ls-activity {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px 0;
          border-bottom: 1px solid #F1F5F9;
        }

        .ls-activity:last-child {
          border-bottom: none;
        }

        .ls-activity-dot {
          width: 9px;
          height: 9px;
          margin-top: 5px;
          border-radius: 50%;
          background: #2563EB;
          flex-shrink: 0;
        }

        .ls-activity strong,
        .ls-line strong {
          font-size: 12px;
        }

        .ls-activity p,
        .ls-line p {
          margin: 5px 0 0;
          color: #94A3B8;
          font-size: 11px;
        }

        .ls-activity small {
          margin-left: auto;
          color: #94A3B8;
          font-size: 10px;
          white-space: nowrap;
        }

        .ls-line {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 15px 0;
          border-bottom: 1px solid #F1F5F9;
        }

        .ls-line:last-child {
          border-bottom: none;
        }

        .ls-status {
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 10px;
          white-space: nowrap;
        }

        .ls-status.normal {
          color: #15803D;
          background: #DCFCE7;
        }

        .ls-status.under-inspection {
          color: #A16207;
          background: #FEF9C3;
        }

        .ls-status.high-risk {
          color: #B91C1C;
          background: #FEE2E2;
        }

        .ls-alert {
          margin-bottom: 20px;
        }

        .ls-alert-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 15px 0;
          border-bottom: 1px solid #F1F5F9;
          font-size: 12px;
        }

        .ls-alert-row:last-child {
          border-bottom: none;
        }

        .ls-alert-row strong {
          color: #DC2626;
          font-size: 11px;
        }

        @media (max-width: 1100px) {
          .ls-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 800px) {
          .ls-sidebar {
            width: 210px;
          }

          .ls-content {
            padding: 20px;
          }

          .ls-charts,
          .ls-bottom {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .ls-layout {
            flex-direction: column;
          }

          .ls-sidebar {
            width: 100%;
            height: auto;
            min-height: auto;
            position: relative;
          }

          .ls-menu {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .ls-header {
            padding: 15px;
          }

          .ls-content {
            padding: 15px;
          }

          .ls-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .ls-heading h1 {
            font-size: 23px;
          }

          .ls-stats {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .ls-card {
            padding: 15px;
          }

          .ls-stat h2 {
            font-size: 24px;
          }

          .ls-stat-top {
            font-size: 11px;
          }

          .ls-alert-row {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (max-width: 380px) {
          .ls-stats {
            grid-template-columns: 1fr;
          }

          .ls-menu {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <aside className="ls-sidebar">
        <div className="ls-brand">
          <div className="ls-logo">
            <img
              src={lineSafeLogo}
              alt="LineSafe Logo"
              className="ls-logo-image"
            />
          </div>

          <div>
            <h2>LineSafe</h2>
            <small>Admin Control Panel</small>
          </div>
        </div>

        <div className="ls-menu-title">Main Menu</div>

        <nav className="ls-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin/dashboard"}
            >
              <span className="ls-menu-icon">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="ls-main">
        <header className="ls-header">
          <div>
            <h2>LineSafe Administration</h2>
            <span>Worker and transmission line management</span>
          </div>

          <button className="ls-logout" onClick={handleLogout}>
            Logout
          </button>
        </header>

        <section className="ls-content">
          {isOverview ? <DashboardOverview /> : <Outlet />}
        </section>
      </main>
    </div>
  );
}
