// UAUT Canteen shared Firebase services.
// Browser Firebase configuration is public client configuration, not a server secret.
// Enable Anonymous Authentication and create a Cloud Firestore database in Firebase Console.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInAnonymously, signOut, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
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
// Keep the anonymous Firebase login and customer profile active across refreshes and browser restarts.
await setPersistence(auth, browserLocalPersistence);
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


// Shared navigation used by every page.
export function renderSidebar() {
  if (document.getElementById("uaut-sidebar")) return;

  const style = document.createElement("style");
  style.id = "uaut-sidebar-style";
  style.textContent = `
    html, body { background: transparent !important; }
    body { position: relative; isolation: isolate; }
    body::before {
      content: ""; position: fixed; inset: 0; z-index: -1;
      background-image: url("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRhvX84RPisarTOC0z60C3owPJSnILSrTXGDIwsbz8LA&s=10");
      background-position: center; background-size: cover; background-repeat: no-repeat;
    }
    .uaut-sidebar {
      position: fixed; z-index: 1101; inset: 0 auto 0 0; width: 250px;
      display: flex; flex-direction: column; padding: 76px 18px 28px;
      color: #fff; background: #173b2b; box-shadow: 8px 0 28px rgba(10,35,22,.12);
      font-family: Arial, Helvetica, sans-serif;
      transform: translateX(0); transition: transform .25s ease;
    }
    .uaut-menu-toggle {
      position: fixed; z-index: 1103; top: 14px; left: 14px;
      width: 46px; height: 46px; display: grid; place-items: center;
      border: 0; border-radius: 11px; background: #173b2b; color: #fff;
      box-shadow: 0 3px 12px rgba(0,0,0,.2); cursor: pointer;
      font-size: 25px; line-height: 1;
    }
    .uaut-menu-toggle:hover { background: #24583f; }
    .uaut-sidebar-backdrop {
      position: fixed; z-index: 1100; inset: 0; border: 0;
      background: rgba(0,0,0,.38); opacity: 1; visibility: visible;
    }
    .uaut-sidebar-backdrop[hidden] { display: none; }
    body.uaut-sidebar-closed .uaut-sidebar { transform: translateX(-105%); }
    body.uaut-sidebar-closed .uaut-sidebar-backdrop { opacity: 0; visibility: hidden; }
    body.uaut-sidebar-closed { margin-left: 0 !important; width: 100% !important; }
    .uaut-brand { padding: 5px 10px 30px; font-size: 21px; font-weight: 800; letter-spacing: .4px; }
    .uaut-nav { display: grid; gap: 9px; }
    .uaut-nav a {
      display: flex; align-items: center; gap: 13px; padding: 14px;
      border-radius: 12px; color: #e8f3eb; text-decoration: none; font-weight: 700;
    }
    .uaut-nav a:hover, .uaut-nav a[aria-current="page"] { background: #2b6045; color: #fff; }
    .uaut-icon { width: 23px; text-align: center; font-size: 19px; }
    .uaut-sidebar-foot { margin-top: auto; padding: 12px 10px; color: #b9d0c0; font-size: 12px; }
    @media (min-width: 761px) {
      body { margin-left: 250px !important; width: calc(100% - 250px) !important; }
      body.uaut-sidebar-closed { margin-left: 0 !important; width: 100% !important; }
    }
    @media (max-width: 760px) {
      .uaut-sidebar { width: min(290px, 84vw); padding: 78px 16px 24px; }
      .uaut-brand { padding: 8px 10px 30px; }
      .uaut-nav { display: grid; gap: 9px; }
      .uaut-nav a { justify-content: flex-start; flex-direction: row; padding: 14px; font-size: 14px; }
      .uaut-icon { width: 23px; font-size: 20px; }
      body { margin-left: 0 !important; width: 100% !important; padding-bottom: 24px !important; overflow-y: auto !important; }
      body.uaut-sidebar-closed .uaut-sidebar { transform: translateX(-105%); }
    }

    /* Shared responsive layout for every page */
    #uaut-page-view { width: 100%; min-width: 0; max-width: 100%; }
    #uaut-page-view *, #uaut-page-view *::before, #uaut-page-view *::after { box-sizing: border-box; }
    #uaut-page-view img, #uaut-page-view video, #uaut-page-view iframe { max-width: 100%; }
    #uaut-page-view input, #uaut-page-view select, #uaut-page-view textarea { max-width: 100%; min-width: 0; }
    #uaut-page-view button, #uaut-page-view input[type="submit"], #uaut-page-view input[type="button"] {
      max-width: 100%; min-height: 42px; white-space: normal; overflow-wrap: anywhere;
      touch-action: manipulation; cursor: pointer;
    }
    @media (max-width: 760px) {
      #uaut-page-view { padding: 0; }
      #uaut-page-view main, #uaut-page-view section, #uaut-page-view article, #uaut-page-view form {
        min-width: 0; max-width: 100%;
      }
      #uaut-page-view main { width: 100%; margin: 16px auto 0; }
      #uaut-page-view button, #uaut-page-view input[type="submit"], #uaut-page-view input[type="button"] {
        min-height: 44px; padding: 10px 12px; font-size: 16px;
      }
      #uaut-page-view input, #uaut-page-view select, #uaut-page-view textarea { width: 100%; font-size: 16px; }
      #uaut-page-view table { display: block; max-width: 100%; overflow-x: auto; }
    }
    @media (max-width: 420px) {
      #uaut-page-view main { padding: 14px 12px; border-radius: 12px; }
      #uaut-page-view button, #uaut-page-view input[type="submit"], #uaut-page-view input[type="button"] {
        width: 100%;
      }
    }
  `;
  document.head.appendChild(style);

  const sidebar = document.createElement("aside");
  sidebar.id = "uaut-sidebar";
  sidebar.className = "uaut-sidebar";
  sidebar.innerHTML = `
    <div class="uaut-brand">UAUT CANTEEN</div>
    <nav class="uaut-nav" aria-label="Main navigation">
      <a href="/index.html" data-page="home"><span class="uaut-icon" aria-hidden="true">⌂</span><span>Home</span></a>
      <a href="/menu/1.html" data-page="menu"><span class="uaut-icon" aria-hidden="true">☷</span><span>Menu</span></a>
    </nav>
    <div class="uaut-sidebar-foot">Fresh food · Friendly service</div>
  `;
  document.body.appendChild(sidebar);

  const menuToggle = document.createElement("button");
  menuToggle.type = "button";
  menuToggle.className = "uaut-menu-toggle";
  menuToggle.setAttribute("aria-label", "Close navigation menu");
  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.textContent = "☰";
  document.body.appendChild(menuToggle);

  const backdrop = document.createElement("button");
  backdrop.type = "button";
  backdrop.className = "uaut-sidebar-backdrop";
  backdrop.setAttribute("aria-label", "Close navigation menu");
  document.body.appendChild(backdrop);

  function setSidebarOpen(open) {
    document.body.classList.toggle("uaut-sidebar-closed", !open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    menuToggle.textContent = open ? "×" : "☰";
    backdrop.hidden = !open || window.matchMedia("(min-width: 761px)").matches;
  }
  menuToggle.addEventListener("click", () => {
    setSidebarOpen(document.body.classList.contains("uaut-sidebar-closed"));
  });
  backdrop.addEventListener("click", () => setSidebarOpen(false));
  // Keep desktop navigation expanded; start mobile with the drawer closed.
  setSidebarOpen(window.matchMedia("(min-width: 761px)").matches);
  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 761px)").matches &&
        document.body.classList.contains("uaut-sidebar-closed")) setSidebarOpen(true);
  });

  // Switch internal pages in-place: no full-page refresh and no loading screen.
  const view = document.createElement("div");
  view.id = "uaut-page-view";
  const homeNodes = Array.from(document.body.childNodes).filter((node) => node !== sidebar && node !== style);
  homeNodes.forEach((node) => view.appendChild(node));
  document.body.appendChild(view);

  let currentPath = location.pathname + location.search;
  let activeStyle = null;
  let navigationTask = Promise.resolve();

  async function openPage(path, updateHistory = true) {
    const target = new URL(path, location.href);
    if (target.origin !== location.origin) return;
    if (target.pathname === new URL(currentPath, location.href).pathname) return;

    navigationTask = navigationTask.then(async () => {
      try {
        const response = await fetch(target.href, { credentials: "same-origin" });
        if (!response.ok) throw new Error("Page could not be opened.");
        const html = await response.text();
        const parsed = new DOMParser().parseFromString(html, "text/html");

        // Keep the original homepage DOM and its working Firebase login handlers.
        if (target.pathname.endsWith("/index.html") || target.pathname === "/") {
          view.replaceChildren(...homeNodes);
          if (activeStyle) { activeStyle.remove(); activeStyle = null; }
        } else {
          const nextStyle = parsed.querySelector('link[rel="stylesheet"]');
          if (activeStyle) activeStyle.remove();
          activeStyle = null;
          if (nextStyle) {
            activeStyle = document.createElement("link");
            activeStyle.rel = "stylesheet";
            activeStyle.href = new URL(nextStyle.getAttribute("href"), target).href;
            document.head.appendChild(activeStyle);
          }

          const nodes = Array.from(parsed.body.childNodes).filter((node) =>
            !(node.nodeType === Node.ELEMENT_NODE && node.tagName === "SCRIPT")
          );
          view.replaceChildren(...nodes.map((node) => document.importNode(node, true)));

          const moduleScript = parsed.querySelector('script[type="module"][src]');
          if (moduleScript) {
            const moduleUrl = new URL(moduleScript.getAttribute("src"), target).href;
            await import(moduleUrl);
          }
        }

        currentPath = target.pathname + target.search;
        if (updateHistory) history.pushState({ path: currentPath }, "", target.href);
        sidebar.querySelectorAll("[data-page]").forEach((link) => {
          const linkUrl = new URL(link.href, location.href);
          const isMenu = linkUrl.pathname.includes("/menu/");
          const pageIsMenu = target.pathname.includes("/menu/");
          if (isMenu === pageIsMenu) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        });
        document.title = parsed.title || "UAUT Canteen";
        window.scrollTo(0, 0);
      } catch (error) {
        console.error("UAUT navigation error:", error);
      }
    });
    return navigationTask;
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target === "_blank" || link.hasAttribute("download")) return;
    const target = new URL(link.href, location.href);
    if (target.origin !== location.origin || !/\\.html?$/i.test(target.pathname)) return;
    event.preventDefault();
    openPage(target.href);
  });

  window.addEventListener("popstate", () => {
    openPage(location.href, false);
  });

  const activePage = location.pathname.includes("/menu/") ? "menu" : "home";
  sidebar.querySelector('[data-page="' + activePage + '"]')?.setAttribute("aria-current", "page");
}
