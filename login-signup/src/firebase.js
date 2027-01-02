
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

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
export const storage = getStorage(app);
