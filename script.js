
const CART_KEY = "payalFoodCircleCart";

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const countElement = document.getElementById("cart-count");
    if (!countElement) return;

    const total = getCart().reduce((sum, item) => sum + item.quantity, 0);
    countElement.textContent = total;
}

function addToCart(name, price) {
    const cart = getCart();
    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            name,
            price: Number(price),
            quantity: 1
        });
    }

    saveCart(cart);
    alert(name + " added to your cart!");
}

document.addEventListener("click", function(event) {
    const addButton = event.target.closest(".add-button");

    if (addButton) {
        const name = addButton.dataset.name;
        const price = addButton.dataset.price;

        if (name && price) {
            addToCart(name, price);
        }
    }

    const quantityButton = event.target.closest("[data-cart-action]");

    if (quantityButton) {
        const action = quantityButton.dataset.cartAction;
        const name = quantityButton.dataset.name;
        changeQuantity(name, action);
    }

    const removeButton = event.target.closest(".remove-button");

    if (removeButton) {
        removeItem(removeButton.dataset.name);
    }
});

function changeQuantity(name, action) {
    const cart = getCart();
    const item = cart.find(product => product.name === name);

    if (!item) return;

    if (action === "increase") {
        item.quantity += 1;
    } else if (action === "decrease") {
        item.quantity -= 1;
    }

    const updatedCart = cart.filter(product => product.quantity > 0);
    saveCart(updatedCart);
    renderCart();
}

function removeItem(name) {
    const cart = getCart().filter(item => item.name !== name);
    saveCart(cart);
    renderCart();
}

function renderCart() {
    const cartContainer = document.getElementById("cart-items");
    const totalElement = document.getElementById("cart-total");
    const checkoutButton = document.getElementById("checkout-button");

    if (!cartContainer || !totalElement) return;

    const cart = getCart();

    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                <h2>Your cart is waiting!</h2>
                <p>You haven't added anything delicious yet.</p>
                <a href="meals.html" class="btn btn-primary">Explore Fresh Meals</a>
            </div>
        `;

        totalElement.textContent = "₹0";
        if (checkoutButton) checkoutButton.disabled = true;
        return;
    }

    if (checkoutButton) checkoutButton.disabled = false;

    let total = 0;

    cartContainer.innerHTML = cart.map(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        return `
            <div class="cart-row">
                <div>
                    <h3>${escapeHTML(item.name)}</h3>
                    <p>₹${item.price} each</p>
                </div>

                <div class="quantity-controls">
                    <button data-cart-action="decrease"
                        data-name="${escapeHTML(item.name)}">−</button>
                    <span>${item.quantity}</span>
                    <button data-cart-action="increase"
                        data-name="${escapeHTML(item.name)}">+</button>
                </div>

                <div>
                    <strong>₹${subtotal}</strong>
                    <br>
                    <button class="remove-button"
                        data-name="${escapeHTML(item.name)}">Remove</button>
                </div>
            </div>
        `;
    }).join("");

    totalElement.textContent = "₹" + total;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

document.addEventListener("DOMContentLoaded", function() {
    updateCartCount();
    renderCart();

    const checkoutButton = document.getElementById("checkout-button");
    const checkoutMessage = document.getElementById("checkout-message");

    if (checkoutButton) {
        checkoutButton.addEventListener("click", function() {
            const cart = getCart();

            if (cart.length === 0) return;

            if (checkoutMessage) {
                checkoutMessage.textContent =
                    "Thank you! Your demo order has been placed successfully.";
            }

            localStorage.removeItem(CART_KEY);
            updateCartCount();
            renderCart();
            checkoutButton.disabled = true;
        });
    }

    const contactForm = document.getElementById("contact-form");

    if (contactForm) {
        contactForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const message = document.getElementById("contact-message");
            if (message) {
                message.textContent =
                    "Thank you for contacting Payal Food Circle! This is a demo form.";
            }

            contactForm.reset();
        });
    }
});
