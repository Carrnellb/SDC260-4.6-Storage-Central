/*
    Assignment: SDC260 4.6 Performance Assessment - Storage Central
    Author: Carrnell Baskerville
    Date: December 10, 2026
    Purpose: Runs the Willow & Pine Crafts storefront. It builds the six product
             cards, manages the shopping cart and stock counts, and saves data
             three ways: the cart and stock in localStorage, the number of items
             added this session in sessionStorage, and the last purchase in a
             cookie. It also shows the add-to-cart feedback and handles checkout.
*/

"use strict";

/* =========================================
     STEP 5: PRODUCT DATA
     Six handmade products. "stock" is the starting quantity.
========================================= */

const PRODUCTS = [
    {
        id: "mug",
        name: "Pine Tree Camp Mug",
        description: "Black enamel camp mug with our signature white pines, hand-stenciled and kiln-cured. Holds 12 oz.",
        price: 22.00,
        stock: 6,
        image: "images/mug.png",
        alt: "Hand holding a black enamel camp mug printed with three white pine trees, with a forest behind it"
    },
    {
        id: "candle",
        name: "Hand-Poured Soy Candle",
        description: "Small-batch soy wax in a reusable glass jar tied with jute twine. Assorted scents, about 40 hours of burn time.",
        price: 18.00,
        stock: 8,
        image: "images/candle.png",
        alt: "Overhead view of soy candles in glass jars in lavender, amber, mint, white and butter yellow, tied with twine"
    },
    {
        id: "macrame",
        name: "Macramé Wall Hanging",
        description: "Cream cotton cord knotted by hand on a natural wood dowel. About 16 in. wide and 30 in. long.",
        price: 45.00,
        stock: 3,
        image: "images/macrame.png",
        alt: "Cream macramé wall hanging with diamond knot patterns and long fringe, hung from a wooden dowel"
    },
    {
        id: "scarf",
        name: "Hand-Knit Wool Scarf",
        description: "Cable-knit scarf in heathered ocean blue, knit by hand from soft merino wool.",
        price: 38.00,
        stock: 4,
        image: "images/scarf.png",
        alt: "Blue cable-knit wool scarf still on its knitting needles beside a charcoal knit piece"
    },
    {
        id: "bookmark",
        name: "Ocean Wave Bookmark",
        description: "Hand-painted ocean-wave art on heavy card stock, finished with a protective coat.",
        price: 9.00,
        stock: 10,
        image: "images/bookmark.png",
        alt: "Long bookmark painted with deep blue ocean waves and white foam on a black background"
    },
    {
        id: "coasters",
        name: "Live-Edge Coaster Set",
        description: "Set of four coasters cut from fallen hardwood with the bark edge kept, sanded smooth and oiled.",
        price: 32.00,
        stock: 2,
        image: "images/coasters.png",
        alt: "Round wooden slice coasters with bark edges stacked on a plaid cloth"
    }
];

/* =========================================
     STORAGE KEYS
========================================= */

const CART_KEY = "wpCart";                          // localStorage: cart contents (Step 7)
const STOCK_KEY = "wpStock";                        // localStorage: available stock (Step 10)
const SESSION_KEY = "wpItemsAddedThisSession";      // sessionStorage: items added this session (Step 8)
const COOKIE_NAME = "wpLastPurchased";              // cookie: last purchase (Step 9)

/* =========================================
     PAGE ELEMENTS
========================================= */

const productGrid = document.getElementById("product-grid");
const cartItemsList = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");
const cartCount = document.getElementById("cart-count");
const cartBadge = document.getElementById("cart-badge");
const cartTotal = document.getElementById("cart-total");
const sessionCount = document.getElementById("session-count");
const cartPanel = document.getElementById("cart");
const lastPurchasedBox = document.getElementById("last-purchased");
const welcomeMessage = document.getElementById("welcome-message");
const toast = document.getElementById("toast");
const tooltip = document.getElementById("mouse-tooltip");

/* =========================================
     HELPERS
========================================= */

// Formats a number as US dollars, for example 22 -> "$22.00"
function formatPrice(amount) {
    return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

// Finds a product in the product list by its id
function findProduct(id) {
    return PRODUCTS.find(function (product) {
        return product.id === id;
    });
}

// Reads JSON from localStorage or sessionStorage; returns the fallback if missing or unreadable
function readJSON(storage, key, fallback) {
    try {
        const saved = storage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        return fallback;
    }
}

// Writes JSON to localStorage or sessionStorage (ignored if the browser blocks storage)
function writeJSON(storage, key, value) {
    try {
        storage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn("Storage is not available:", error);
    }
}

/* =========================================
     STEP 7: CART IN LOCALSTORAGE
     The cart is an array of { id, name, price, quantity } objects.
     localStorage keeps it after a refresh and after the browser is closed.
========================================= */

let cart = readJSON(localStorage, CART_KEY, []);

function saveCart() {
    writeJSON(localStorage, CART_KEY, cart);
}

/* =========================================
     STEP 10: STOCK IN LOCALSTORAGE
     Stock is saved next to the cart so the two always agree after a refresh.
========================================= */

let stock = loadStock();

function loadStock() {
    const saved = readJSON(localStorage, STOCK_KEY, {});
    const counts = {};

    PRODUCTS.forEach(function (product) {
        // Use the saved count if there is one; otherwise start from the product list
        counts[product.id] = typeof saved[product.id] === "number" ? saved[product.id] : product.stock;
    });

    return counts;
}

function saveStock() {
    writeJSON(localStorage, STOCK_KEY, stock);
}

/* =========================================
     STEP 8: ITEMS ADDED THIS SESSION (SESSIONSTORAGE)
     Counts every item added during this browsing session. Removing an item
     does not lower it. It survives a refresh but ends when the tab closes.
========================================= */

function getSessionAdds() {
    return Number(sessionStorage.getItem(SESSION_KEY)) || 0;
}

function addToSessionCount(amount) {
    try {
        sessionStorage.setItem(SESSION_KEY, String(getSessionAdds() + amount));
    } catch (error) {
        console.warn("sessionStorage is not available:", error);
    }
}

/* =========================================
     STEP 9: LAST PURCHASE (COOKIE)
     After checkout, the purchased items are saved in a cookie for 30 days.
========================================= */

function setCookie(name, value, days) {
    const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
    const secure = location.protocol === "https:" ? "; Secure" : "";
    // Limit the cookie to this project's folder, because every GitHub Pages
    // project on carrnellb.github.io shares the same domain
    const path = location.pathname.replace(/[^/]*$/, "") || "/";
    document.cookie = name + "=" + encodeURIComponent(value) +
        "; expires=" + expires + "; path=" + path + "; SameSite=Lax" + secure;
}

function getCookie(name) {
    const match = document.cookie
        .split("; ")
        .find(function (row) {
            return row.startsWith(name + "=");
        });

    return match ? decodeURIComponent(match.substring(name.length + 1)) : null;
}

function getLastPurchase() {
    try {
        const value = getCookie(COOKIE_NAME);
        return value ? JSON.parse(value) : null;
    } catch (error) {
        return null;
    }
}

function renderLastPurchase() {
    const purchase = getLastPurchase();
    lastPurchasedBox.innerHTML = "";

    if (!purchase || !purchase.items || purchase.items.length === 0) {
        lastPurchasedBox.innerHTML = "<p>No purchases yet.</p>";
        return;
    }

    const date = document.createElement("p");
    date.className = "purchase-date";
    date.textContent = "Ordered " + purchase.date + " (" + purchase.count + " items, " + formatPrice(purchase.total) + ")";

    const list = document.createElement("ul");
    purchase.items.forEach(function (item) {
        const li = document.createElement("li");
        li.textContent = item.name + " × " + item.quantity;
        list.appendChild(li);
    });

    lastPurchasedBox.append(date, list);
}

/* =========================================
     WELCOME MESSAGE
========================================= */

function renderWelcome() {
    const purchase = getLastPurchase();

    if (purchase && purchase.items && purchase.items.length > 0) {
        welcomeMessage.textContent = "Welcome back! Thanks for your last order of " +
            purchase.items[0].name + (purchase.items.length > 1 ? " and more" : "") +
            ". Every piece here is still made by hand in small batches.";
    } else {
        welcomeMessage.textContent = "Every piece in our shop is made by hand in small batches. " +
            "Add a few favorites to your cart and they will be waiting for you when you come back.";
    }
}

/* =========================================
     STEP 5: BUILD THE PRODUCT CARDS
========================================= */

function renderProducts() {
    PRODUCTS.forEach(function (product) {
        const card = document.createElement("article");
        card.className = "product-card";
        card.id = "card-" + product.id;

        card.innerHTML =
            '<img src="' + product.image + '" alt="' + product.alt + '">' +
            '<div class="product-content">' +
                "<h3>" + product.name + "</h3>" +
                '<p class="product-description">' + product.description + "</p>" +
                '<p class="product-price">' + formatPrice(product.price) + "</p>" +
                '<p class="product-stock">In stock: <span id="stock-' + product.id + '"></span></p>' +
                '<button type="button" class="add-to-cart" data-id="' + product.id + '">Add to Cart</button>' +
            "</div>";

        productGrid.appendChild(card);
        updateProductCard(product.id);

        // STEP 10: Show the "Out of Stock" tooltip next to the cursor on sold-out cards
        card.addEventListener("mousemove", function (event) {
            if (card.classList.contains("out-of-stock")) {
                tooltip.style.left = event.clientX + 14 + "px";
                tooltip.style.top = event.clientY + 14 + "px";
                tooltip.classList.add("show");
            }
        });

        card.addEventListener("mouseleave", function () {
            tooltip.classList.remove("show");
        });
    });

    productGrid.addEventListener("click", function (event) {
        const button = event.target.closest(".add-to-cart");
        if (button) {
            addToCart(button.dataset.id);
        }
    });
}

/* =========================================
     STEP 10: UPDATE ONE PRODUCT CARD'S STOCK STATE
     At zero stock: disable the button, grey out the card (.out-of-stock)
     and let the cursor tooltip show "Out of Stock".
========================================= */

function updateProductCard(id) {
    const card = document.getElementById("card-" + id);
    const button = card.querySelector(".add-to-cart");
    const stockText = document.getElementById("stock-" + id);
    const available = stock[id];

    stockText.textContent = available;

    if (available <= 0) {
        card.classList.add("out-of-stock");
        button.disabled = true;
        button.textContent = "Out of Stock";
    } else {
        card.classList.remove("out-of-stock");
        tooltip.classList.remove("show");
        button.disabled = false;
        button.textContent = "Add to Cart";
    }
}

/* =========================================
     STEP 6: SHOW THE CART
     Item names, prices and quantities, the item count and the total cost.
========================================= */

function getCartCount() {
    return cart.reduce(function (sum, item) {
        return sum + item.quantity;
    }, 0);
}

function getCartTotal() {
    return cart.reduce(function (sum, item) {
        return sum + item.price * item.quantity;
    }, 0);
}

function renderCart() {
    cartItemsList.innerHTML = "";

    cart.forEach(function (item) {
        const li = document.createElement("li");
        li.className = "cart-item";

        li.innerHTML =
            '<div class="cart-item-info">' +
                '<span class="cart-item-name">' + item.name + "</span>" +
                '<span class="cart-item-price">' + formatPrice(item.price) + " each</span>" +
            "</div>" +
            '<div class="qty-controls">' +
                '<button type="button" class="qty-btn" data-action="decrease" data-id="' + item.id + '" aria-label="Remove one ' + item.name + '">&minus;</button>' +
                '<span class="qty" aria-label="Quantity">' + item.quantity + "</span>" +
                '<button type="button" class="qty-btn" data-action="increase" data-id="' + item.id + '" aria-label="Add one more ' + item.name + '"' +
                    (stock[item.id] <= 0 ? " disabled" : "") + ">+</button>" +
                '<button type="button" class="remove-btn" data-action="remove" data-id="' + item.id + '" aria-label="Remove ' + item.name + ' from cart">Remove</button>' +
            "</div>" +
            '<span class="cart-item-total">' + formatPrice(item.price * item.quantity) + "</span>";

        cartItemsList.appendChild(li);
    });

    const count = getCartCount();
    cartCount.textContent = count;
    cartBadge.textContent = count;
    cartTotal.textContent = formatPrice(getCartTotal());
    sessionCount.textContent = getSessionAdds();
    cartEmpty.hidden = cart.length > 0;
}

/* =========================================
     ADD, CHANGE AND REMOVE CART ITEMS
========================================= */

function addToCart(id) {
    const product = findProduct(id);

    // STEP 10: Nothing can be added once the stock reaches zero
    if (!product || stock[id] <= 0) {
        return;
    }

    const existing = cart.find(function (item) {
        return item.id === id;
    });

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
    }

    stock[id] -= 1;          // STEP 10: adding an item lowers the available stock
    addToSessionCount(1);    // STEP 8: count the item for this session

    saveCart();              // STEP 7
    saveStock();
    updateProductCard(id);
    renderCart();
    showAddedFeedback(product);
}

function removeOneFromCart(id) {
    const item = cart.find(function (entry) {
        return entry.id === id;
    });

    if (!item) {
        return;
    }

    item.quantity -= 1;
    stock[id] += 1;          // STEP 10: removing an item puts it back in stock

    if (item.quantity <= 0) {
        cart = cart.filter(function (entry) {
            return entry.id !== id;
        });
    }

    saveCart();
    saveStock();
    updateProductCard(id);
    renderCart();
}

function removeItemFromCart(id) {
    const item = cart.find(function (entry) {
        return entry.id === id;
    });

    if (!item) {
        return;
    }

    stock[id] += item.quantity;   // STEP 10: return every unit of this item to stock
    cart = cart.filter(function (entry) {
        return entry.id !== id;
    });

    saveCart();
    saveStock();
    updateProductCard(id);
    renderCart();
}

// Quantity buttons inside the cart (+, - and Remove)
cartItemsList.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) {
        return;
    }

    const id = button.dataset.id;

    if (button.dataset.action === "increase") {
        addToCart(id);
    } else if (button.dataset.action === "decrease") {
        removeOneFromCart(id);
    } else if (button.dataset.action === "remove") {
        removeItemFromCart(id);
    }
});

/* =========================================
     STEP 6: CLEAR THE ENTIRE CART
     Every item goes back into stock.
========================================= */

function clearCart() {
    cart.forEach(function (item) {
        stock[item.id] += item.quantity;
    });

    cart = [];
    saveCart();
    saveStock();
    PRODUCTS.forEach(function (product) {
        updateProductCard(product.id);
    });
    renderCart();
    showToast("Your cart has been cleared.");
}

document.getElementById("clear-cart").addEventListener("click", clearCart);

/* =========================================
     STEP 11 / STEP 12: VISUAL INDICATION
     When a product is added to the cart, three things happen:
       1. The product card does a short bounce animation (.bounce).
       2. The cart panel flashes a soft green highlight (.cart-flash).
       3. A notification message slides up: "Added ... to your cart".
     The animations are defined in the stylesheet.
========================================= */

function showAddedFeedback(product) {
    const card = document.getElementById("card-" + product.id);

    // 1. Bounce the card (remove the class first so it can replay)
    card.classList.remove("bounce");
    void card.offsetWidth;
    card.classList.add("bounce");

    // 2. Highlight the cart panel
    cartPanel.classList.remove("cart-flash");
    void cartPanel.offsetWidth;
    cartPanel.classList.add("cart-flash");

    // 3. Notification message
    showToast("Added " + product.name + " to your cart");
}

let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}

/* =========================================
     STEP 13 / STEP 14: CHECKOUT
     Shows an alert with the number of items and the total cost, saves the
     purchase in the cookie, then clears the cart. The stock stays lowered
     because those items are now sold.
========================================= */

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty. Add a handmade item before checking out.");
        return;
    }

    const count = getCartCount();
    const total = getCartTotal();

    // STEP 13: Alert with the total number of items and the total cost
    alert("Thank you for shopping at Willow & Pine Crafts!\n\n" +
        "Items purchased: " + count + "\n" +
        "Total cost: " + formatPrice(total));

    // STEP 9: Remember what was purchased in a cookie (30 days)
    const purchase = {
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        count: count,
        total: total,
        items: cart.map(function (item) {
            return { name: item.name, quantity: item.quantity };
        })
    };
    setCookie(COOKIE_NAME, JSON.stringify(purchase), 30);

    // STEP 14: Clear the cart after checkout
    cart = [];
    saveCart();
    renderCart();
    renderLastPurchase();
    renderWelcome();
    showToast("Order complete: " + count + " items, " + formatPrice(total));
}

document.getElementById("checkout").addEventListener("click", checkout);

/* =========================================
     START THE PAGE
========================================= */

renderProducts();
renderCart();
renderLastPurchase();
renderWelcome();
