// UAUT Canteen — shared Firebase configuration and initialization.
// Firebase web config is public client configuration, not a server secret.
// Protect the project with Firebase Security Rules and API-key restrictions.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";

export const firebaseConfig = {
  apiKey: "AIzaSyAGYva9Y7VhynSlcclsZYAsAYL4kDExM2U",
  authDomain: "jamal-multisystem-managment.firebaseapp.com",
  projectId: "jamal-multisystem-managment",
  storageBucket: "jamal-multisystem-managment.firebasestorage.app",
  messagingSenderId: "59322369550",
  appId: "1:59322369550:web:aefc7c08b98056fa9d9e5f",
  measurementId: "G-7RFY4ZX0T0"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Analytics is optional and is initialized only where the browser supports it.
export const analytics = isSupported().then((supported) =>
  supported ? getAnalytics(app) : null
);
