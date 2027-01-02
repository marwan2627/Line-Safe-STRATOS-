
import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";
import lineSafeLogo from "./assets/linesafe-logo.png";

const AdminLogin = ({ onBack }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

    } catch (err) {
      console.error("Admin login error:", err);
      setError("Login failed. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-login-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 25px;
          background: linear-gradient(135deg, #eaf2ff, #f8fafc, #e0ecff);
          font-family: Arial, sans-serif;
        }

        .admin-login-card {
          width: 100%;
          max-width: 430px;
          background: white;
          border-radius: 16px;
          padding: 38px 35px;
          box-shadow: 0 12px 40px rgba(30, 64, 175, 0.12);
          border: 1px solid #e2e8f0;
        }

        .admin-login-brand {
          text-align: center;
          margin-bottom: 28px;
        }

        .admin-login-logo {
          width: 85px;
          height: 85px;
          object-fit: contain;
          margin-bottom: 12px;
        }

        .admin-login-brand h1 {
          color: #1e3a5f;
          font-size: 27px;
          margin: 0 0 7px;
        }

        .admin-login-brand p {
          color: #64748b;
          font-size: 13px;
          margin: 0;
        }

        .admin-login-heading {
          text-align: center;
          margin-bottom: 25px;
        }

        .admin-login-heading h2 {
          color: #263445;
          font-size: 21px;
          margin: 0 0 8px;
        }

        .admin-login-heading p {
          color: #64748b;
          font-size: 13px;
          margin: 0;
        }

        .admin-login-field {
          margin-bottom: 18px;
        }

        .admin-login-field label {
          display: block;
          color: #334155;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .admin-login-field input {
          display: block;
          width: 100%;
          height: 46px;
          padding: 0 13px;
          border: 1px solid #cbd5e1;
          border-radius: 7px;
          outline: none;
          font-size: 14px;
          color: #1e293b;
          background: #fff;
        }

        .admin-login-field input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.10);
        }

        .admin-password-wrapper {
          position: relative;
        }

        .admin-password-wrapper input {
          padding-right: 65px;
        }

        .admin-show-password {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #2563eb;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }

        .admin-login-error {
          padding: 11px;
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
          border-radius: 6px;
          font-size: 12px;
          margin-bottom: 16px;
          line-height: 1.5;
        }

        .admin-login-submit {
          width: 100%;
          height: 47px;
          border: none;
          border-radius: 7px;
          background: #2563eb;
          color: white;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 5px;
        }

        .admin-login-submit:hover {
          background: #1d4ed8;
        }

        .admin-login-submit:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }

        .admin-login-back {
          display: block;
          width: 100%;
          border: none;
          background: transparent;
          color: #475569;
          font-size: 13px;
          cursor: pointer;
          margin-top: 20px;
          padding: 9px;
        }

        .admin-login-back:hover {
          color: #2563eb;
        }

        .admin-login-footer {
          text-align: center;
          margin-top: 27px;
          color: #94a3b8;
          font-size: 11px;
        }

        @media (max-width: 480px) {
          .admin-login-card {
            padding: 28px 20px;
          }
        }
      `}</style>

      <div className="admin-login-card">

        <div className="admin-login-brand">
          <img
            src={lineSafeLogo}
            alt="Line Safe Logo"
            className="admin-login-logo"
          />

          <h1>Line Safe</h1>
          <p>Safety Management System</p>
        </div>

        <div className="admin-login-heading">
          <h2>Administrator Login</h2>
          <p>Sign in to access the administration panel.</p>
        </div>

        <form onSubmit={handleLogin}>

          <div className="admin-login-field">
            <label htmlFor="admin-email">Email Address</label>

            <input
              id="admin-email"
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password">Password</label>

            <div className="admin-password-wrapper">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <div className="admin-login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login as Administrator"}
          </button>

        </form>

        <button
          type="button"
          className="admin-login-back"
          onClick={onBack}
        >
          ← Back to Portal Selection
        </button>

        <div className="admin-login-footer">
          © 2027 Line Safe | All Rights Reserved
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;
