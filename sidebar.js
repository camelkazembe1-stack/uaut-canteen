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


// Shared responsive sidebar. Firebase exports above remain the single source of truth.
export function renderSidebar() {
  if (document.getElementById("uaut-sidebar")) return;
  const style = document.createElement("style");
  style.textContent = `
    .uaut-sidebar{position:fixed;z-index:1000;inset:0 auto 0 0;width:248px;padding:26px 18px;background:#173b2b;color:#fff;display:flex;flex-direction:column;box-shadow:8px 0 28px rgba(10,35,22,.12)}
    .uaut-brand{font-size:21px;font-weight:800;letter-spacing:.4px;padding:5px 10px 28px}
    .uaut-nav{display:grid;gap:8px}.uaut-nav a{display:flex;align-items:center;gap:13px;padding:13px 14px;border-radius:12px;color:#e8f3eb;text-decoration:none;font-weight:650;transition:background .18s}.uaut-nav a:hover,.uaut-nav a[aria-current=page]{background:#2b6045;color:#fff}
    .uaut-nav .uaut-icon{width:22px;text-align:center;font-size:18px}.uaut-sidebar-foot{margin-top:auto;padding:12px 10px;color:#b9d0c0;font-size:12px}
    .uaut-mobilebar{display:none}
    @media(max-width:760px){.uaut-sidebar{inset:auto 0 0;width:100%;height:70px;padding:7px 8px calc(7px + env(safe-area-inset-bottom));box-shadow:0 -5px 22px rgba(10,35,22,.14)}.uaut-brand,.uaut-sidebar-foot{display:none}.uaut-nav{height:100%;display:flex;justify-content:space-around;align-items:center;gap:4px}.uaut-nav a{flex:1;min-width:0;justify-content:center;flex-direction:column;gap:3px;padding:5px 2px;font-size:11px}.uaut-nav .uaut-icon{font-size:19px;width:auto}body{padding-bottom:82px!important}}
    @media(min-width:761px){body{margin-left:248px!important;width:calc(100% - 248px)!important}}
  `;
  document.head.appendChild(style);
  const aside=document.createElement("aside");
  aside.className="uaut-sidebar";aside.id="uaut-sidebar";
  aside.innerHTML='<div class="uaut-brand">UAUT CANTEEN</div><nav class="uaut-nav" aria-label="Main navigation"><a href="/" data-route="/"><span class="uaut-icon">⌂</span><span>Home</span></a><a href="/menu" data-route="/menu"><span class="uaut-icon">☷</span><span>Menu</span></a></nav><div class="uaut-sidebar-foot">Fresh food · Friendly service</div>';
  document.body.appendChild(aside);
  aside.querySelectorAll("a[data-route]").forEach(link=>link.addEventListener("click",event=>{
    event.preventDefault();const target=link.dataset.route;
    if(window.parent!==window){window.parent.postMessage({type:"UAUT_NAV",target},location.origin);}
    else location.href=target;
  }));
  const current=location.pathname.includes("/menu/")?"/menu":"/";
  aside.querySelector('[data-route="'+current+'"]')?.setAttribute("aria-current","page");
}
