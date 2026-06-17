// ============================================================
// GREEDY ALGORITHM — Multi-Order Delivery Optimization
// ============================================================
//
// THE PROBLEM:
// A rider has picked up 4 orders from different restaurants.
// They need to deliver all 4. What's the best sequence?
//
// This is a simplified version of the famous TRAVELLING
// SALESMAN PROBLEM (TSP) — one of the most studied problems
// in computer science.
//
// APPROACHES:
//
// 1. BRUTE FORCE — Try ALL permutations
//    4 deliveries = 4! = 24 combinations
//    10 deliveries = 10! = 3,628,800 combinations
//    20 deliveries = 20! = 2.4 * 10^18 combinations
//    Time: O(n!) — IMPOSSIBLY slow for even moderate n
//
// 2. GREEDY — Choose nearest customer at each step
//    4 deliveries = 4 + 3 + 2 + 1 = 10 comparisons
//    10 deliveries = ~55 comparisons
//    20 deliveries = ~210 comparisons
//    Time: O(n²) — FAST and practical
//
// GREEDY STRATEGY: "Nearest Neighbor"
// At each step, deliver to the CLOSEST undelivered customer.
// This is a "locally optimal" choice — best for right now.
//
// IS IT ALWAYS OPTIMAL?
// No! Greedy doesn't guarantee the global optimum.
// But for delivery routing, it gives results within 25%
// of optimal in practice — good enough for real-time dispatch.
//
// EXAMPLE:
//   Rider at: Sector 29
//   Customers: A(0.3km), B(1.5km), C(0.9km), D(1.1km)
//
//   Step 1: Compare all → A is nearest (0.3km) → Deliver to A
//   Step 2: From A, compare B,C,D → C is nearest (0.7km) → Deliver to C
//   Step 3: From C, compare B,D → D is nearest (0.9km) → Deliver to D
//   Step 4: Only B left → Deliver to B (1.2km)
//   Total: 0.3 + 0.7 + 0.9 + 1.2 = 3.1 km
//
// REAL-WORLD USAGE:
//   Amazon delivery route planning, Uber Pool ride sequencing,
//   Swiggy multi-restaurant pickup, DHL package routing
// ============================================================

function optimizeDeliveryRoute(riderLocation, deliveries) {
    const remaining = [...deliveries]; // Copy — don't mutate original
    const route = [];                  // Optimized delivery sequence
    let current = { ...riderLocation }; // Rider's current position
    let totalDistance = 0;
    const steps = [];                  // Step-by-step log for visualization

    // GREEDY LOOP: Keep picking nearest until all delivered
    while (remaining.length > 0) {
        let nearestIdx = 0;
        let nearestDist = Infinity;
        const distances = [];

        // Compare distance to ALL remaining customers
        // This inner loop makes it O(n²) overall
        for (let i = 0; i < remaining.length; i++) {
            const dist = haversineDistance(current, remaining[i].location);
            distances.push({ delivery: remaining[i], distance: dist });

            // Track the nearest one
            if (dist < nearestDist) {
                nearestDist = dist;
                nearestIdx = i;
            }
        }

        // GREEDY CHOICE: Pick the nearest customer
        const chosen = remaining.splice(nearestIdx, 1)[0]; // Remove from remaining
        totalDistance += nearestDist;
        route.push({ ...chosen, distance: nearestDist, totalSoFar: totalDistance });

        // Log this step for visualization
        // Shows all options considered and which was chosen
        steps.push({
            current: { ...current },
            options: distances.map(d => ({
                name: d.delivery.customerName,
                distance: Math.round(d.distance * 100) / 100,
                chosen: d.delivery.id === chosen.id  // Highlight the chosen one
            })),
            chosen: chosen.customerName,
            distance: Math.round(nearestDist * 100) / 100
        });

        // Move rider to the delivered customer's location
        current = chosen.location;
    }

    return {
        route,                                             // Optimized delivery sequence
        totalDistance: Math.round(totalDistance * 100) / 100, // Total km
        steps                                              // Visualization data
    };
}

// HAVERSINE DISTANCE — Calculate distance between two lat/lng points
//
// The real Haversine formula accounts for Earth's curvature.
// For short distances within a city, we use a simplified
// Euclidean approximation:
//   - 1 degree latitude ≈ 111 km
//   - 1 degree longitude ≈ 111 * cos(latitude) km
//
// This is accurate enough for distances under 50 km
function haversineDistance(a, b) {
    const dx = (a.lat - b.lat) * 111;  // Latitude difference → km
    const dy = (a.lng - b.lng) * 111 * Math.cos(a.lat * Math.PI / 180); // Longitude → km (adjusted for latitude)
    return Math.sqrt(dx * dx + dy * dy); // Pythagorean theorem
}

module.exports = { optimizeDeliveryRoute, haversineDistance };
