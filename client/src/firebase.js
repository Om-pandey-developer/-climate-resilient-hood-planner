// client/src/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDgyhIQak_E_5dZX4H31CxzM8MbsecTc8M",
  authDomain: "climate-resilient-hood-app.firebaseapp.com",
  projectId: "climate-resilient-hood-app",
  storageBucket: "climate-resilient-hood-app.firebasestorage.app",
  messagingSenderId: "15826998208",
  appId: "1:15826998208:web:e4ed205e9181f9698fee25",
  measurementId: "G-1R8B98NNMF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize and export the services for other files to use
export const auth = getAuth(app);
export const db = getFirestore(app);