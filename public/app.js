const API = '';

// ============== LEARN PANEL TOGGLE ==============
function toggleLearn(el) {
    const panel = el.closest('.learn-panel');
    if (panel) panel.classList.toggle('open');
}
// Also handle via event delegation for better click coverage
document.addEventListener('click', function(e) {
    const toggle = e.target.closest('.learn-toggle');
    if (toggle) {
        const panel = toggle.closest('.learn-panel');
        if (panel) panel.classList.toggle('open');
    }
});

// ============== MODULE NAVIGATION ==============
function showModule(name) {
    document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));
    document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('mod-' + name)?.classList.add('active');
    document.querySelector(`[data-module="${name}"]`)?.classList.add('active');

    // Load data when switching
    if (name === 'restaurants') loadRestaurants();
    if (name === 'trending') loadTrending();
    if (name === 'analytics') loadAnalytics();
    if (name === 'dsamap') loadDSAMap();
    if (name === 'riders') loadRiderDropdown();
    if (name === 'route') loadRouteDropdowns();
    if (name === 'orders') loadOrders();
}

// ============== TRIE SEARCH ==============
let trieTimer = null;
function trieSearch(query) {
    clearTimeout(trieTimer);
    if (!query) {
        document.getElementById('trieSteps').innerHTML = '<p class="empty-msg">Start typing to see Trie traversal...</p>';
        document.getElementById('trieResults').innerHTML = '<p class="empty-msg">Results will appear here</p>';
        document.getElementById('trieInfo').classList.remove('show');
        return;
    }
    trieTimer = setTimeout(async () => {
        const res = await fetch(`${API}/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();

        // Show traversal steps
        let stepsHTML = '';
        data.steps.forEach((s, i) => {
            stepsHTML += `<div class="step-item ${s.found ? 'found' : 'notfound'}">
                <div class="step-char">${s.char.toUpperCase()}</div>
                <div>
                    <strong>Depth ${s.depth}:</strong> Character '${s.char}'
                    ${s.found ? '&#x2714; Found in children' : '&#x2718; Not found — search ends'}
                    <br><small style="color:#999">Available: [${s.availableChildren.join(', ')}]</small>
                </div>
            </div>`;
        });
        document.getElementById('trieSteps').innerHTML = stepsHTML || '<p class="empty-msg">No traversal steps</p>';

        // Show results
        let resultsHTML = '';
        data.results.forEach(r => {
            resultsHTML += `<div class="result-item">
                <div>
                    <div class="result-name">${r.name}</div>
                    <div class="result-cuisine">${r.cuisine} · ${r.area}${r.matchedItem ? ` · Matched: ${r.matchedItem}` : ''}</div>
                </div>
                <div class="result-rating">&#x2B50; ${r.rating}</div>
            </div>`;
        });
        document.getElementById('trieResults').innerHTML = resultsHTML || '<p class="empty-msg">No results found</p>';

        // Show algo info
        const info = document.getElementById('trieInfo');
        info.innerHTML = `&#x26A1; ${data.algorithm} — ${data.complexity} | Found ${data.results.length} results`;
        info.classList.add('show');
    }, 200);
}

// Top bar search
document.getElementById('searchInput').addEventListener('input', async function() {
    const q = this.value;
    const dd = document.getElementById('searchDropdown');
    if (!q) { dd.classList.remove('show'); return; }

    const res = await fetch(`${API}/api/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();

    if (data.results.length === 0) { dd.classList.remove('show'); return; }

    dd.innerHTML = data.results.map(r =>
        `<div class="search-item" onclick="goToRestaurant('${r.id}')">
            <strong>${r.name}</strong> — ${r.cuisine} · ${r.area}
        </div>`
    ).join('');
    dd.classList.add('show');
});

document.addEventListener('click', e => {
    if (!e.target.closest('.topbar-search')) document.getElementById('searchDropdown').classList.remove('show');
});

function goToRestaurant(id) {
    document.getElementById('searchDropdown').classList.remove('show');
    document.getElementById('searchInput').value = '';
    showModule('restaurants');
    setTimeout(() => showRestaurantDetail(id), 100);
}

// ============== RESTAURANTS ==============
const EMOJIS = { pizza:'&#x1F355;', burger:'&#x1F354;', indian:'&#x1F35B;', chinese:'&#x1F962;', biryani:'&#x1F35A;', pasta:'&#x1F35D;', dosa:'&#x1F95E;', momos:'&#x1F95F;', rolls:'&#x1F32F;', icecream:'&#x1F366;', punjabi:'&#x1F958;', sushi:'&#x1F363;', lebanese:'&#x1F959;', cafe:'&#x2615;' };

async function loadRestaurants() {
    const res = await fetch(`${API}/api/restaurants`);
    const data = await res.json();
    const grid = document.getElementById('restaurantGrid');
    const detail = document.getElementById('restaurantDetail');
    detail.style.display = 'none';
    grid.style.display = 'grid';

    grid.innerHTML = data.map(r => `
        <div class="rest-card" onclick="showRestaurantDetail('${r.id}')">
            <div class="rest-emoji">${EMOJIS[r.image] || '&#x1F37D;&#xFE0F;'}</div>
            <div class="rest-name">${r.name}</div>
            <div class="rest-cuisine">${r.cuisine} · ${r.area}</div>
            <div class="rest-meta">
                <span class="rest-rating">&#x2B50; ${r.rating}</span>
                <span>${r.orders.toLocaleString()} orders</span>
                <span>${r.deliveryTime}</span>
            </div>
        </div>
    `).join('');
}

async function showRestaurantDetail(id) {
    const res = await fetch(`${API}/api/restaurants/${id}`);
    const data = await res.json();
    const grid = document.getElementById('restaurantGrid');
    const detail = document.getElementById('restaurantDetail');
    grid.style.display = 'none';
    detail.style.display = 'block';

    detail.innerHTML = `
        <span class="detail-back" onclick="loadRestaurants()">&#x2190; Back to restaurants</span>
        <h2>${EMOJIS[data.image] || ''} ${data.name}</h2>
        <p style="color:var(--text-light);margin:4px 0 16px">${data.cuisine} · ${data.area} · &#x2B50; ${data.rating} · ${data.orders.toLocaleString()} orders</p>
        <h3 class="sub-title">Menu</h3>
        ${data.menu.map(m => `
            <div class="menu-item">
                <div style="display:flex;align-items:center;gap:10px">
                    <span class="menu-veg ${m.veg ? 'veg' : 'nonveg'}"></span>
                    <div>
                        <div class="menu-name">${m.name}</div>
                        <div class="menu-cat">${m.category} · Prep: ${m.prepTime}min</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:12px">
                    <span class="menu-price">&#x20B9;${m.price}</span>
                    <button class="order-btn" onclick="quickOrder('${data.id}','${m.id}')">+ Order</button>
                </div>
            </div>
        `).join('')}
    `;
}

async function quickOrder(restaurantId, itemId) {
    await fetch(`${API}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'user1', restaurantId, items: [{ itemId, quantity: 1 }] })
    });
    alert('Order placed! Check the Order Queue module.');
}

// ============== ORDERS ==============
async function loadOrders() {
    const [qRes, oRes] = await Promise.all([
        fetch(`${API}/api/queue`),
        fetch(`${API}/api/orders`)
    ]);
    const qData = await qRes.json();
    const orders = await oRes.json();

    // Queue
    const qBox = document.getElementById('orderQueue');
    if (qData.pending.length === 0) {
        qBox.innerHTML = '<p class="empty-msg">Queue is empty</p>';
    } else {
        qBox.innerHTML = qData.pending.map((q, i) => `
            <div class="queue-item">
                <span><span class="queue-pos">#${i + 1}</span> ${q.id} — ${q.restaurant}</span>
                <span style="font-size:0.75rem;color:var(--text-light)">${q.state}</span>
            </div>
        `).join('');
    }

    // Orders
    const oBox = document.getElementById('orderList');
    if (orders.length === 0) {
        oBox.innerHTML = '<p class="empty-msg">No orders yet. Place one!</p>';
    } else {
        const states = ['placed', 'accepted', 'preparing', 'picked_up', 'on_the_way', 'delivered'];
        oBox.innerHTML = orders.slice(0, 10).map(o => {
            const idx = states.indexOf(o.state);
            const stateBar = states.map((s, i) => {
                let cls = '';
                if (i < idx) cls = 'done';
                else if (i === idx) cls = 'current';
                return `<div class="state-step ${cls}"></div>`;
            }).join('');
            const stateLabels = states.map((s, i) =>
                `<span class="${i === idx ? 'active' : ''}">${s.replace('_', ' ')}</span>`
            ).join('');

            return `<div class="order-card">
                <div class="order-top">
                    <span class="order-id">${o.id}</span>
                    <span class="order-total">&#x20B9;${o.total}</span>
                </div>
                <div style="font-size:0.82rem;color:var(--text-light)">${o.restaurantName} · ${o.items.length} items</div>
                ${o.rider ? `<div style="font-size:0.78rem;margin-top:6px">&#x1F6F5; Rider: <strong>${o.rider.name}</strong> (${o.rider.distance} km)</div>` : ''}
                <div class="state-bar">${stateBar}</div>
                <div class="state-labels">${stateLabels}</div>
                ${o.state !== 'delivered' ? `<button class="btn-advance" onclick="advanceOrder('${o.id}')" style="margin-top:8px">Advance State &#x2192;</button>` : '<div style="color:#00B894;font-weight:600;font-size:0.82rem;margin-top:8px">&#x2714; Delivered</div>'}
            </div>`;
        }).join('');
    }
}

async function placeRandomOrder() {
    const restaurants = ['r1', 'r2', 'r3', 'r4', 'r5'];
    const rId = restaurants[Math.floor(Math.random() * restaurants.length)];
    const menuRes = await fetch(`${API}/api/menu/${rId}`);
    const menu = await menuRes.json();
    const item = menu[Math.floor(Math.random() * menu.length)];

    await fetch(`${API}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'user1', restaurantId: rId, items: [{ itemId: item.id, quantity: 1 + Math.floor(Math.random() * 2) }] })
    });
    loadOrders();
}

async function processQueue() {
    await fetch(`${API}/api/queue/process`, { method: 'POST' });
    loadOrders();
}

async function advanceOrder(id) {
    await fetch(`${API}/api/orders/${id}/advance`, { method: 'POST' });
    loadOrders();
}

// ============== RIDERS ==============
async function loadRiderDropdown() {
    const res = await fetch(`${API}/api/restaurants`);
    const data = await res.json();
    const sel = document.getElementById('riderRestaurant');
    if (sel.options.length <= 1) {
        data.forEach(r => {
            const opt = document.createElement('option');
            opt.value = r.id; opt.textContent = `${r.name} (${r.area})`;
            sel.appendChild(opt);
        });
    }
}

async function assignRiders() {
    const rId = document.getElementById('riderRestaurant').value;
    if (!rId) { document.getElementById('riderResult').innerHTML = ''; return; }

    const res = await fetch(`${API}/api/riders/assign/${rId}`);
    const data = await res.json();

    let html = `<div style="margin-bottom:16px;padding:12px;background:var(--orange-bg);border-radius:8px;font-size:0.85rem">
        <strong>&#x26A1; ${data.algorithm}</strong> — ${data.complexity}<br>
        Restaurant: <strong>${data.restaurant}</strong>
    </div>`;

    data.riders.forEach((r, i) => {
        html += `<div class="rider-card ${i === 0 ? 'best' : ''}">
            <div class="rider-info">
                <div class="rider-rank">${i + 1}</div>
                <div>
                    <div class="rider-name">${r.name}</div>
                    <div style="font-size:0.75rem;color:var(--text-light)">${r.vehicle} · ${r.deliveries} deliveries · &#x2B50; ${r.rating}</div>
                </div>
            </div>
            <div class="rider-dist">${r.distance} <small>km away</small></div>
        </div>`;
    });

    if (data.riders.length > 0) {
        html += `<div style="margin-top:12px;padding:12px;background:#E8F8F5;border-radius:8px;font-size:0.85rem;color:#00B894;font-weight:600">
            &#x2714; Assigned: ${data.riders[0].name} — nearest at ${data.riders[0].distance} km
        </div>`;
    }

    document.getElementById('riderResult').innerHTML = html;
}

// ============== ROUTE ==============
async function loadRouteDropdowns() {
    const res = await fetch(`${API}/api/route/nodes`);
    const data = await res.json();
    const fromSel = document.getElementById('routeFrom');
    const toSel = document.getElementById('routeTo');

    if (fromSel.options.length === 0) {
        data.nodes.forEach(n => {
            fromSel.add(new Option(n.name, n.id));
            toSel.add(new Option(n.name, n.id));
        });
        toSel.selectedIndex = data.nodes.length - 1;
    }
}

async function findRoute() {
    const from = document.getElementById('routeFrom').value;
    const to = document.getElementById('routeTo').value;
    if (from === to) { alert('Select different locations'); return; }

    const res = await fetch(`${API}/api/route/${from}/${to}`);
    const data = await res.json();

    let pathVisual = data.pathNames.map(n => `<span class="path-node">${n}</span>`).join('<span class="path-arrow">&#x2192;</span>');

    let logHTML = data.steps.map(s => {
        if (s.action === 'visit') {
            const nodeName = data.nodes.find(n => n.id === s.node)?.name || s.node;
            return `<div class="log-line log-visit">&#x25B6; Visit: ${nodeName} (distance: ${s.distance} min)</div>`;
        }
        if (s.action === 'update') {
            const fromName = data.nodes.find(n => n.id === s.from)?.name || s.from;
            const toName = data.nodes.find(n => n.id === s.to)?.name || s.to;
            return `<div class="log-line log-update">&nbsp;&nbsp;&#x2192; Update ${toName}: ${s.oldDist === Infinity ? '&#x221E;' : s.oldDist} &#x2192; ${s.newDist} min (via ${fromName})</div>`;
        }
        return '';
    }).join('');

    document.getElementById('routeResult').innerHTML = `
        <div class="route-info-box">
            <div class="route-stat">
                <div class="route-stat-item">
                    <label>Shortest Distance</label>
                    <span>${data.distance} <small>min</small></span>
                </div>
                <div class="route-stat-item">
                    <label>Stops</label>
                    <span>${data.path.length} <small>nodes</small></span>
                </div>
                <div class="route-stat-item">
                    <label>Algorithm</label>
                    <span style="font-size:0.9rem">${data.algorithm}</span>
                </div>
            </div>
            <h3 class="sub-title" style="margin-top:16px">Optimal Route</h3>
            <div class="route-path-visual">${pathVisual}</div>
            <h3 class="sub-title">Algorithm Steps (Dijkstra Execution Log)</h3>
            <div class="step-log">${logHTML}</div>
        </div>
    `;
}

// ============== MULTI-DELIVERY ==============
async function optimizeDelivery() {
    const res = await fetch(`${API}/api/optimize-delivery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
    });
    const data = await res.json();

    let html = `<div style="margin:16px 0;padding:12px;background:var(--orange-bg);border-radius:8px;font-size:0.85rem">
        <strong>&#x26A1; ${data.algorithm}</strong> — ${data.complexity}<br>
        Total distance: <strong>${data.totalDistance} km</strong>
    </div>`;

    data.steps.forEach((s, i) => {
        html += `<div class="delivery-step">
            <span class="delivery-step-num">${i + 1}</span>
            <span class="delivery-chosen">Deliver to: ${s.chosen}</span>
            <span style="margin-left:12px;color:var(--orange);font-weight:700">${s.distance} km</span>
            <div class="delivery-options">
                ${s.options.map(o => `<span class="delivery-opt ${o.chosen ? 'chosen' : ''}">${o.name}: ${o.distance} km</span>`).join('')}
            </div>
        </div>`;
    });

    html += `<div style="margin-top:16px;padding:16px;background:#E8F8F5;border-radius:8px">
        <strong style="color:#00B894">Greedy Insight:</strong>
        <span style="font-size:0.85rem;color:var(--text-light)"> At each step, the algorithm picks the nearest undelivered customer. This greedy choice gives a good (not always optimal) total distance of ${data.totalDistance} km.</span>
    </div>`;

    document.getElementById('deliveryResult').innerHTML = html;
}

// ============== TRENDING ==============
async function loadTrending() {
    const res = await fetch(`${API}/api/trending`);
    const data = await res.json();
    const maxOrders = data.trending[0]?.orders || 1;

    let html = `<div style="margin-bottom:16px;padding:12px;background:var(--orange-bg);border-radius:8px;font-size:0.85rem">
        <strong>&#x26A1; ${data.algorithm}</strong> — ${data.complexity}
    </div>`;

    data.trending.forEach((r, i) => {
        const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
        const pct = Math.round((r.orders / maxOrders) * 100);
        html += `<div class="trending-card">
            <div class="trending-rank ${rankClass}">#${i + 1}</div>
            <div style="flex:1">
                <div class="trending-name">${r.name}</div>
                <div class="trending-cuisine">${r.cuisine} · ${r.area} · &#x2B50; ${r.rating}</div>
                <div class="trending-bar"><div class="trending-bar-fill" style="width:${pct}%"></div></div>
            </div>
            <div class="trending-orders">
                <div class="num">${r.orders.toLocaleString()}</div>
                <div class="label">orders</div>
            </div>
        </div>`;
    });

    document.getElementById('trendingResult').innerHTML = html;
}

// ============== ANALYTICS ==============
async function loadAnalytics() {
    const res = await fetch(`${API}/api/analytics`);
    const data = await res.json();

    let html = `<div class="analytics-grid">
        <div class="analytics-card">
            <div class="analytics-num">${data.totalOrders}</div>
            <div class="analytics-label">Total Orders</div>
        </div>
        <div class="analytics-card">
            <div class="analytics-num">&#x20B9;${data.totalRevenue.toLocaleString()}</div>
            <div class="analytics-label">Total Revenue</div>
        </div>
        <div class="analytics-card">
            <div class="analytics-num">${data.activeRiders}/${data.totalRiders}</div>
            <div class="analytics-label">Active Riders</div>
        </div>
        <div class="analytics-card">
            <div class="analytics-num">${data.avgDeliveryTime}m</div>
            <div class="analytics-label">Avg Delivery Time</div>
        </div>
    </div>`;

    // State breakdown
    const states = Object.entries(data.stateBreakdown);
    if (states.some(([, v]) => v > 0)) {
        html += `<h3 class="sub-title">Order State Breakdown</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:24px">
            ${states.map(([s, c]) => `<div style="padding:10px 18px;background:var(--card);border:1px solid var(--border);border-radius:8px;text-align:center">
                <div style="font-weight:700;font-size:1.1rem;color:var(--orange)">${c}</div>
                <div style="font-size:0.75rem;color:var(--text-light)">${s.replace('_', ' ')}</div>
            </div>`).join('')}
        </div>`;
    }

    // By restaurant
    const byRest = Object.entries(data.ordersByRestaurant);
    if (byRest.length > 0) {
        const maxO = Math.max(...byRest.map(([, v]) => v));
        html += `<h3 class="sub-title">Orders by Restaurant</h3>`;
        byRest.sort((a, b) => b[1] - a[1]).forEach(([name, count]) => {
            const pct = Math.round((count / maxO) * 100);
            html += `<div style="margin-bottom:8px">
                <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:3px">
                    <span>${name}</span><span style="font-weight:700;color:var(--orange)">${count}</span>
                </div>
                <div style="height:8px;background:#f0f0f0;border-radius:4px;overflow:hidden">
                    <div style="height:100%;width:${pct}%;background:var(--orange);border-radius:4px"></div>
                </div>
            </div>`;
        });
    }

    html += `<div style="margin-top:20px;padding:12px;background:var(--orange-bg);border-radius:8px;font-size:0.82rem;color:var(--orange);font-weight:500">
        &#x26A1; Algorithm: ${data.algorithm} — Pre-computed aggregates for instant dashboard
    </div>`;

    document.getElementById('analyticsResult').innerHTML = html;
}

// ============== DSA MAP ==============
async function loadDSAMap() {
    const res = await fetch(`${API}/api/dsa-info`);
    const data = await res.json();

    const chipColors = { 'Trie': 'trie', 'Min Heap': 'heap', 'Max Heap': 'heap', "Dijkstra's Algorithm": 'graph', 'HashMap': 'hash', 'Queue': 'queue', 'Greedy Algorithm': 'greedy', 'Prefix Sum': 'prefix' };

    let html = `<table class="dsamap-table">
        <thead><tr><th>Module</th><th>Concept</th><th>DSA</th><th>Complexity</th><th>Try It</th></tr></thead>
        <tbody>`;

    const moduleMap = { 'Search': 'search', 'Rider Assignment': 'riders', 'Route Planning': 'route', 'Recommendations': 'restaurants', 'Trending': 'trending', 'Order Processing': 'orders', 'Multi Delivery': 'delivery', 'Analytics': 'analytics' };

    data.forEach(d => {
        const chip = chipColors[d.dsa] || '';
        html += `<tr>
            <td><strong>${d.module}</strong></td>
            <td>${d.concept}</td>
            <td><span class="dsa-chip ${chip}">${d.dsa}</span></td>
            <td><code>${d.complexity}</code></td>
            <td><button class="try-btn" onclick="showModule('${moduleMap[d.module] || 'search'}')">Try &#x2192;</button></td>
        </tr>`;
    });

    html += '</tbody></table>';
    document.getElementById('dsaMapResult').innerHTML = html;
}

// ============== INIT ==============
document.addEventListener('DOMContentLoaded', () => {
    showModule('search');
});
