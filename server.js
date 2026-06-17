const express = require('express');
const cors = require('cors');
const path = require('path');

const { Trie } = require('./dsa/trie');
const { MinHeap, MaxHeap } = require('./dsa/heap');
const { Graph } = require('./dsa/graph');
const { Queue, ORDER_STATES, getNextState, getStateProgress } = require('./dsa/queue');
const { optimizeDeliveryRoute } = require('./dsa/greedy');
const { RESTAURANTS, MENUS, RIDERS, CITY_NODES, CITY_EDGES } = require('./data/seed');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============== INITIALIZE DSA STRUCTURES ==============

// 1. Trie — Restaurant search
const restaurantTrie = new Trie();
RESTAURANTS.forEach(r => {
    restaurantTrie.insert(r.name, r);
    restaurantTrie.insert(r.cuisine, r);
});
// Also insert food items
Object.entries(MENUS).forEach(([rId, items]) => {
    const restaurant = RESTAURANTS.find(r => r.id === rId);
    items.forEach(item => {
        restaurantTrie.insert(item.name, { ...restaurant, matchedItem: item.name });
    });
});

// 2. Graph — City road network
const cityGraph = new Graph();
CITY_EDGES.forEach(e => cityGraph.addEdge(e.from, e.to, e.weight, e.road));

// 3. Order Queue
const orderQueue = new Queue();
const allOrders = [];
let orderCounter = 1000;

// 4. User order history for recommendations
const userHistory = {};

// ============== API ROUTES ==============

// --- SEARCH (Trie) ---
app.get('/api/search', (req, res) => {
    const { q } = req.query;
    if (!q || q.length < 1) return res.json({ results: [], steps: [] });

    const results = restaurantTrie.searchPrefix(q);
    const steps = restaurantTrie.getTraversalSteps(q);

    // Deduplicate by restaurant id
    const seen = new Set();
    const unique = results.filter(r => {
        if (seen.has(r.data.id)) return false;
        seen.add(r.data.id);
        return true;
    }).slice(0, 8);

    res.json({
        results: unique.map(r => r.data),
        steps,
        algorithm: 'Trie',
        complexity: `O(${q.length}) — traversed ${q.length} nodes`
    });
});

// --- RESTAURANTS ---
app.get('/api/restaurants', (req, res) => {
    res.json(RESTAURANTS);
});

app.get('/api/restaurants/:id', (req, res) => {
    const r = RESTAURANTS.find(r => r.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'Not found' });
    res.json({ ...r, menu: MENUS[r.id] || [] });
});

// --- MENU ---
app.get('/api/menu/:restaurantId', (req, res) => {
    const menu = MENUS[req.params.restaurantId] || [];
    res.json(menu);
});

// --- ORDER (Queue + State Machine) ---
app.post('/api/orders', (req, res) => {
    const { userId, restaurantId, items, deliveryLocation } = req.body;
    const restaurant = RESTAURANTS.find(r => r.id === restaurantId);
    if (!restaurant) return res.status(400).json({ error: 'Invalid restaurant' });

    const menuItems = MENUS[restaurantId] || [];
    const orderItems = items.map(i => {
        const mi = menuItems.find(m => m.id === i.itemId);
        return { ...mi, quantity: i.quantity };
    }).filter(Boolean);

    const total = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const maxPrep = Math.max(...orderItems.map(i => i.prepTime || 15));

    const order = {
        id: `ORD${++orderCounter}`,
        userId: userId || 'guest',
        restaurantId,
        restaurantName: restaurant.name,
        items: orderItems,
        total,
        state: 'placed',
        progress: getStateProgress('placed'),
        prepTime: maxPrep,
        createdAt: new Date().toISOString(),
        deliveryLocation: deliveryLocation || { lat: 28.4600, lng: 77.0275 },
        rider: null,
        eta: null,
        stateHistory: [{ state: 'placed', at: new Date().toISOString() }]
    };

    allOrders.push(order);
    orderQueue.enqueue(order);

    // Track for recommendations
    if (!userHistory[order.userId]) userHistory[order.userId] = [];
    orderItems.forEach(i => userHistory[order.userId].push(i.name));

    res.json({
        order,
        queuePosition: orderQueue.size,
        algorithm: 'Queue (FIFO)',
        message: `Order ${order.id} placed. Position in queue: ${orderQueue.size}`
    });
});

app.get('/api/orders', (req, res) => {
    res.json(allOrders.slice().reverse());
});

app.get('/api/orders/:id', (req, res) => {
    const order = allOrders.find(o => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
});

// Advance order state
app.post('/api/orders/:id/advance', (req, res) => {
    const order = allOrders.find(o => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const nextState = getNextState(order.state);
    if (!nextState) return res.json({ order, message: 'Order already delivered' });

    order.state = nextState;
    order.progress = getStateProgress(nextState);
    order.stateHistory.push({ state: nextState, at: new Date().toISOString() });

    // Auto-assign rider when accepted
    if (nextState === 'accepted' && !order.rider) {
        const assigned = assignRider(order);
        if (assigned) order.rider = assigned;
    }

    // Calculate ETA when picked up
    if (nextState === 'picked_up') {
        order.eta = calculateETA(order);
    }

    res.json({
        order,
        stateFlow: ORDER_STATES,
        currentIndex: ORDER_STATES.indexOf(nextState)
    });
});

// --- RIDER ASSIGNMENT (Heap) ---
function assignRider(order) {
    const restaurant = RESTAURANTS.find(r => r.id === order.restaurantId);
    if (!restaurant) return null;

    const heap = new MinHeap((a, b) => a.distance - b.distance);
    const available = RIDERS.filter(r => r.status === 'available');

    available.forEach(rider => {
        const dx = (rider.location.lat - restaurant.location.lat) * 111;
        const dy = (rider.location.lng - restaurant.location.lng) * 111 * Math.cos(rider.location.lat * Math.PI / 180);
        const dist = Math.sqrt(dx * dx + dy * dy);
        heap.insert({ ...rider, distance: Math.round(dist * 100) / 100 });
    });

    const nearest = heap.extractMin();
    if (nearest) {
        const rider = RIDERS.find(r => r.id === nearest.id);
        if (rider) rider.status = 'on_delivery';
        return { id: nearest.id, name: nearest.name, distance: nearest.distance, vehicle: nearest.vehicle };
    }
    return null;
}

app.get('/api/riders/assign/:restaurantId', (req, res) => {
    const restaurant = RESTAURANTS.find(r => r.id === req.params.restaurantId);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

    const heap = new MinHeap((a, b) => a.distance - b.distance);
    const available = RIDERS.filter(r => r.status === 'available');
    const insertSteps = [];

    available.forEach(rider => {
        const dx = (rider.location.lat - restaurant.location.lat) * 111;
        const dy = (rider.location.lng - restaurant.location.lng) * 111 * Math.cos(rider.location.lat * Math.PI / 180);
        const dist = Math.round(Math.sqrt(dx * dx + dy * dy) * 100) / 100;
        heap.insert({ ...rider, distance: dist });
        insertSteps.push({ rider: rider.name, distance: dist });
    });

    const ranked = [];
    while (heap.size > 0) ranked.push(heap.extractMin());

    res.json({
        restaurant: restaurant.name,
        riders: ranked,
        steps: insertSteps,
        algorithm: 'Min Heap',
        complexity: `O(n log n) — ${available.length} riders processed`
    });
});

// --- ROUTE FINDING (Dijkstra) ---
app.get('/api/route/:from/:to', (req, res) => {
    const result = cityGraph.dijkstra(req.params.from, req.params.to);
    const pathNames = result.path.map(id => {
        const node = CITY_NODES.find(n => n.id === id);
        return node ? node.name : id;
    });

    res.json({
        ...result,
        pathNames,
        nodes: CITY_NODES,
        edges: CITY_EDGES,
        algorithm: 'Dijkstra\'s Shortest Path',
        complexity: 'O((V + E) log V)'
    });
});

app.get('/api/route/nodes', (req, res) => {
    res.json({ nodes: CITY_NODES, edges: CITY_EDGES });
});

// --- ETA CALCULATION ---
function calculateETA(order) {
    const restaurant = RESTAURANTS.find(r => r.id === order.restaurantId);
    const prepTime = order.prepTime || 15;
    const routeTime = 8 + Math.floor(Math.random() * 7); // Simulated
    const trafficDelay = Math.floor(Math.random() * 5);
    return { prepTime, routeTime, trafficDelay, total: prepTime + routeTime + trafficDelay };
}

app.get('/api/eta/:restaurantId', (req, res) => {
    const restaurant = RESTAURANTS.find(r => r.id === req.params.restaurantId);
    if (!restaurant) return res.status(404).json({ error: 'Not found' });

    const prepTime = 15;
    const routeTime = 8 + Math.floor(Math.random() * 7);
    const trafficDelay = Math.floor(Math.random() * 5);

    res.json({
        restaurant: restaurant.name,
        prepTime,
        routeTime,
        trafficDelay,
        totalETA: prepTime + routeTime + trafficDelay,
        breakdown: `Food Prep (${prepTime}min) + Route (${routeTime}min) + Traffic (${trafficDelay}min)`,
        algorithm: 'Graph output + weighted sum'
    });
});

// --- RECOMMENDATIONS (HashMap) ---
app.get('/api/recommendations/:userId', (req, res) => {
    const history = userHistory[req.params.userId] || [];
    if (history.length === 0) {
        // Cold start — recommend popular
        const popular = [...RESTAURANTS].sort((a, b) => b.orders - a.orders).slice(0, 5);
        return res.json({ recommendations: popular, method: 'popularity', algorithm: 'Max Heap (Top-K)' });
    }

    // Frequency map
    const freqMap = {};
    history.forEach(item => { freqMap[item] = (freqMap[item] || 0) + 1; });
    const sorted = Object.entries(freqMap).sort((a, b) => b[1] - a[1]);
    const topItems = sorted.slice(0, 3).map(([name]) => name);

    // Find restaurants with similar items
    const recommended = [];
    for (const [rId, menu] of Object.entries(MENUS)) {
        const hasMatch = menu.some(m => topItems.some(t => m.name.toLowerCase().includes(t.toLowerCase()) || m.category.toLowerCase().includes(t.toLowerCase())));
        if (hasMatch) {
            const r = RESTAURANTS.find(r => r.id === rId);
            if (r) recommended.push(r);
        }
    }

    res.json({
        recommendations: recommended.slice(0, 5),
        frequencyMap: freqMap,
        topItems,
        method: 'content-based',
        algorithm: 'HashMap frequency analysis',
        complexity: 'O(n)'
    });
});

// --- TRENDING (Max Heap) ---
app.get('/api/trending', (req, res) => {
    const heap = new MaxHeap();
    RESTAURANTS.forEach(r => heap.insert({ ...r, value: r.orders }));

    const top = [];
    const k = Math.min(10, RESTAURANTS.length);
    for (let i = 0; i < k; i++) {
        const r = heap.extractMax();
        if (r) top.push(r);
    }

    res.json({
        trending: top,
        algorithm: 'Max Heap (Top-K)',
        complexity: `O(n log n) — extracted top ${k} from ${RESTAURANTS.length}`
    });
});

// --- MULTI-ORDER DELIVERY (Greedy) ---
app.post('/api/optimize-delivery', (req, res) => {
    const { riderLocation, deliveries } = req.body;

    // Demo data if none provided
    const rLoc = riderLocation || { lat: 28.4600, lng: 77.0270 };
    const dels = deliveries || [
        { id: 'd1', customerName: 'Ankit (Sec 29)', location: { lat: 28.4595, lng: 77.0266 }, orderId: 'ORD1001' },
        { id: 'd2', customerName: 'Priya (DLF Ph3)', location: { lat: 28.4700, lng: 77.0350 }, orderId: 'ORD1002' },
        { id: 'd3', customerName: 'Rohit (Sec 56)', location: { lat: 28.4550, lng: 77.0200 }, orderId: 'ORD1003' },
        { id: 'd4', customerName: 'Sneha (MG Rd)', location: { lat: 28.4640, lng: 77.0330 }, orderId: 'ORD1004' },
    ];

    const result = optimizeDeliveryRoute(rLoc, dels);

    res.json({
        ...result,
        algorithm: 'Greedy (Nearest Neighbor)',
        complexity: `O(n²) — ${dels.length} deliveries optimized`
    });
});

// --- ORDER QUEUE STATUS ---
app.get('/api/queue', (req, res) => {
    res.json({
        pending: orderQueue.toArray().map(o => ({ id: o.id, restaurant: o.restaurantName, state: o.state })),
        size: orderQueue.size,
        totalProcessed: allOrders.length,
        algorithm: 'Queue (FIFO)'
    });
});

// Process next order in queue
app.post('/api/queue/process', (req, res) => {
    const order = orderQueue.dequeue();
    if (!order) return res.json({ message: 'Queue empty', processed: null });
    res.json({ message: `Processing ${order.id}`, processed: order, remaining: orderQueue.size });
});

// --- ANALYTICS (Aggregation) ---
app.get('/api/analytics', (req, res) => {
    const totalOrders = allOrders.length;
    const totalRevenue = allOrders.reduce((s, o) => s + o.total, 0);
    const activeRiders = RIDERS.filter(r => r.status === 'on_delivery').length;
    const avgDeliveryTime = 28; // simulated

    const ordersByRestaurant = {};
    allOrders.forEach(o => {
        ordersByRestaurant[o.restaurantName] = (ordersByRestaurant[o.restaurantName] || 0) + 1;
    });

    const stateBreakdown = {};
    ORDER_STATES.forEach(s => { stateBreakdown[s] = allOrders.filter(o => o.state === s).length; });

    res.json({
        totalOrders,
        totalRevenue,
        activeRiders,
        totalRiders: RIDERS.length,
        avgDeliveryTime,
        ordersByRestaurant,
        stateBreakdown,
        algorithm: 'Prefix Sum / Aggregation'
    });
});

// --- DSA INFO ---
app.get('/api/dsa-info', (req, res) => {
    res.json([
        { module: 'Search', concept: 'Autocomplete', dsa: 'Trie', complexity: 'O(L)', endpoint: '/api/search?q=piz' },
        { module: 'Rider Assignment', concept: 'Dispatch', dsa: 'Min Heap', complexity: 'O(n log n)', endpoint: '/api/riders/assign/r1' },
        { module: 'Route Planning', concept: 'Navigation', dsa: 'Dijkstra\'s Algorithm', complexity: 'O((V+E) log V)', endpoint: '/api/route/n1/n8' },
        { module: 'Recommendations', concept: 'Personalization', dsa: 'HashMap', complexity: 'O(n)', endpoint: '/api/recommendations/user1' },
        { module: 'Trending', concept: 'Top-K Rankings', dsa: 'Max Heap', complexity: 'O(n log n)', endpoint: '/api/trending' },
        { module: 'Order Processing', concept: 'FIFO Workflow', dsa: 'Queue', complexity: 'O(1)', endpoint: '/api/queue' },
        { module: 'Multi Delivery', concept: 'Route Optimization', dsa: 'Greedy Algorithm', complexity: 'O(n²)', endpoint: '/api/optimize-delivery' },
        { module: 'Analytics', concept: 'Reporting', dsa: 'Prefix Sum', complexity: 'O(n)', endpoint: '/api/analytics' },
    ]);
});

// Serve pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'app.html')));
app.get('/app', (req, res) => res.redirect('/admin'));
app.get('/order', (req, res) => res.sendFile(path.join(__dirname, 'public', 'user.html')));
app.get('/signin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'signin.html')));
app.get('/signup', (req, res) => res.sendFile(path.join(__dirname, 'public', 'signup.html')));

const PORT = process.env.PORT || 3006;
app.listen(PORT, () => console.log(`Smart Delivery running on http://localhost:${PORT}`));
