import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// Replace these placeholder values with your Firebase Web App config
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC_k6m2H1DPalrwUgT_eURlPhFu5mqWFIQ",
  authDomain: "linesafe.firebaseapp.com",
  projectId: "linesafe",
  storageBucket: "linesafe.firebasestorage.app",
  messagingSenderId: "1091479463566",
  appId: "1:1091479463566:web:94751eaa008c3600b44bdf",
  measurementId: "G-7SVWEY5LTY"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);