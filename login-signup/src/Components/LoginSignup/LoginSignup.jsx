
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
} from "firebase/auth";

import { auth, db } from "../../firebase";

import {
    doc,
    setDoc,
    serverTimestamp
} from "firebase/firestore";

const LoginSignup = ({ onLogin }) => {
    const [action, setAction] = useState("Login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const validateField = (field, value) => {
        let message = "";

        if (field === "name" && action === "Sign Up" && value.trim() === "") {
            message = "Please enter your full name.";
        }

        if (field === "email" && value.trim() !== "") {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(value.trim())) {
                message = "Please enter a valid email address.";
            }
        }

        if (field === "password" && action === "Sign Up" && value !== "" && value.length < 8) {
            message = "Password must contain at least 8 characters.";
        }

        setError(message);
    };

    const handleSubmit = async () => {
        if (!email.trim() || !password.trim()) {
            setError("Please enter your email and password.");
            return;
        }

        if (action === "Sign Up" && !name.trim()) {
            setError("Please enter your full name.");
            return;
        }

        try {
            setError("");

            if (action === "Sign Up") {
                const credential = await createUserWithEmailAndPassword(
                    auth,
                    email.trim(),
                    password
                );

                await updateProfile(credential.user, {
                    displayName: name.trim()
                });

                await setDoc(doc(db, "workers", credential.user.uid), {
                    uid: credential.user.uid,
                    name: name.trim(),
                    email: email.trim(),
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

        } catch (error) {
            console.error("Firebase error:", error);

            if (error.code === "auth/email-already-in-use") {
                setError("This email is already registered. Please log in.");
            } else if (error.code === "auth/invalid-email") {
                setError("Please enter a valid email address.");
            } else if (
                error.code === "auth/invalid-credential" ||
                error.code === "auth/user-not-found" ||
                error.code === "auth/wrong-password"
            ) {
                setError("Incorrect email or password.");
            } else if (error.code === "auth/weak-password") {
                setError("Please choose a stronger password.");
            } else if (error.code === "permission-denied") {
                setError("Database access denied. Please check Firestore rules.");
            } else {
                setError("Something went wrong. Please try again.");
            }
        }
    };

    return (
        <div className='login-container'>
            <div className="header">
                <img src={linesafeLogo} alt="LineSafe Logo" className="linesafe-logo" />
                <div className="text">{action}</div>
                <div className="underline"></div>
            </div>

            <div className="inputs">
                {action === "Login" ? <div></div> :
                    <div className="input">
                        <img src={user_icon} alt="" />
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                validateField("name", e.target.value);
                            }}
                        />
                    </div>
                }

                <div className="input">
                    <img src={email_icon} alt="" />
                    <input
                        type="email"
                        placeholder="Email Id"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            validateField("email", e.target.value);
                        }}
                    />
                </div>

                <div className="input">
                    <img src={password_icon} alt="" />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            validateField("password", e.target.value);
                        }}
                    />
                </div>
            </div>

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {action === "Sign Up" ? <div></div> :
                <div className="forgot-password">
                    Forgot Password? <span>Click Here!</span>
                </div>
            }

            <div className="submit-container">
                <div
                    className={action === "Login" ? "submit gray" : "submit"}
                    onClick={() => {
                        if (action === "Sign Up") {
                            handleSubmit();
                        } else {
                            setAction("Sign Up");
                            setError("");
                        }
                    }}
                >
                    Sign Up
                </div>

                <div
                    className={action === "Sign Up" ? "submit gray" : "submit"}
                    onClick={() => {
                        if (action === "Login") {
                            handleSubmit();
                        } else {
                            setAction("Login");
                            setError("");
                        }
                    }}
                >
                    Login
                </div>
            </div>
        </div>
    );
};

export default LoginSignup;
