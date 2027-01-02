
import linesafeLogo from '../Assets/linesafe-logo.png';
import React, { useState } from 'react';
import './LoginSignup.css';

import user_icon from '../Assets/person.png';
import email_icon from '../Assets/email.png';
import password_icon from '../Assets/password.png';

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';

import { auth, db } from '../../firebase';

import {
  doc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';

const LoginSignup = ({ onLogin }) => {
  const [action, setAction] = useState('Login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (action === 'Sign Up') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }

      if (!/^[0-9]{10}$/.test(phone.trim())) {
        setError('Please enter a valid 10-digit phone number.');
        return;
      }

      if (password.length < 8) {
        setError('Password must contain at least 8 characters.');
        return;
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      if (action === 'Sign Up') {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        await updateProfile(credential.user, {
          displayName: name.trim()
        });

        await setDoc(doc(db, 'workers', credential.user.uid), {
          uid: credential.user.uid,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          employeeId: '',
          team: '',
          status: 'Active',
          createdAt: serverTimestamp()
        });

      } else {
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      }

      onLogin();

    } catch (err) {
      console.error('Firebase error:', err);

      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please log in.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password'
      ) {
        setError('Incorrect email or password.');
      } else if (err.code === 'auth/weak-password') {
        setError('Please choose a stronger password.');
      } else if (err.code === 'permission-denied') {
        setError('Database access denied. Please check Firestore rules.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const switchAction = (nextAction) => {
    setAction(nextAction);
    setError('');
  };

  return (
    <div className="login-container">
      <div className="header">
        <img
          src={linesafeLogo}
          alt="LineSafe Logo"
          className="linesafe-logo"
        />

        <div className="text">{action}</div>
        <div className="underline"></div>
      </div>

      <div className="inputs">
        {action === 'Sign Up' && (
          <>
            <div className="input">
              <img src={user_icon} alt="" />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

            <div className="input">
              <span className="phone-symbol">+91</span>
              <input
                type="tel"
                placeholder="10-digit Phone Number"
                value={phone}
                maxLength={10}
                onChange={e =>
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
              />
            </div>
          </>
        )}

        <div className="input">
          <img src={email_icon} alt="" />
          <input
            type="email"
            placeholder="Email Id"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>

        <div className="input">
          <img src={password_icon} alt="" />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {action === 'Login' && (
        <div className="forgot-password">
          Forgot Password? <span>Contact your administrator.</span>
        </div>
      )}

      <div className="submit-container">
        <button
          type="button"
          className={`submit ${action === 'Login' ? 'gray' : ''}`}
          onClick={() =>
            action === 'Sign Up'
              ? handleSubmit()
              : switchAction('Sign Up')
          }
          disabled={loading}
        >
          {loading && action === 'Sign Up' ? 'Please wait...' : 'Sign Up'}
        </button>

        <button
          type="button"
          className={`submit ${action === 'Sign Up' ? 'gray' : ''}`}
          onClick={() =>
            action === 'Login'
              ? handleSubmit()
              : switchAction('Login')
          }
          disabled={loading}
        >
          {loading && action === 'Login' ? 'Please wait...' : 'Login'}
        </button>
      </div>
    </div>
  );
};

export default LoginSignup;
