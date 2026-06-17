// SmartDelivery — User Ordering Experience
// by Priya Yadav

const API = '';

// How It Works panel toggle
document.addEventListener('click', function(e) {
    const toggle = e.target.closest('.hiw-toggle');
    if (toggle) {
        const panel = toggle.closest('.hiw-panel');
        if (panel) panel.classList.toggle('open');
    }
});


// ========== IMAGE MAP ==========
const FOOD_IMAGES = {
    pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
    burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
    biryani: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop',
    indian: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop',
    chinese: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop',
    pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop',
    dosa: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&h=300&fit=crop',
    momos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&h=300&fit=crop',
    icecream: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400&h=300&fit=crop',
    sushi: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop',
    rolls: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&h=300&fit=crop',
    cafe: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=300&fit=crop',
    punjabi: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&h=300&fit=crop',
    lebanese: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400&h=300&fit=crop',
};
const HERO_IMG = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=500&fit=crop';

function getRestaurantImage(r, size) {
    const w = size === 'large' ? 800 : 400;
    const h = size === 'large' ? 400 : 300;
    const key = r.image || 'indian';
    const base = FOOD_IMAGES[key] || FOOD_IMAGES.indian;
    return base.replace(/w=\d+/, `w=${w}`).replace(/h=\d+/, `h=${h}`);
}

// ========== STATE ==========
let allRestaurants = [];
let cart = { restaurantId: null, restaurantName: '', items: [] };
let activeFilter = 'all';
let currentOrderId = null;
let advanceTimer = null;

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
    loadRestaurants();
    loadTrending();
    setupSearch();
    setupCategoryFilters();
    loadCartFromStorage();
    updateCartBadge();

    // Sync hero search with nav search
    const heroInput = document.getElementById('heroSearchInput');
    if (heroInput) {
        heroInput.addEventListener('input', (e) => {
            document.getElementById('navSearchInput').value = e.target.value;
            document.getElementById('navSearchInput').dispatchEvent(new Event('input'));
        });
        heroInput.addEventListener('focus', () => {
            document.getElementById('navSearchInput').focus();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});

// ========== LOAD DATA ==========
async function loadRestaurants() {
    try {
        const res = await fetch(`${API}/api/restaurants`);
        allRestaurants = await res.json();
        renderRestaurants(allRestaurants);
    } catch (e) {
        console.error('Failed to load restaurants:', e);
    }
}

async function loadTrending() {
    try {
        const res = await fetch(`${API}/api/trending`);
        const data = await res.json();
        renderTrending(data.trending || []);
    } catch (e) {
        console.error('Failed to load trending:', e);
    }
}

// ========== RENDER ==========
function renderTrending(restaurants) {
    const container = document.getElementById('trendingScroll');
    container.innerHTML = restaurants.slice(0, 8).map((r, i) => `
        <div class="trending-card" onclick="openRestaurant('${r.id}')">
            <div class="trending-rank">#${i + 1}</div>
            <img class="trending-img" src="${getRestaurantImage(r)}" alt="${r.name}" loading="lazy">
            <div class="trending-info">
                <div class="trending-name">${r.name}</div>
                <div class="trending-cuisine">${r.cuisine} &middot; ${r.area}</div>
                <div class="trending-meta">
                    <span class="trending-rating">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                        ${r.rating}
                    </span>
                    <span class="trending-time">${r.deliveryTime}</span>
                    <span class="trending-orders">${formatOrders(r.orders)} orders</span>
                </div>
            </div>
        </div>
    `).join('');
}

function renderRestaurants(restaurants) {
    const grid = document.getElementById('restaurantsGrid');
    const count = document.getElementById('restaurantCount');

    if (restaurants.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:#999;">
            <div style="font-size:2.5rem;margin-bottom:12px;">&#x1F50D;</div>
            <p style="font-weight:600;font-size:1rem;color:#333;margin-bottom:4px;">No restaurants found</p>
            <p style="font-size:0.88rem;">Try a different category or search term</p>
        </div>`;
        count.textContent = '0 restaurants';
        return;
    }

    count.textContent = `${restaurants.length} restaurants delivering to you`;
    grid.innerHTML = restaurants.map(r => `
        <div class="rest-card" onclick="openRestaurant('${r.id}')">
            <div class="rest-card-img-wrap">
                <img class="rest-card-img" src="${getRestaurantImage(r)}" alt="${r.name}" loading="lazy">
                <div class="rest-delivery-tag">${r.deliveryTime}</div>
            </div>
            <div class="rest-card-body">
                <div class="rest-card-top">
                    <div class="rest-card-name">${r.name}</div>
                    <div class="rest-card-rating">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                        ${r.rating}
                    </div>
                </div>
                <div class="rest-card-cuisine">${r.cuisine}</div>
                <div class="rest-card-bottom">
                    <span>${r.area}</span>
                    <span class="dot"></span>
                    <span>${getPriceRange(r)}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ========== CATEGORY FILTERS ==========
function setupCategoryFilters() {
    document.querySelectorAll('.cat-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            activeFilter = pill.dataset.filter;
            filterRestaurants();
        });
    });
}

function filterRestaurants() {
    const heading = document.getElementById('restaurantsHeading');
    if (activeFilter === 'all') {
        renderRestaurants(allRestaurants);
        heading.textContent = 'All Restaurants';
        return;
    }

    const filtered = allRestaurants.filter(r => {
        const img = (r.image || '').toLowerCase();
        const cuisine = (r.cuisine || '').toLowerCase();
        const filter = activeFilter.toLowerCase();
        return img === filter || cuisine.includes(filter) ||
            (filter === 'indian' && (cuisine.includes('north indian') || cuisine.includes('indian'))) ||
            (filter === 'dosa' && cuisine.includes('south indian'));
    });

    heading.textContent = `${capitalize(activeFilter)} Restaurants`;
    renderRestaurants(filtered);
}

// ========== SEARCH ==========
function setupSearch() {
    const input = document.getElementById('navSearchInput');
    const dropdown = document.getElementById('searchDropdown');
    let debounceTimer;

    input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        const q = input.value.trim();
        if (q.length < 1) {
            dropdown.classList.remove('active');
            return;
        }
        debounceTimer = setTimeout(() => searchAPI(q), 200);
    });

    input.addEventListener('focus', () => {
        if (input.value.trim().length >= 1) {
            dropdown.classList.add('active');
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-search-wrap')) {
            dropdown.classList.remove('active');
        }
    });
}

async function searchAPI(query) {
    const dropdown = document.getElementById('searchDropdown');
    try {
        const res = await fetch(`${API}/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        const results = data.results || [];

        if (results.length === 0) {
            dropdown.innerHTML = `<div class="search-no-results">No results for "${query}"</div>`;
        } else {
            dropdown.innerHTML = results.map(r => `
                <div class="search-item" onclick="openRestaurant('${r.id}');document.getElementById('searchDropdown').classList.remove('active');">
                    <img class="search-item-img" src="${getRestaurantImage(r)}" alt="${r.name}">
                    <div class="search-item-info">
                        <div class="search-item-name">${r.name}</div>
                        <div class="search-item-meta">${r.cuisine} &middot; ${r.area} &middot; ${r.deliveryTime}</div>
                    </div>
                    ${r.matchedItem ? `<span class="search-item-match">${r.matchedItem}</span>` : ''}
                </div>
            `).join('');
        }
        dropdown.classList.add('active');
    } catch (e) {
        console.error('Search error:', e);
    }
}

// ========== RESTAURANT DETAIL ==========
async function openRestaurant(id) {
    try {
        const res = await fetch(`${API}/api/restaurants/${id}`);
        const data = await res.json();
        showDetail(data);
    } catch (e) {
        console.error('Failed to load restaurant:', e);
    }
}

function showDetail(restaurant) {
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('trackingView').classList.add('hidden');
    document.getElementById('detailView').classList.remove('hidden');

    const img = getRestaurantImage(restaurant, 'large');

    document.getElementById('detailHero').innerHTML = `
        <img src="${img}" alt="${restaurant.name}">
        <div class="detail-hero-overlay"></div>
    `;

    document.getElementById('detailInfo').innerHTML = `
        <h1 class="detail-name">${restaurant.name}</h1>
        <p class="detail-cuisine">${restaurant.cuisine} &middot; ${restaurant.area}</p>
        <div class="detail-badges">
            <span class="detail-badge rating-badge">
                <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                ${restaurant.rating}
            </span>
            <span class="detail-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                ${restaurant.deliveryTime}
            </span>
            <span class="detail-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                ${restaurant.area}
            </span>
            <span class="detail-badge">${formatOrders(restaurant.orders)}+ orders</span>
        </div>
    `;

    renderMenu(restaurant);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMenu(restaurant) {
    const menu = restaurant.menu || [];
    const section = document.getElementById('menuSection');

    // Group by category
    const groups = {};
    menu.forEach(item => {
        const cat = item.category || 'Other';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(item);
    });

    const imgUrl = getRestaurantImage(restaurant);

    let html = '';
    Object.entries(groups).forEach(([category, items]) => {
        html += `<h3 class="menu-category-title">${category} (${items.length})</h3>`;
        items.forEach(item => {
            const qty = getCartItemQty(restaurant.id, item.id);
            html += `
                <div class="menu-item" data-item-id="${item.id}">
                    <div class="menu-item-info">
                        <div class="menu-veg-badge ${item.veg ? '' : 'non-veg'}"></div>
                        <div class="menu-item-name">${item.name}</div>
                        <div class="menu-item-price">&#8377;${item.price}</div>
                        <div class="menu-item-rating">
                            <span>&#9733;</span> ${item.rating} &middot; ${item.prepTime} min prep
                        </div>
                    </div>
                    <div class="menu-item-img-wrap">
                        <img class="menu-item-img" src="${imgUrl}" alt="${item.name}" loading="lazy">
                        ${qty > 0 ? `
                            <div class="menu-qty-control">
                                <button onclick="event.stopPropagation();updateCartItem('${restaurant.id}','${restaurant.name}','${item.id}',${-1},'${escapeHtml(item.name)}',${item.price},${item.veg})">-</button>
                                <span class="qty-num">${qty}</span>
                                <button onclick="event.stopPropagation();updateCartItem('${restaurant.id}','${restaurant.name}','${item.id}',${1},'${escapeHtml(item.name)}',${item.price},${item.veg})">+</button>
                            </div>
                        ` : `
                            <button class="menu-add-btn" onclick="event.stopPropagation();addToCart('${restaurant.id}','${restaurant.name}','${item.id}','${escapeHtml(item.name)}',${item.price},${item.veg})">ADD</button>
                        `}
                    </div>
                </div>
            `;
        });
    });

    section.innerHTML = html;
}

function goHome() {
    document.getElementById('detailView').classList.add('hidden');
    document.getElementById('trackingView').classList.add('hidden');
    document.getElementById('homeView').classList.remove('hidden');
    window.scrollTo({ top: 0 });
}

// ========== CART ==========
function addToCart(restaurantId, restaurantName, itemId, itemName, price, veg) {
    // If cart has items from different restaurant, ask to clear
    if (cart.items.length > 0 && cart.restaurantId !== restaurantId) {
        if (!confirm(`Your cart has items from ${cart.restaurantName}. Do you want to clear it and add from ${restaurantName}?`)) {
            return;
        }
        cart = { restaurantId: null, restaurantName: '', items: [] };
    }

    cart.restaurantId = restaurantId;
    cart.restaurantName = restaurantName;

    const existing = cart.items.find(i => i.itemId === itemId);
    if (existing) {
        existing.quantity++;
    } else {
        cart.items.push({ itemId, name: itemName, price, quantity: 1, veg });
    }

    saveCartToStorage();
    updateCartBadge();
    renderCartItems();
    refreshMenuButtons();
    showToast(`${itemName} added to cart`);
}

function updateCartItem(restaurantId, restaurantName, itemId, delta, itemName, price, veg) {
    const existing = cart.items.find(i => i.itemId === itemId);
    if (existing) {
        existing.quantity += delta;
        if (existing.quantity <= 0) {
            cart.items = cart.items.filter(i => i.itemId !== itemId);
            if (cart.items.length === 0) {
                cart.restaurantId = null;
                cart.restaurantName = '';
            }
        }
    } else if (delta > 0) {
        addToCart(restaurantId, restaurantName, itemId, itemName, price, veg);
        return;
    }

    saveCartToStorage();
    updateCartBadge();
    renderCartItems();
    refreshMenuButtons();
}

function removeCartItem(itemId) {
    cart.items = cart.items.filter(i => i.itemId !== itemId);
    if (cart.items.length === 0) {
        cart.restaurantId = null;
        cart.restaurantName = '';
    }
    saveCartToStorage();
    updateCartBadge();
    renderCartItems();
    refreshMenuButtons();
}

function clearCart() {
    cart = { restaurantId: null, restaurantName: '', items: [] };
    saveCartToStorage();
    updateCartBadge();
    renderCartItems();
    refreshMenuButtons();
    showToast('Cart cleared');
}

function getCartItemQty(restaurantId, itemId) {
    if (cart.restaurantId !== restaurantId) return 0;
    const item = cart.items.find(i => i.itemId === itemId);
    return item ? item.quantity : 0;
}

function refreshMenuButtons() {
    // Re-render menu if detail view is active
    if (!document.getElementById('detailView').classList.contains('hidden') && cart.restaurantId) {
        const restaurant = allRestaurants.find(r => r.id === cart.restaurantId);
        if (restaurant) {
            // Fetch fresh menu data
            fetch(`${API}/api/restaurants/${restaurant.id}`)
                .then(r => r.json())
                .then(data => renderMenu(data))
                .catch(() => {});
        }
    } else if (!document.getElementById('detailView').classList.contains('hidden')) {
        // If cart is empty, still need to update buttons for current restaurant
        const detailName = document.querySelector('.detail-name');
        if (detailName) {
            const r = allRestaurants.find(rest => rest.name === detailName.textContent);
            if (r) {
                fetch(`${API}/api/restaurants/${r.id}`)
                    .then(res => res.json())
                    .then(data => renderMenu(data))
                    .catch(() => {});
            }
        }
    }
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    const total = cart.items.reduce((s, i) => s + i.quantity, 0);
    badge.textContent = total;
    badge.classList.toggle('show', total > 0);
}

function toggleCart() {
    const overlay = document.getElementById('cartOverlay');
    const sidebar = document.getElementById('cartSidebar');
    const isOpen = sidebar.classList.contains('open');

    if (isOpen) {
        overlay.classList.remove('open');
        sidebar.classList.remove('open');
        document.body.style.overflow = '';
    } else {
        overlay.classList.add('open');
        sidebar.classList.add('open');
        document.body.style.overflow = 'hidden';
        renderCartItems();
    }
}

function renderCartItems() {
    const itemsEl = document.getElementById('cartItems');
    const emptyEl = document.getElementById('cartEmpty');
    const footerEl = document.getElementById('cartFooter');

    if (cart.items.length === 0) {
        emptyEl.style.display = 'block';
        itemsEl.innerHTML = '';
        footerEl.style.display = 'none';
        return;
    }

    emptyEl.style.display = 'none';
    footerEl.style.display = 'block';

    let html = `<div class="cart-restaurant-name"><span class="rest-icon">&#127860;</span> ${cart.restaurantName}</div>`;

    cart.items.forEach(item => {
        html += `
            <div class="cart-item">
                <div class="cart-item-veg ${item.veg ? '' : 'nv'}"></div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">&#8377;${item.price}</div>
                </div>
                <div class="cart-item-qty">
                    <button onclick="updateCartItem('${cart.restaurantId}','${escapeHtml(cart.restaurantName)}','${item.itemId}',-1,'${escapeHtml(item.name)}',${item.price},${item.veg})">-</button>
                    <span class="cart-qty-num">${item.quantity}</span>
                    <button onclick="updateCartItem('${cart.restaurantId}','${escapeHtml(cart.restaurantName)}','${item.itemId}',1,'${escapeHtml(item.name)}',${item.price},${item.veg})">+</button>
                </div>
                <div class="cart-item-total">&#8377;${item.price * item.quantity}</div>
            </div>
        `;
    });

    itemsEl.innerHTML = html;

    // Update totals
    const subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const delivery = 30;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + delivery + tax;

    document.getElementById('cartSubtotal').innerHTML = `&#8377;${subtotal}`;
    document.getElementById('cartDelivery').innerHTML = `&#8377;${delivery}`;
    document.getElementById('cartTax').innerHTML = `&#8377;${tax}`;
    document.getElementById('cartTotal').innerHTML = `&#8377;${total}`;
}

// ========== PLACE ORDER ==========
async function placeOrder() {
    if (cart.items.length === 0) return;

    const btn = document.getElementById('placeOrderBtn');
    btn.disabled = true;
    btn.textContent = 'Placing order...';

    try {
        const res = await fetch(`${API}/api/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: 'user_web',
                restaurantId: cart.restaurantId,
                items: cart.items.map(i => ({ itemId: i.itemId, quantity: i.quantity }))
            })
        });

        const data = await res.json();
        currentOrderId = data.order.id;

        // Close cart
        toggleCart();

        // Save order details for tracking
        const orderForTracking = {
            ...data.order,
            cartItems: [...cart.items]
        };

        // Clear cart
        cart = { restaurantId: null, restaurantName: '', items: [] };
        saveCartToStorage();
        updateCartBadge();

        // Show tracking
        showOrderTracking(orderForTracking);
        showToast('Order placed successfully!');

    } catch (e) {
        console.error('Order failed:', e);
        showToast('Failed to place order. Please try again.');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Place Order';
    }
}

// ========== ORDER TRACKING ==========
function showOrderTracking(order) {
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('detailView').classList.add('hidden');
    document.getElementById('trackingView').classList.remove('hidden');

    const states = ['placed', 'accepted', 'preparing', 'picked_up', 'delivered'];
    const stateLabels = ['Placed', 'Accepted', 'Preparing', 'Picked Up', 'Delivered'];
    const stateIcons = ['&#x1F4E6;', '&#x2705;', '&#x1F373;', '&#x1F6F5;', '&#x1F3E0;'];
    const currentIndex = states.indexOf(order.state);

    const items = order.cartItems || order.items || [];
    const subtotal = items.reduce((s, i) => s + (i.price * i.quantity), 0);
    const delivery = 30;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + delivery + tax;

    const card = document.getElementById('trackingCard');
    card.innerHTML = `
        <div class="tracking-success-icon">&#x1F389;</div>
        <h2 class="tracking-title">Order ${order.state === 'delivered' ? 'Delivered!' : 'Confirmed!'}</h2>
        <div class="tracking-order-id">${order.id}</div>
        <div class="tracking-restaurant">${order.restaurantName}</div>

        <div class="tracking-progress">
            <div class="tracking-progress-bar" style="width: ${currentIndex / (states.length - 1) * 100}%"></div>
            ${states.map((s, i) => `
                <div class="tracking-step ${i <= currentIndex ? 'active' : ''}">
                    <div class="tracking-step-dot">${stateIcons[i]}</div>
                    <div class="tracking-step-label">${stateLabels[i]}</div>
                </div>
            `).join('')}
        </div>

        <div class="tracking-eta" id="trackingEta">
            <div class="tracking-eta-label">Estimated Delivery</div>
            <div class="tracking-eta-value" id="etaValue">Calculating...</div>
            <div class="tracking-eta-breakdown" id="etaBreakdown"></div>
        </div>

        <div class="tracking-items">
            <div class="tracking-items-header">Order Items</div>
            ${items.map(i => `
                <div class="tracking-item-row">
                    <span class="item-name">${i.name}</span>
                    <span class="item-qty">x${i.quantity}</span>
                    <span class="item-price">&#8377;${i.price * i.quantity}</span>
                </div>
            `).join('')}
            <div class="tracking-total-row">
                <span>Total (incl. taxes)</span>
                <span>&#8377;${total}</span>
            </div>
        </div>

        <div class="tracking-actions">
            <button class="tracking-btn primary" onclick="goHome()">Order More</button>
            <button class="tracking-btn outline" onclick="goHome()">Back to Home</button>
        </div>
    `;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Fetch ETA
    fetchETA(order.restaurantId);

    // Start auto-advance simulation
    startAutoAdvance(order.id, currentIndex);
}

async function fetchETA(restaurantId) {
    try {
        const res = await fetch(`${API}/api/eta/${restaurantId}`);
        const data = await res.json();
        const etaEl = document.getElementById('etaValue');
        const breakEl = document.getElementById('etaBreakdown');
        if (etaEl) {
            etaEl.textContent = `${data.totalETA} minutes`;
            breakEl.textContent = data.breakdown;
        }
    } catch (e) {
        console.error('ETA fetch failed:', e);
    }
}

function startAutoAdvance(orderId, currentIndex) {
    if (advanceTimer) clearInterval(advanceTimer);

    const states = ['placed', 'accepted', 'preparing', 'picked_up', 'delivered'];
    let idx = currentIndex;

    advanceTimer = setInterval(async () => {
        if (idx >= states.length - 1) {
            clearInterval(advanceTimer);
            advanceTimer = null;
            return;
        }

        try {
            const res = await fetch(`${API}/api/orders/${orderId}/advance`, { method: 'POST' });
            const data = await res.json();
            idx = states.indexOf(data.order.state);

            // Update progress bar
            const bar = document.querySelector('.tracking-progress-bar');
            if (bar) bar.style.width = `${idx / (states.length - 1) * 100}%`;

            // Update steps
            document.querySelectorAll('.tracking-step').forEach((step, i) => {
                step.classList.toggle('active', i <= idx);
            });

            // Update title
            const title = document.querySelector('.tracking-title');
            if (title && data.order.state === 'delivered') {
                title.textContent = 'Order Delivered!';
                document.querySelector('.tracking-success-icon').innerHTML = '&#x1F389;';
            }

        } catch (e) {
            console.error('Auto-advance failed:', e);
        }
    }, 4000);
}

// ========== STORAGE ==========
function saveCartToStorage() {
    try {
        localStorage.setItem('sd_cart', JSON.stringify(cart));
    } catch (e) {}
}

function loadCartFromStorage() {
    try {
        const saved = localStorage.getItem('sd_cart');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && parsed.items && parsed.items.length > 0) {
                cart = parsed;
            }
        }
    } catch (e) {}
}

// ========== TOAST ==========
function showToast(message) {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3000);
}

// ========== HELPERS ==========
function formatOrders(n) {
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return n;
}

function getPriceRange(restaurant) {
    const img = restaurant.image || '';
    const priceMap = {
        sushi: '&#8377;&#8377;&#8377;&#8377;',
        lebanese: '&#8377;&#8377;&#8377;',
        biryani: '&#8377;&#8377;&#8377;',
        indian: '&#8377;&#8377;&#8377;',
        punjabi: '&#8377;&#8377;',
        pizza: '&#8377;&#8377;&#8377;',
        burger: '&#8377;&#8377;',
        pasta: '&#8377;&#8377;&#8377;',
        chinese: '&#8377;&#8377;',
        dosa: '&#8377;',
        momos: '&#8377;',
        rolls: '&#8377;',
        icecream: '&#8377;&#8377;',
        cafe: '&#8377;',
    };
    return priceMap[img] || '&#8377;&#8377;';
}

function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

function escapeHtml(str) {
    return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}
