/* ==========================================================================
   EST METRO TUNNEL BUKAVU - E-COMMERCE & INTERACTIVE LOGIC
   Handles Food & Bottle Shop E-Commerce Cart, Filter Tabs, Taxi Fare Estimator,
   VIP Reservations & Mobile Money Checkout Simulation
   ========================================================================== */

const BOSS_PHONE = "243998874097"; // Direction WhatsApp receiver
const CDF_RATE = 2800; // ~2800 CDF per USD

// State management
let cartItems = [];
let currentOrderType = 'delivery'; // 'delivery', 'dinein', 'takeaway'
let currentCheckout = {
    title: 'Commande Est Metro Tunnel',
    amountUSD: 0.00,
    provider: 'airtel'
};

// Distance matrix (prices in USD) for Bukavu routes
const FARE_MATRIX = {
    'Av. Maniema / Metro Base': {
        'Place Mulamba': 3.00,
        'Labotte / Nya-Ngezi': 4.00,
        'Port d\'Ibanda / Beach Muhanzi': 4.00,
        'Kavumu Aéroport': 25.00,
        'Bagira Centre': 8.00,
        'Panzi / Hôpital': 10.00
    },
    'Place Mulamba': {
        'Av. Maniema / Metro Base': 3.00,
        'Labotte / Nya-Ngezi': 3.50,
        'Kavumu Aéroport': 25.00,
        'Panzi / Hôpital': 8.00
    }
};

/* ==========================================================================
   1. E-COMMERCE CART & BAG DRAWER SYSTEM
   ========================================================================== */

// Add product item to cart bag
function addToCart(id, name, price, imageCategory) {
    const existingIndex = cartItems.findIndex(item => item.id === id);
    if (existingIndex > -1) {
        cartItems[existingIndex].qty += 1;
    } else {
        cartItems.push({
            id: id,
            name: name,
            price: parseFloat(price),
            img: imageCategory,
            qty: 1
        });
    }
    updateCartUI();
    
    // Animate cart button badge
    const badge = document.getElementById('navCartBadge');
    if (badge) {
        badge.classList.add('pulse-anim');
        setTimeout(() => badge.classList.remove('pulse-anim'), 600);
    }

    // Open drawer automatically on first add for smooth UX
    openCartDrawer();
}

function updateCartQuantity(id, delta) {
    const index = cartItems.findIndex(item => item.id === id);
    if (index > -1) {
        cartItems[index].qty += delta;
        if (cartItems[index].qty <= 0) {
            cartItems.splice(index, 1);
        }
    }
    updateCartUI();
}

function removeFromCart(id) {
    cartItems = cartItems.filter(item => item.id !== id);
    updateCartUI();
}

function updateCartUI() {
    const cartContainer = document.getElementById('cartItemsList');
    const navBadge = document.getElementById('navCartBadge');
    const floatBadge = document.getElementById('floatCartBadge');
    const subtotalUSD = document.getElementById('cartSubtotalUSD');
    const subtotalCDF = document.getElementById('cartSubtotalCDF');
    const totalUSD = document.getElementById('cartTotalUSD');
    const totalCDF = document.getElementById('cartTotalCDF');
    
    const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
    const totalSum = cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const totalSumCDF = Math.round(totalSum * CDF_RATE);

    if (navBadge) navBadge.innerText = totalCount;
    if (floatBadge) floatBadge.innerText = totalCount;

    if (!cartContainer) return;

    if (cartItems.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart-state">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>Votre panier est vide</p>
                <span>Ajoutez de délicieux plats du Metro Snack Bar ou des bouteilles VIP du Metro Tunnel.</span>
            </div>
        `;
    } else {
        cartContainer.innerHTML = cartItems.map(item => {
            const itemTotal = (item.price * item.qty).toFixed(2);
            return `
                <div class="cart-item-card">
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h5>${item.name}</h5>
                        <div class="cart-item-price">$${item.price.toFixed(2)} USD</div>
                        <div class="cart-qty-controls">
                            <button onclick="updateCartQuantity('${item.id}', -1)">-</button>
                            <span>${item.qty}</span>
                            <button onclick="updateCartQuantity('${item.id}', 1)">+</button>
                        </div>
                    </div>
                    <div class="cart-item-right">
                        <div class="item-total-price">$${itemTotal}</div>
                        <button class="btn-remove-item" onclick="removeFromCart('${item.id}')" title="Supprimer">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    if (subtotalUSD) subtotalUSD.innerText = `$${totalSum.toFixed(2)}`;
    if (subtotalCDF) subtotalCDF.innerText = `~${totalSumCDF.toLocaleString()} CDF`;
    if (totalUSD) totalUSD.innerText = `$${totalSum.toFixed(2)}`;
    if (totalCDF) totalCDF.innerText = `~${totalSumCDF.toLocaleString()} CDF`;

    currentCheckout.amountUSD = totalSum;
}

// Drawer Open/Close
function openCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const backdrop = document.getElementById('cartBackdrop');
    if (drawer && backdrop) {
        drawer.classList.add('open');
        backdrop.classList.add('open');
    }
}

function closeCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const backdrop = document.getElementById('cartBackdrop');
    if (drawer && backdrop) {
        drawer.classList.remove('open');
        backdrop.classList.remove('open');
    }
}

function toggleCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    if (drawer && drawer.classList.contains('open')) {
        closeCartDrawer();
    } else {
        openCartDrawer();
    }
}

function setOrderType(type, element) {
    currentOrderType = type;
    document.querySelectorAll('.order-type-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');

    const addressGroup = document.getElementById('deliveryAddressGroup');
    const label = document.getElementById('deliveryLabel');
    if (addressGroup && label) {
        if (type === 'delivery') {
            addressGroup.style.display = 'block';
            label.innerHTML = '<i class="fa-solid fa-location-dot"></i> Adresse de Livraison à Bukavu';
        } else if (type === 'dinein') {
            addressGroup.style.display = 'block';
            label.innerHTML = '<i class="fa-solid fa-chair"></i> Numéro de Table ou Carré VIP';
        } else {
            addressGroup.style.display = 'none';
        }
    }
}

/* ==========================================================================
   2. FILTER TABS FOR RESTAURANT & BAR CATALOG
   ========================================================================== */
function filterCategory(category, element) {
    document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.remove('active'));
    element.classList.add('active');

    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (category === 'all' || cat === category) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

/* ==========================================================================
   3. TAXI FARE CALCULATOR & BOOKING
   ========================================================================== */
function calculateTaxiFare() {
    const pickup = document.getElementById('pickupLoc') ? document.getElementById('pickupLoc').value : 'Av. Maniema / Metro Base';
    const dropoff = document.getElementById('dropoffLoc') ? document.getElementById('dropoffLoc').value : 'Place Mulamba';
    const taxiType = document.getElementById('taxiType') ? document.getElementById('taxiType').value : 'standard';
    
    let basePrice = 5.00;

    if (pickup === dropoff) {
        basePrice = 3.00;
    } else if (FARE_MATRIX[pickup] && FARE_MATRIX[pickup][dropoff]) {
        basePrice = FARE_MATRIX[pickup][dropoff];
    } else if (pickup.includes('Kavumu') || dropoff.includes('Kavumu')) {
        basePrice = 25.00;
    } else if (pickup.includes('Panzi') || dropoff.includes('Panzi')) {
        basePrice = 9.00;
    }

    if (taxiType === 'vip') {
        basePrice *= 1.5;
    }

    const cdfAmount = Math.round(basePrice * CDF_RATE);
    const display = document.getElementById('fareDisplay');
    if (display) {
        display.innerHTML = `$${basePrice.toFixed(2)} <span class="fare-cdf">(~${cdfAmount.toLocaleString()} CDF)</span>`;
    }

    return basePrice;
}

function handleTaxiBooking(e) {
    e.preventDefault();
    const pickup = document.getElementById('pickupLoc').value;
    const dropoff = document.getElementById('dropoffLoc').value;
    const taxiTypeSelect = document.getElementById('taxiType');
    const taxiType = taxiTypeSelect.options[taxiTypeSelect.selectedIndex].text;
    const fare = calculateTaxiFare();

    addToCart(
        'taxi-' + Date.now(),
        `Metro Taxi (${pickup} ➔ ${dropoff})`,
        fare,
        'images/metro_taxi_flyer.jpg'
    );
}

/* ==========================================================================
   4. CLUB VIP RESERVATIONS
   ========================================================================== */
function handleClubBooking(e) {
    e.preventDefault();
    const pkgSelect = document.getElementById('vipPackage');
    const pkg = pkgSelect.value;
    const date = document.getElementById('bookingDate').value;
    const guests = document.getElementById('guestCount').value;

    let price = 80.00;
    if (pkg.includes('Gold')) price = 150.00;
    if (pkg.includes('Platinum')) price = 250.00;

    addToCart(
        'vip-' + Date.now(),
        `Réservation VIP Metro Tunnel (${guests} pers - ${date})`,
        price,
        'images/vip_drinks_belaire.jpg'
    );
}

/* ==========================================================================
   5. CHECKOUT MODAL & MOBILE MONEY PROCESSOR
   ========================================================================== */
function proceedToCheckoutFromCart() {
    if (cartItems.length === 0) {
        alert("Votre panier est vide. Veuillez d'abord ajouter des articles.");
        return;
    }
    closeCartDrawer();
    
    const address = document.getElementById('cartCustomerAddress') ? document.getElementById('cartCustomerAddress').value : '';
    const name = document.getElementById('cartCustomerName') ? document.getElementById('cartCustomerName').value : '';
    
    currentCheckout.title = `Commande Est Metro Tunnel (${cartItems.length} article(s))`;
    currentCheckout.details = cartItems.map(i => `${i.qty}x ${i.name}`).join(', ');
    if (name) currentCheckout.details += ` | Client: ${name}`;
    if (address) currentCheckout.details += ` | Option: ${currentOrderType.toUpperCase()} (${address})`;

    openCheckoutModal(currentCheckout.title);
}

function openCheckoutModal(title) {
    const modal = document.getElementById('momoModal');
    const titleEl = document.getElementById('momoOrderTitle');
    const serviceEl = document.getElementById('momoServiceName');
    const amountEl = document.getElementById('momoAmount');

    if (titleEl) titleEl.innerText = title;
    if (serviceEl) serviceEl.innerText = currentCheckout.details || title;
    
    const cdfAmount = Math.round(currentCheckout.amountUSD * CDF_RATE);
    if (amountEl) {
        amountEl.innerText = `$${currentCheckout.amountUSD.toFixed(2)} USD (~${cdfAmount.toLocaleString()} CDF)`;
    }

    document.getElementById('momoStatusBox').style.display = 'none';
    document.getElementById('momoForm').style.display = 'block';
    if (modal) modal.style.display = 'flex';
}

function closeCheckoutModal() {
    const modal = document.getElementById('momoModal');
    if (modal) modal.style.display = 'none';
}

function selectProvider(providerName, element) {
    currentCheckout.provider = providerName;
    document.querySelectorAll('.provider-card').forEach(card => card.classList.remove('active'));
    element.classList.add('active');
}

function processMobileMoneyPayment(e) {
    e.preventDefault();
    const phone = document.getElementById('payerPhone').value;
    const form = document.getElementById('momoForm');
    const statusBox = document.getElementById('momoStatusBox');
    const statusText = document.getElementById('momoStatusText');

    form.style.display = 'none';
    statusBox.style.display = 'block';

    const providerTitle = currentCheckout.provider.toUpperCase();
    statusText.innerHTML = `
        <div class="pulsing-spinner"></div>
        <strong style="color:#ffc107; font-size:1.1rem;">Demande envoyée vers ${phone}...</strong><br>
        <span style="font-size:0.9rem; color:#cbd5e0;">Veuillez déverrouiller votre téléphone et entrer votre code PIN ${providerTitle}.</span>
    `;

    setTimeout(() => {
        statusText.innerHTML = `
            <div style="font-size:3rem; color:#2ecc71; margin-bottom:10px;"><i class="fa-solid fa-circle-check"></i></div>
            <strong style="color:#2ecc71; font-size:1.3rem;">Paiement Sécurisé Validé !</strong><br>
            <span style="font-size:0.95rem; color:#a0aec0;">Redirection vers la confirmation WhatsApp...</span>
        `;
        
        setTimeout(() => {
            const itemsFormatted = cartItems.map(item => `• ${item.qty}x ${item.name} ($${(item.price * item.qty).toFixed(2)})`).join('%0A');
            const msg = `Bonjour Est Metro Tunnel!%0A%0A*NOUVELLE COMMANDE EN LIGNE*%0A%0A🛍️ *Panier d'Achat:*%0A${itemsFormatted || '1x ' + currentCheckout.title}%0A%0A💰 *TOTAL:* $${currentCheckout.amountUSD.toFixed(2)} USD (~${Math.round(currentCheckout.amountUSD * CDF_RATE).toLocaleString()} CDF)%0A📲 *Mode de Paiement:* Mobile Money (${providerTitle})%0A📞 *Téléphone Client:* ${phone}%0A📌 *Détails:* ${currentCheckout.details || 'Standard'}%0A%0AMerci de préparer ma commande!`;
            
            window.open(`https://wa.me/${BOSS_PHONE}?text=${msg}`, '_blank');
            cartItems = [];
            updateCartUI();
            closeCheckoutModal();
        }, 2200);

    }, 3000);
}

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('bookingDate');
    if (dateInput) dateInput.value = today;
    calculateTaxiFare();
    updateCartUI();
});
