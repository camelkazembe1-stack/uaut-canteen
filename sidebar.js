// UAUT Canteen shared Firebase services.
// Browser Firebase configuration is public client configuration, not a server secret.
// Enable Anonymous Authentication and create a Cloud Firestore database in Firebase Console.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInAnonymously, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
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
export const db = getFirestore(app);
export const analytics = isSupported().then((supported) => supported ? getAnalytics(app) : null);

export { onAuthStateChanged, signInAnonymously, signOut };

export async function saveCustomerProfile(name, phone) {
  let user = auth.currentUser;
  if (!user) user = (await signInAnonymously(auth)).user;
  await setDoc(doc(db, "canteenCustomers", user.uid), {
    uid: user.uid,
    name: name.trim(),
    phone: phone.trim(),
    createdAt: serverTimestamp()
  }, { merge: true });
  return { uid: user.uid, name: name.trim(), phone: phone.trim() };
}

export async function getCustomerProfile(user) {
  if (!user) return null;
  const snapshot = await getDoc(doc(db, "canteenCustomers", user.uid));
  return snapshot.exists() ? snapshot.data() : null;
}
