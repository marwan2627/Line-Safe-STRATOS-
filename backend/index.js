
const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: "http://localhost:3000"
}));
app.use(express.json());

// Initialize Firebase Admin securely
if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    console.error("Firebase service account configuration is missing.");
} else {
    const serviceAccount = JSON.parse(
        process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    );

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

// Check Firebase initialization
const checkFirebase = (req, res, next) => {
    if (admin.apps.length === 0) {
        return res.status(503).json({
            error: "Firebase Admin is not configured."
        });
    }
    next();
};

// Verify Firebase login token
const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Authentication required."
            });
        }

        const token = authHeader.split(" ")[1];
        req.user = await admin.auth().verifyIdToken(token);

        next();
    } catch (error) {
        return res.status(401).json({
            error: "Invalid or expired login session."
        });
    }
};

// Backend status
app.get("/", (req, res) => {
    res.json({
        message: "Line Safe Backend is running successfully!"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        project: "Line Safe"
    });
});

// Verify logged-in user's role
app.get(
    "/api/auth/role",
    checkFirebase,
    verifyToken,
    async (req, res) => {
        res.json({
            uid: req.user.uid,
            role: req.user.role || "worker"
        });
    }
);

// Secure Admin authorization
app.post(
    "/api/auth/admin-access",
    checkFirebase,
    verifyToken,
    async (req, res) => {
        try {
            const { adminCode } = req.body;

            if (
                !process.env.ADMIN_SETUP_CODE ||
                adminCode !== process.env.ADMIN_SETUP_CODE
            ) {
                return res.status(403).json({
                    error: "Invalid Admin Code."
                });
            }

            await admin.auth().setCustomUserClaims(
                req.user.uid,
                { role: "admin" }
            );

            res.json({
                success: true,
                message: "Admin authorization successful."
            });
        } catch (error) {
            console.error("Admin authorization error:", error);

            res.status(500).json({
                error: "Unable to authorize Admin."
            });
        }
    }
);

// Start server
app.listen(PORT, () => {
    console.log(`Line Safe backend running at http://localhost:${PORT}`);
});
