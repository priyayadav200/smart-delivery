// ============================================================
// QUEUE DATA STRUCTURE — Order Processing (FIFO)
// ============================================================
//
// WHAT IS A QUEUE?
// A Queue follows FIFO — First In, First Out.
// The first element added is the first one removed.
// Think of a real queue at a restaurant counter.
//
// OPERATIONS:
//   enqueue(item) — Add to the BACK   → O(1)
//   dequeue()     — Remove from FRONT  → O(1)
//   peek()        — View front item    → O(1)
//
// VISUALIZATION:
//                        FRONT                    BACK
//   DEQUEUE ← [Order1] [Order2] [Order3] ← ENQUEUE
//                 ↑                            ↑
//         First to be              Newest order,
//         processed                processed last
//
// WHY QUEUE FOR ORDERS?
// Restaurant receives orders in sequence. The kitchen should
// process them in the SAME order they were received.
// Order placed at 10:00 AM should be made BEFORE order at 10:05 AM.
//
// ORDER STATE MACHINE:
// Each order moves through a fixed lifecycle:
//
//   Placed → Accepted → Preparing → Picked Up → On The Way → Delivered
//     |          |          |           |            |            |
//   Customer  Restaurant  Kitchen    Rider        Rider       Customer
//   clicks    confirms    cooks     picks up     driving     receives
//
// This is a FINITE STATE MACHINE — order can only move forward.
// We track state transitions with timestamps for analytics.
//
// REAL-WORLD USAGE:
//   Task scheduling (OS), print queue, BFS traversal,
//   message queues (RabbitMQ, Kafka), ticket booking systems
// ============================================================

class Queue {
    constructor() {
        this.items = [];  // Array storing queue elements
        this.head = 0;    // Pointer to the front of the queue
        // Why use a head pointer instead of shift()?
        // Array.shift() is O(n) — it re-indexes all elements!
        // Moving a pointer is O(1) — much faster.
    }

    // ENQUEUE — Add element to the back of the queue
    // Time: O(1) — just push to array end
    //
    // Example:
    //   queue: [Order1, Order2]
    //   enqueue(Order3) → [Order1, Order2, Order3]
    enqueue(item) {
        this.items.push(item);
        return this.size;
    }

    // DEQUEUE — Remove and return element from the front
    // Time: O(1) — just move the head pointer
    //
    // Example:
    //   queue: [Order1, Order2, Order3], head=0
    //   dequeue() → returns Order1, head becomes 1
    //   Now "active" queue is [Order2, Order3]
    //
    // Why not Array.shift()?
    //   shift() removes index 0 and re-indexes ALL elements: O(n)
    //   Moving head pointer: O(1)
    //   With 1000 orders in queue, this matters!
    dequeue() {
        if (this.isEmpty()) return null;
        const item = this.items[this.head];
        this.head++;

        // Cleanup: when too many dequeued items pile up in memory,
        // slice the array to free memory
        if (this.head > 100) {
            this.items = this.items.slice(this.head);
            this.head = 0;
        }
        return item;
    }

    // PEEK — View the front element without removing it
    // Time: O(1)
    peek() {
        return this.isEmpty() ? null : this.items[this.head];
    }

    // SIZE — Number of elements currently in queue
    // Items before head pointer are "dequeued" (logically removed)
    get size() { return this.items.length - this.head; }

    // Check if queue is empty
    isEmpty() { return this.size === 0; }

    // Get all active elements (everything from head onwards)
    toArray() { return this.items.slice(this.head); }
}

// ============================================================
// ORDER STATE MACHINE
// ============================================================
//
// An order can only move FORWARD through these states.
// Each state represents a real step in the delivery process.
//
// State transitions trigger side effects:
//   placed → accepted:  Restaurant confirms, starts prep timer
//   accepted → preparing:  Kitchen begins cooking
//   preparing → picked_up:  Rider arrives, takes food
//   picked_up → on_the_way:  Rider starts driving to customer
//   on_the_way → delivered:  Customer receives food
//
// At "accepted" state, the system auto-assigns a rider using
// the Min Heap dispatch algorithm (see heap.js)

const ORDER_STATES = ['placed', 'accepted', 'preparing', 'picked_up', 'on_the_way', 'delivered'];

// Get the next state in the lifecycle
// Returns null if already at final state (delivered)
function getNextState(currentState) {
    const idx = ORDER_STATES.indexOf(currentState);
    if (idx === -1 || idx === ORDER_STATES.length - 1) return null;
    return ORDER_STATES[idx + 1];
}

// Calculate progress percentage for UI progress bar
// placed=17%, accepted=33%, preparing=50%, picked_up=67%, on_the_way=83%, delivered=100%
function getStateProgress(state) {
    const idx = ORDER_STATES.indexOf(state);
    return idx === -1 ? 0 : Math.round(((idx + 1) / ORDER_STATES.length) * 100);
}

module.exports = { Queue, ORDER_STATES, getNextState, getStateProgress };
