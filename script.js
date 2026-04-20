// ✅ GLOBAL USER & CART (ONLY ONCE)
const currentUser = localStorage.getItem("currentUser");
let cart = JSON.parse(localStorage.getItem(`cart_${currentUser}`)) || [];

// ================= CHECKOUT ORDER SAVE =================

const checkoutForm = document.getElementById("orderForm");

if (checkoutForm) {
    checkoutForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        // ✅ ALWAYS GET LATEST CART
cart = JSON.parse(localStorage.getItem(`cart_${currentUser}`)) || [];

        const name = document.getElementById("checkoutName")?.value || "";
        const address = document.getElementById("checkoutAddress")?.value || "";
        const payment = document.getElementById("checkoutPayment")?.value || "";

        const total = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);

        const products = cart.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity || 1
        }));

        const userEmail =
  document.getElementById("checkoutEmail")?.value ||
  localStorage.getItem("currentUser") ||
  "";

if (!name || !userEmail || !address) {
    alert("Please fill all details ❌");
    return;
}

if (!products || products.length === 0) {
    alert("Cart is empty ❌");
    return;
}

const order = {
    user: {
        name: name,
        email: userEmail
    },
    address,
    payment,
    products,
    total,
    image: cart[0]?.image || "images/placeholder.jpg"
};


        console.log("Sending order:", order); // DEBUG

        try {
            const res = await fetch("http://localhost:5000/api/order/add", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(order)
            });

            const data = await res.json();

            if (res.ok) {
    var myModal = new bootstrap.Modal(document.getElementById('successModal'));
    myModal.show();

    
    localStorage.removeItem(`cart_${currentUser}`);
    localStorage.removeItem("buyNowProduct"); // 👈 IMPORTANT ADD
} else {
    alert("❌ Order failed: " + data.error);
}

        } catch (err) {
            console.error(err);
            alert("❌ Server error");
        }
    });
}
// Smooth scroll for navbar links
document.querySelectorAll("a.nav-link")?.forEach((link) => {
  link.addEventListener("click", function (e) {
    if (this.hash !== "") {
      e.preventDefault();
      const hash = this.hash;
      document.querySelector(hash).scrollIntoView({ behavior: "smooth" });
    }
  });
});

// ================= BACKEND CONNECTION CODE =================

// LOGIN API CONNECT
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      const res = await fetch("http://localhost:5000/api/user/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      console.log("Login response:", data);

      if (res.ok) {
        alert("Login successful");
        localStorage.setItem("currentUser", email);
        if (data.user) localStorage.setItem("username", data.user.name);
        if (data.token) localStorage.setItem("token", data.token);
        window.location.href = "index.html";
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Server error:", error);
      alert("Backend not connected");
    }
  });
}




// Cart functionality


// Update Cart Badge globally
function updateCartBadge() {
  const cartCount = document.getElementById("cartCount");
  if (cartCount) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalItems;
  }
}

// Global Add to cart
function addToCart(product) {
  // Defensive check: prevent corrupted null UI buttons from injecting broken entries into the cart
  if (!product || !product.id || !product.name || product.id === "null" || product.name === "null") {
      console.error("Attempted to add invalid product to cart:", product);
      return;
  }

  const existingProduct = cart.find((item) => item.id === product.id);
  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    product.quantity = 1;
    cart.push(product);
  }
localStorage.setItem(`cart_${currentUser}`, JSON.stringify(cart));
  updateCartBadge();
  showToast(`${product.name} added to cart!`);
}

// Toast Notification System
function showToast(message) {
  let toastContainer = document.getElementById("toast-container");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.id = "toast-container";
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement("div");
  toast.className = "custom-toast";
  toast.innerText = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("show");
  }, 10);

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.remove();
    }, 500);
  }, 3000);
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  // Helper to extract product info from button
const getProductFromBtn = (btn) => {

  const card = btn.closest(".card, .product-card, .product-item");

  const name =
    btn.getAttribute("data-title") ||
    btn.getAttribute("data-name") ||
    card?.querySelector(".product-title")?.innerText ||
    "Product";

  const priceText =
    btn.getAttribute("data-price") ||
    card?.querySelector(".product-price")?.innerText ||
    "0";

  const price = parseFloat(priceText.replace(/[^\d.]/g, "")) || 0;

  const image =
    btn.getAttribute("data-image") ||
    card?.querySelector("img")?.getAttribute("src") ||
    "images/placeholder.jpg";

  return {
    id: name,
    name: name,
    price: price,
    quantity: 1,
    image: image
  };
};

  // Attach event listeners globally for Add to Cart and Buy Now
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("btn-add")) {
      e.preventDefault();
      addToCart(getProductFromBtn(e.target));
    }
    if (e.target.classList.contains("btn-buy")) {
      e.preventDefault();
      const selectedProduct = getProductFromBtn(e.target);
      localStorage.setItem("productName", selectedProduct.name || 0);
      localStorage.setItem("productPrice", selectedProduct.price || 0);
      localStorage.setItem("productImage", selectedProduct.image || "images/placeholder.jpg");
      localStorage.setItem("selectedProduct", JSON.stringify(selectedProduct));
      localStorage.setItem("buyNowProduct", JSON.stringify(selectedProduct));
      window.location.href = "checkout.html";
    }
  });

  // Filter logic for index.html
  const filterCheckboxes = document.querySelectorAll('.filter-checkbox');
  const productItems = document.querySelectorAll('.product-item');

  if (filterCheckboxes.length > 0 && productItems.length > 0) {
    const filterProducts = () => {
      // Get active filters by category
      const activeTypes = Array.from(document.querySelectorAll('input[id^="pt-"]:checked')).map(cb => cb.value);
      const activeCrops = Array.from(document.querySelectorAll('input[id^="ct-"]:checked')).map(cb => cb.value);

      productItems.forEach(item => {
        const itemType = item.getAttribute('data-type');
        const itemCrop = item.getAttribute('data-crop');
        
        let show = true;
        if (activeTypes.length > 0 && !activeTypes.includes(itemType)) show = false;
        if (activeCrops.length > 0 && !activeCrops.includes(itemCrop)) show = false;
        
        item.style.display = show ? '' : 'none';
      });
    };

    filterCheckboxes.forEach(cb => {
      cb.addEventListener('change', filterProducts);
    });
  }
});


function loadOrders() {

    const orders = JSON.parse(localStorage.getItem("orders")) || [];

    const container = document.getElementById("orderContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (orders.length === 0) {
        container.innerHTML = "<h3>No Orders Yet ❌</h3>";
        return;
    }

    orders.forEach((order, index) => {

        let card = `
        <div class="order-card">

            ${order.image ? `<img src="${order.image}" alt="${order.product}" style="width:100%; height:150px; object-fit:cover; border-radius:8px; margin-bottom:12px;">` : ""}

            <h4>Order ${index + 1}</h4>

            <p><b>Name:</b> ${order.name}</p>
            <p><b>Address:</b> ${order.address}</p>
            <p><b>Product:</b> ${order.product}</p>
            <p><b>Price:</b> ₹${order.price}</p>
            <p><b>Quantity:</b> ${order.quantity}</p>
            <p><b>Total:</b> ₹${order.total}</p>
            <p><b>Payment:</b> ${order.payment}</p>

            <select>
                <option>Pending</option>
                <option>Completed</option>
            </select>

            <br><br>

            <button onclick="deleteOrder(${index})">Delete</button>

        </div>
        `;

        container.innerHTML += card;
    });
}

function deleteOrder(index) {

    let orders = JSON.parse(localStorage.getItem("orders")) || [];

    orders.splice(index, 1);

    localStorage.setItem("orders", JSON.stringify(orders));

    loadOrders();
}


document.addEventListener("DOMContentLoaded", function () {

  const paymentSelect = document.getElementById("checkoutPayment");
  const upiSection = document.getElementById("upiSection");
  const cardSection = document.getElementById("cardSection");

  if (paymentSelect) {
    paymentSelect.addEventListener("change", function () {

      if (this.value === "UPI") {
        upiSection.style.display = "block";
        cardSection.style.display = "none";
      } 
      else if (this.value === "Card") {
        upiSection.style.display = "none";
        cardSection.style.display = "block";
      } 
      else {
        upiSection.style.display = "none";
        cardSection.style.display = "none";
      }

    });
  }
});

// ====================================================
// AUTH STATE MANAGER
// Reads localStorage on every page load and updates
// the navbar to reflect the current login state.
// Uses explicit IDs so it works regardless of CSS framework.
// ====================================================

function updateNavbar() {
  const currentUser = localStorage.getItem("currentUser");
  const username    = localStorage.getItem("username");
  const userRole    = localStorage.getItem("userRole");

  // --- Elements that exist on index.html (Tailwind navbar) ---
  const navLoginBtn   = document.getElementById("nav-login-btn");
  const navUserBlock  = document.getElementById("nav-user-block");
  const navUsername   = document.getElementById("nav-username");
  const usernameEl    = document.getElementById("username");       // dropdown label
  const adminLink     = document.querySelector('a[href="admin_dashboard.html"], a[href="admin.html"]');

  if (currentUser) {
    // ----- LOGGED IN -----
    console.log("[Auth] User is logged in:", currentUser, "| Role:", userRole);

    const displayName = (username || currentUser.split("@")[0]).toUpperCase();

    // Show user block, hide login button
    if (navLoginBtn)  navLoginBtn.style.display  = "none";
    if (navUserBlock) navUserBlock.style.display  = "flex";
    if (navUsername)  navUsername.innerText        = displayName;
    if (usernameEl)   usernameEl.innerText         = displayName;

    // Show admin link only for admins
    if (adminLink) adminLink.style.display = (userRole === "admin") ? "flex" : "none";

  } else {
    // ----- GUEST -----
    console.log("[Auth] No user logged in.");

    if (navLoginBtn)  navLoginBtn.style.display  = "flex";
    if (navUserBlock) navUserBlock.style.display  = "none";

    if (adminLink) adminLink.style.display = "none";
  }
}

// Overwrite the global logout so it calls updateNavbar immediately
window.logout = function () {
  console.log("[Auth] Logging out...");
  localStorage.removeItem("token");
  localStorage.removeItem("username");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("userRole");
  localStorage.removeItem("selectedProduct");
  localStorage.removeItem("buyNowProduct");
  updateNavbar();               // instant UI update
  window.location.href = "index.html";
};

// Run on every page load (replaces the old DOMContentLoaded checkAuth block)
document.addEventListener("DOMContentLoaded", () => {
  updateNavbar();
  // Re-run after short delay to catch dynamically injected headers
  setTimeout(updateNavbar, 300);
});

