import { auth, db, onAuthStateChanged, getCustomerProfile, renderSidebar } from "../sidebar.js";

// Ensure the shared navigation is present even when this page is opened directly.
renderSidebar();
import { addDoc, collection, doc, onSnapshot, query, orderBy, serverTimestamp, updateDoc, runTransaction } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const OWNER_NAME = "kazembe";
const OWNER_PHONE = "0780526437";
const main = document.querySelector("main");
const header = document.querySelector(".menu-header");

main.innerHTML = `
  <div class="menu-intro">
    <h2>Our Menu</h2>
    <p>Explore food and drinks available at UAUT Canteen.</p>
  </div>
  <div id="menuItems" class="menu-items" aria-live="polite"></div>
  <p id="menuMessage" class="menu-message" role="status"></p>
`;

const addButton = document.createElement("button");
addButton.className = "add-menu-button";
addButton.type = "button";
addButton.textContent = "+ Add Menu";
addButton.hidden = true;
header.appendChild(addButton);

const form = document.createElement("form");
form.className = "add-menu-form";
form.hidden = true;
form.innerHTML = `
  <h3>Add a menu item</h3>
  <label>Item name<input name="name" type="text" maxlength="80" required placeholder="e.g. Chips mayai"></label>
  <label>Price (TZS)<input name="price" type="number" min="1" step="1" required placeholder="e.g. 5000"></label>
  <label>Available quantity<input name="quantity" type="number" min="0" step="1" required value="1" placeholder="e.g. 20"></label>
  <label>Description<textarea name="description" rows="3" maxlength="300" placeholder="Describe the item"></textarea></label>
  <div class="menu-form-actions">
    <button type="button" class="cancel-menu-button">Cancel</button>
    <button type="submit" class="save-menu-button">Save item</button>
  </div>
`;
main.insertBefore(form, main.querySelector("#menuItems"));

const itemsBox = document.getElementById("menuItems");
const message = document.getElementById("menuMessage");
const ordersPanel = document.createElement("section");
ordersPanel.className = "owner-orders";
ordersPanel.hidden = true;
ordersPanel.innerHTML = '<h2>Incoming Orders</h2><div class="owner-orders-list" id="ownerOrdersList"></div>';
main.appendChild(ordersPanel);
const ownerOrdersList = ordersPanel.querySelector("#ownerOrdersList");
let ordersUnsubscribe = null;
let currentCustomerProfile = null;

function showMessage(text, error = false) {
  message.textContent = text;
  message.classList.toggle("is-error", error);
}

let menuUnsubscribe = null;
let isCanteenManager = false;

function listenForOwnerOrders() {
  if (ordersUnsubscribe) ordersUnsubscribe();
  ordersPanel.hidden = !isCanteenManager;
  if (!isCanteenManager) return;
  ordersUnsubscribe = onSnapshot(
    query(collection(db, "canteenOrders"), orderBy("createdAt", "desc")),
    (snapshot) => {
      if (snapshot.empty) {
        ownerOrdersList.innerHTML = '<p class="empty-menu">No orders have been submitted yet.</p>';
        return;
      }
      ownerOrdersList.replaceChildren();
      snapshot.forEach((orderDoc) => {
        const order = orderDoc.data();
        const card = document.createElement("article");
        card.className = "owner-order-card";
        const heading = document.createElement("h3");
        heading.textContent = (order.itemName || "Food") + " × " + Number(order.units || 0);
        const customer = document.createElement("p");
        customer.textContent = "Customer: " + (order.customerName || "Unknown") + " · " + (order.customerPhone || "No phone");
        const total = document.createElement("strong");
        total.textContent = "Total: TZS " + Number(order.totalPrice || 0).toLocaleString("en-TZ");
        const status = document.createElement("small");
        status.textContent = "Status: " + (order.status || "New");
        card.append(heading, customer, total, status);

        if ((order.status || "New") === "New") {
          const serveButton = document.createElement("button");
          serveButton.type = "button";
          serveButton.className = "serve-order-button";
          serveButton.textContent = "Serve order";
          serveButton.addEventListener("click", async () => {
            serveButton.disabled = true;
            serveButton.textContent = "Serving...";
            try {
              const orderRef = doc(db, "canteenOrders", orderDoc.id);
              const menuRef = doc(db, "canteenMenu", order.itemId);
              await runTransaction(db, async (transaction) => {
                const latestOrder = await transaction.get(orderRef);
                if (!latestOrder.exists()) throw new Error("This order no longer exists.");
                if ((latestOrder.data().status || "New") !== "New") {
                  throw new Error("This order has already been processed.");
                }
                const orderData = latestOrder.data();
                const servedUnits = Number(orderData.units || 0);
                if (!Number.isInteger(servedUnits) || servedUnits < 1) throw new Error("Invalid order quantity.");

                // New orders are deducted when served. Older orders already reserved
                // their stock at submission, so do not deduct those a second time.
                if (orderData.stockReserved === false) {
                  const latestMenu = await transaction.get(menuRef);
                  if (!latestMenu.exists()) throw new Error("The menu item no longer exists.");
                  const currentStock = Number(latestMenu.data().quantity || 0);
                  if (currentStock < servedUnits) {
                    throw new Error("Not enough stock to serve this order. Available: " + currentStock + ".");
                  }
                  transaction.update(menuRef, {
                    quantity: currentStock - servedUnits,
                    stockUpdatedAt: serverTimestamp(),
                    stockUpdatedBy: auth.currentUser.uid
                  });
                }
                transaction.update(orderRef, {
                  status: "Served",
                  servedAt: serverTimestamp(),
                  servedBy: auth.currentUser.uid
                });
              });
            } catch (error) {
              console.error("Serving order failed:", error);
              showMessage(error.message || "Could not mark this order as served.", true);
              serveButton.disabled = false;
              serveButton.textContent = "Serve order";
            }
          });
          card.appendChild(serveButton);
        }
        ownerOrdersList.appendChild(card);
      });
    },
    (error) => {
      ownerOrdersList.textContent = "Orders could not be loaded. Check Firestore permissions.";
      console.error("Owner orders subscription failed:", error);
    }
  );
}

function loadMenu() {
  if (menuUnsubscribe) menuUnsubscribe();
  itemsBox.innerHTML = "<p>Loading menu...</p>";
  menuUnsubscribe = onSnapshot(
    query(collection(db, "canteenMenu"), orderBy("createdAt", "desc")),
    (snapshot) => {
      if (snapshot.empty) {
        itemsBox.innerHTML = '<div class="empty-menu">No menu items have been added yet.</div>';
        return;
      }
      itemsBox.replaceChildren();
      let visibleCount = 0;
      snapshot.forEach((itemDoc) => {
        const item = itemDoc.data();
        const quantity = Number.isInteger(Number(item.quantity)) ? Number(item.quantity) : 0;
        if (quantity <= 0 && !isCanteenManager) return;
        visibleCount++;
        const card = document.createElement("article");
        card.className = isCanteenManager ? "menu-item-card manager-card" : "menu-item-card";
        // Show a photo when one exists on the Firestore menu item.
        // Supports common field names without changing the Add Menu form.
        const photoUrl = item.photoUrl || item.imageUrl || item.photo || item.image || "";
        if (typeof photoUrl === "string" && photoUrl.trim()) {
          const photo = document.createElement("img");
          photo.className = "menu-item-photo";
          photo.src = photoUrl.trim();
          photo.alt = item.name ? item.name + " photo" : "Menu item photo";
          photo.loading = "lazy";
          photo.addEventListener("error", () => photo.remove(), { once: true });
          card.appendChild(photo);
        }
        const title = document.createElement("h3");
        title.textContent = item.name || "Menu item";
        const description = document.createElement("p");
        description.textContent = item.description || "";
        const price = document.createElement("strong");
        price.textContent = "TZS " + Number(item.price || 0).toLocaleString("en-TZ");
        const stock = document.createElement("small");
        stock.className = "menu-stock";
        stock.textContent = quantity > 0 ? "Available: " + quantity : "Sold out — hidden from customers";
        card.append(title, description, price, stock);
        if (!isCanteenManager) {
          const orderButton = document.createElement("button");
          orderButton.type = "button";
          orderButton.className = "order-food-button";
          orderButton.textContent = "Order";
          const orderForm = document.createElement("form");
          orderForm.className = "food-order-form";
          orderForm.hidden = true;
          orderForm.innerHTML = '<label>Units<input name="units" type="number" min="1" max="' + quantity + '" step="1" value="1" required></label><button type="submit">Submit order</button><button type="button" class="cancel-order-button">Cancel</button>';
          function openOrderForm() {
            if (!auth.currentUser || !currentCustomerProfile) {
              showMessage("Please log in on the home page before placing an order.", true);
              return;
            }
            orderForm.hidden = false;
            orderForm.querySelector("input").focus();
          }
          orderButton.addEventListener("click", openOrderForm);
          // Tapping anywhere on an available food card opens its order controls.
          card.addEventListener("click", (event) => {
            if (event.target.closest("button, input, label, form, a")) return;
            openOrderForm();
          });
          orderForm.querySelector(".cancel-order-button").addEventListener("click", () => {
            orderForm.hidden = true;
          });
          orderForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!auth.currentUser || !currentCustomerProfile) {
              showMessage("Please log in before placing an order.", true);
              return;
            }
            const units = Number(orderForm.elements.units.value);
            if (!Number.isInteger(units) || units < 1 || units > quantity) {
              showMessage("Enter a valid number of units available.", true);
              return;
            }
            const submitOrder = orderForm.querySelector('button[type="submit"]');
            submitOrder.disabled = true;
            submitOrder.textContent = "Submitting...";
            try {
              const orderRef = doc(collection(db, "canteenOrders"));
              await runTransaction(db, async (transaction) => {
                transaction.set(orderRef, {
                  itemId: itemDoc.id,
                  itemName: item.name || "Menu item",
                  unitPrice: Number(item.price || 0),
                  units,
                  totalPrice: Number(item.price || 0) * units,
                  customerUid: auth.currentUser.uid,
                  customerName: currentCustomerProfile.name,
                  customerPhone: currentCustomerProfile.phone,
                  status: "New",
                  stockReserved: false,
                  createdAt: serverTimestamp()
                });
              });
              orderForm.hidden = true;
              showMessage("Order submitted successfully. The canteen owner has received it.");
            } catch (error) {
              console.error("Order submission failed:", error);
              showMessage(error.message || "Could not submit your order. Please try again.", true);
            } finally {
              submitOrder.disabled = false;
              submitOrder.textContent = "Submit order";
            }
          });
          card.append(orderButton, orderForm);
        }
        if (isCanteenManager) {
          const stockForm = document.createElement("form");
          stockForm.className = "stock-update-form";
          stockForm.innerHTML = '<label>Update quantity<input name="quantity" type="number" min="0" step="1" required value="' + quantity + '"></label><button type="submit">Save stock</button>';
          stockForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const nextQuantity = Number(stockForm.elements.quantity.value);
            const saveButton = stockForm.querySelector("button");
            if (!Number.isInteger(nextQuantity) || nextQuantity < 0) {
              showMessage("Enter a whole quantity of zero or more.", true);
              return;
            }
            saveButton.disabled = true;
            saveButton.textContent = "Saving...";
            try {
              await updateDoc(doc(db, "canteenMenu", itemDoc.id), {
                quantity: nextQuantity,
                stockUpdatedAt: serverTimestamp(),
                stockUpdatedBy: auth.currentUser?.uid || null
              });
              showMessage(nextQuantity === 0 ? (item.name || "Item") + " is sold out and hidden from customers." : (item.name || "Item") + " stock updated: " + nextQuantity + " available.");
            } catch (error) {
              console.error("Stock update failed:", error);
              showMessage("Could not update quantity. Check Firestore update permissions.", true);
              saveButton.disabled = false;
              saveButton.textContent = "Save stock";
            }
          });
          card.appendChild(stockForm);
        }
        itemsBox.appendChild(card);
      });
      if (visibleCount === 0) itemsBox.innerHTML = '<div class="empty-menu">No menu items are currently available.</div>';
    },
    (error) => {
      itemsBox.innerHTML = '<div class="empty-menu"><strong>Menu could not be loaded.</strong><br>Check your connection or Firestore read permissions, then try again.</div>';
      showMessage("Firebase error: " + (error.code || error.message || "unknown error"), true);
      console.error("Menu subscription failed:", error);
    }
  );
}

addButton.addEventListener("click", () => {
  form.hidden = !form.hidden;
  if (!form.hidden) form.querySelector('input[name="name"]').focus();
});
form.querySelector(".cancel-menu-button").addEventListener("click", () => {
  form.reset();
  form.hidden = true;
  showMessage("");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submit = form.querySelector(".save-menu-button");
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const price = Number(data.get("price"));
  const quantity = Number(data.get("quantity"));
  const description = String(data.get("description") || "").trim();
  if (!name || !Number.isFinite(price) || price <= 0 || !Number.isInteger(quantity) || quantity < 0) {
    showMessage("Enter a valid item name, price and whole available quantity.", true);
    return;
  }
  submit.disabled = true;
  submit.textContent = "Saving...";
  try {
    await addDoc(collection(db, "canteenMenu"), {
      name, price, description, quantity, createdAt: serverTimestamp(),
      createdBy: auth.currentUser?.uid || null
    });
    form.reset();
    form.hidden = true;
    showMessage("Menu item added successfully.");
  } catch (error) {
    console.error("Could not add menu item:", error);
    showMessage("Could not save. Check your Firestore permissions and try again.", true);
  } finally {
    submit.disabled = false;
    submit.textContent = "Save item";
  }
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    currentCustomerProfile = null;
    isCanteenManager = false;
    addButton.hidden = true;
    listenForOwnerOrders();
    loadMenu();
    return;
  }
  try {
    const profile = await getCustomerProfile(user);
    currentCustomerProfile = profile;
    const cleanPhone = String(profile?.phone || "").replace(/\D/g, "");
    const cleanOwnerPhone = OWNER_PHONE.replace(/\D/g, "");
    const isOwner = String(profile?.name || "").trim().toLowerCase() === OWNER_NAME &&
      cleanPhone === cleanOwnerPhone;
    isCanteenManager = isOwner;
    addButton.hidden = !isOwner;
    listenForOwnerOrders();
    loadMenu();
  } catch (error) {
    currentCustomerProfile = null;
    isCanteenManager = false;
    addButton.hidden = true;
    listenForOwnerOrders();
    loadMenu();
    console.error("Owner check failed:", error);
  }
});

