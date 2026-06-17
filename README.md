# Smart Food Delivery & Dispatch System

> Not just a Zomato clone — the **brain** behind it. A full-stack food delivery system that implements real Computer Science algorithms for search, dispatch, routing, and optimization.

Built by **Priya Yadav**

---

## What Makes This Different?

Most students build Login + CRUD + Order forms. This project demonstrates:

| Module | Real-World Concept | DSA Used | Complexity |
|--------|-------------------|----------|------------|
| Restaurant Search | Autocomplete | **Trie** | O(L) |
| Rider Assignment | Dispatch Engine | **Min Heap** | O(log n) |
| Route Planning | Navigation | **Dijkstra's Algorithm** | O((V+E) log V) |
| ETA Prediction | Time Estimation | **Graph + Weighted Sum** | O(V) |
| Recommendations | Personalization | **HashMap** | O(n) |
| Trending | Top-K Rankings | **Max Heap** | O(n log n) |
| Order Processing | FIFO Workflow | **Queue** | O(1) |
| Multi-Delivery | Route Optimization | **Greedy Algorithm** | O(n²) |
| Analytics | Dashboard Reporting | **Prefix Sum** | O(n) |

---

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript (vanilla — no framework dependency)
- **Backend**: Node.js, Express.js
- **Data Structures**: Trie, Min/Max Heap, Graph, Queue, HashMap
- **Algorithms**: Dijkstra's Shortest Path, Greedy Nearest Neighbor, FIFO Queue Processing
- **Data**: 15 Restaurants, 51 Menu Items, 8 Riders, 12-Node City Road Network

---

## Project Structure

```
smart-delivery/
├── server.js              # Express server with all API routes
├── package.json
├── dsa/
│   ├── trie.js            # Trie — autocomplete search
│   ├── heap.js            # Min/Max Heap — rider dispatch & trending
│   ├── graph.js           # Graph + Dijkstra — route planning
│   ├── queue.js           # Queue — order processing (FIFO)
│   └── greedy.js          # Greedy — multi-delivery optimization
├── data/
│   └── seed.js            # Restaurants, menus, riders, city graph data
└── public/
    ├── index.html          # Landing page (project overview)
    ├── style.css           # Landing page styles
    ├── app.html            # Interactive dashboard
    ├── app.css             # Dashboard styles
    └── app.js              # Dashboard logic
```

---

## How to Run

```bash
# Clone the repo
git clone https://github.com/priyayadav200/smart-delivery.git
cd smart-delivery

# Install dependencies
npm install

# Start the server
npm start

# Open in browser
# Landing page: http://localhost:3005
# Dashboard:    http://localhost:3005/app
```

---

## API Endpoints

| Endpoint | Method | DSA | Description |
|----------|--------|-----|-------------|
| `/api/search?q=piz` | GET | Trie | Autocomplete search with traversal steps |
| `/api/restaurants` | GET | — | List all restaurants |
| `/api/restaurants/:id` | GET | — | Restaurant detail with menu |
| `/api/orders` | GET | — | All orders |
| `/api/orders` | POST | Queue | Place new order (enqueued FIFO) |
| `/api/orders/:id/advance` | POST | State Machine | Advance order state |
| `/api/riders/assign/:restaurantId` | GET | Min Heap | Rank riders by distance |
| `/api/route/:from/:to` | GET | Dijkstra | Shortest path with execution log |
| `/api/optimize-delivery` | POST | Greedy | Optimize multi-order delivery route |
| `/api/trending` | GET | Max Heap | Top-K restaurants by orders |
| `/api/recommendations/:userId` | GET | HashMap | Personalized recommendations |
| `/api/analytics` | GET | Prefix Sum | Dashboard aggregated metrics |
| `/api/queue` | GET | Queue | Current order queue status |
| `/api/dsa-info` | GET | — | DSA concept map |

---

## Phases (Learning Roadmap)

1. **Phase 1** — Basic CRUD (Users, Restaurants, Menu, Orders)
2. **Phase 2** — Order State Machine (Queue-based FIFO processing)
3. **Phase 3** — Restaurant Search (Trie-based autocomplete)
4. **Phase 4** — Rider Assignment (Min Heap dispatch engine)
5. **Phase 5** — Route Planning (Graph + Dijkstra's algorithm)
6. **Phase 6** — ETA Prediction (Graph output + weighted calculations)
7. **Phase 7** — Recommendation Engine (HashMap frequency analysis)
8. **Phase 8** — Trending Restaurants (Max Heap Top-K extraction)
9. **Phase 9** — Multi-Order Delivery (Greedy nearest neighbor)
10. **Phase 10** — Live Tracking (WebSocket real-time updates)
11. **Phase 11** — Admin Analytics (Prefix Sum aggregation)

---

## Interview Talking Points

**"Where did you use DSA?"**
> I built a Smart Delivery Dispatch System with Trie-based search, Heap-based rider assignment, Dijkstra's route optimization, Greedy delivery planning, Queue-based order processing, and HashMap recommendations.

**"Why Trie over Array.filter()?"**
> Array filter is O(n) — scans every restaurant. Trie is O(L) where L is prefix length. With 10,000 restaurants, Trie completes in 3-4 character lookups.

**"How does rider assignment work?"**
> Calculate distance from each rider to restaurant, insert into Min Heap, extractMin gives nearest rider in O(log n). Same approach used by Swiggy/Uber.

**"Explain route optimization."**
> City modeled as weighted graph. Dijkstra finds shortest path. For multi-delivery, Greedy picks nearest customer at each step — O(n²) but effective in practice.

---

## License

MIT — Built for learning and placement interviews.
