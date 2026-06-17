// ============================================================
// GRAPH + DIJKSTRA'S ALGORITHM — Route Optimization
// ============================================================
//
// WHAT IS A GRAPH?
// A graph is a collection of nodes (vertices) connected by
// edges. In our case:
//   - Nodes = City locations (Sector 29, DLF Phase 3, etc.)
//   - Edges = Roads connecting them
//   - Weights = Distance/time on each road
//
// WHY WEIGHTED GRAPH?
// Not all roads are equal. Sector 29 → Sector 14 might be
// 3 minutes, but Sector 29 → Huda Market is only 2 minutes.
// We need weights to represent these differences.
//
// REPRESENTATION: Adjacency List
//   {
//     "Sector 29": [
//       { node: "Sector 14", weight: 3 },
//       { node: "Huda Market", weight: 2 }
//     ],
//     "Sector 14": [
//       { node: "Sector 29", weight: 3 },
//       { node: "Golf Course", weight: 2 }
//     ]
//   }
//
// DIJKSTRA'S ALGORITHM:
// Finds the shortest path from one node to another in a
// weighted graph. Named after Edsger Dijkstra (1959).
//
// KEY IDEA: At each step, visit the unvisited node with the
// smallest known distance. Update distances to its neighbors.
//
// STEP-BY-STEP EXAMPLE:
//   Find shortest path: Sector 29 → Cyber Hub
//
//   Initial: distances = { Sec29: 0, all others: Infinity }
//
//   Visit Sec29 (dist=0):
//     Update Sec14: 0+3=3, Huda: 0+2=2, Sec43: 0+4=4
//
//   Visit Huda (dist=2, smallest unvisited):
//     Update Sec15: 2+3=5, Sec47: 2+2=4
//
//   Visit Sec14 (dist=3):
//     Update GolfCourse: 3+2=5, Sec15: min(5, 3+1)=4
//
//   ... continues until Cyber Hub is visited
//
// TIME COMPLEXITY: O((V + E) log V) with priority queue
//   V = 12 locations, E = 18 roads in our city
//
// WHY NOT BFS?
// BFS works for unweighted graphs (all edges = 1).
// But roads have different distances, so BFS might find
// a path with fewer stops but longer total distance.
//
// REAL-WORLD USAGE:
//   Google Maps, Uber route planning, network routing
//   (Google actually uses A*, an extension of Dijkstra)
// ============================================================

class Graph {
    constructor() {
        // Adjacency list: each node maps to array of { node, weight }
        this.adjacencyList = {};
    }

    // Add a node (location) to the graph
    addNode(node) {
        if (!this.adjacencyList[node]) {
            this.adjacencyList[node] = [];
        }
    }

    // Add an edge (road) between two nodes
    // Undirected: if A → B exists, B → A also exists (two-way road)
    addEdge(from, to, weight, roadName = '') {
        this.addNode(from);
        this.addNode(to);
        this.adjacencyList[from].push({ node: to, weight, roadName });
        this.adjacencyList[to].push({ node: from, weight, roadName });
    }

    // Get all nodes in the graph
    getNodes() { return Object.keys(this.adjacencyList); }

    // Get all edges (deduplicated — each road listed once, not twice)
    getEdges() {
        const edges = [];
        const seen = new Set();
        for (const [from, neighbors] of Object.entries(this.adjacencyList)) {
            for (const { node: to, weight, roadName } of neighbors) {
                const key = [from, to].sort().join('-');
                if (!seen.has(key)) {
                    seen.add(key);
                    edges.push({ from, to, weight, roadName });
                }
            }
        }
        return edges;
    }

    // ========================================================
    // DIJKSTRA'S SHORTEST PATH ALGORITHM
    // ========================================================
    //
    // Input: start node, end node
    // Output: shortest distance, path, and step-by-step log
    //
    // Algorithm:
    // 1. Set distance to start = 0, all others = Infinity
    // 2. While there are unvisited nodes:
    //    a. Pick unvisited node with SMALLEST known distance
    //    b. For each neighbor:
    //       - Calculate new_distance = current_distance + edge_weight
    //       - If new_distance < known distance, UPDATE it
    //       - Record which node we came from (for path reconstruction)
    //    c. Mark current node as visited
    // 3. Reconstruct path by following the "previous" chain backwards
    //
    dijkstra(start, end) {
        const distances = {};   // Shortest known distance to each node
        const previous = {};    // Which node leads to the shortest path
        const visited = new Set();
        const steps = [];       // Step-by-step log for visualization

        // STEP 1: Initialize all distances to Infinity
        // Only the start node gets distance 0
        for (const node of this.getNodes()) {
            distances[node] = Infinity;
            previous[node] = null;
        }
        distances[start] = 0;

        // STEP 2: Visit nodes one by one
        while (true) {
            // 2a. Find unvisited node with SMALLEST distance
            // (In production, you'd use a priority queue/min-heap here
            //  for O(log V) instead of O(V) linear scan)
            let current = null;
            let minDist = Infinity;
            for (const node of this.getNodes()) {
                if (!visited.has(node) && distances[node] < minDist) {
                    minDist = distances[node];
                    current = node;
                }
            }

            // If no reachable unvisited node, or we reached the destination
            if (current === null || current === end) break;

            // Mark as visited — we won't check this node again
            visited.add(current);

            // Log this step for visualization
            steps.push({
                action: 'visit',
                node: current,
                distance: distances[current],
                distances: { ...distances },
                visited: [...visited]
            });

            // 2b. Update distances to all neighbors
            for (const { node: neighbor, weight } of this.adjacencyList[current]) {
                if (visited.has(neighbor)) continue; // Skip visited nodes

                // KEY FORMULA: new distance = my distance + road distance
                const newDist = distances[current] + weight;

                // If this path is shorter than what we knew before, UPDATE
                if (newDist < distances[neighbor]) {
                    distances[neighbor] = newDist;
                    previous[neighbor] = current; // Remember how we got here

                    // Log the update for visualization
                    steps.push({
                        action: 'update',
                        from: current,
                        to: neighbor,
                        newDist,
                        oldDist: distances[neighbor] === newDist ? Infinity : distances[neighbor]
                    });
                }
            }
        }

        // STEP 3: Reconstruct the shortest path
        // Follow the "previous" chain from end back to start
        // Example: previous = { CyberHub: "DLF", DLF: "GolfCourse", GolfCourse: "Sec14", Sec14: "Sec29" }
        // Path: Sec29 → Sec14 → GolfCourse → DLF → CyberHub
        const path = [];
        let current = end;
        while (current) {
            path.unshift(current);         // Add to front of path
            current = previous[current];   // Move backwards
        }

        return {
            distance: distances[end],  // Shortest total distance
            path,                       // Array of nodes in order
            steps,                      // Visualization steps
            allDistances: distances     // All computed distances
        };
    }
}

module.exports = { Graph };
