// ============================================================
// HEAP DATA STRUCTURE — Rider Assignment & Trending Rankings
// ============================================================
//
// WHAT IS A HEAP?
// A Heap is a complete binary tree stored in an array where:
// - Min Heap: parent is always SMALLER than children
//   → Root = minimum element (used for nearest rider)
// - Max Heap: parent is always LARGER than children
//   → Root = maximum element (used for trending restaurants)
//
// WHY USE A HEAP?
// - Finding min/max in an array: O(n) — scan everything
// - Finding min/max in a heap: O(1) — it's always at root!
// - Inserting: O(log n) — "bubble up" to correct position
// - Extracting min/max: O(log n) — remove root, "sink down"
//
// ARRAY REPRESENTATION:
// A binary tree is stored in a flat array using index math:
//   Parent of i     = Math.floor((i - 1) / 2)
//   Left child of i = 2 * i + 1
//   Right child of i = 2 * i + 2
//
// Example Min Heap (rider distances in km):
//   Array: [0.3, 0.8, 1.2, 2.5, 1.5]
//
//   Tree view:
//          0.3          <-- index 0 (root = minimum)
//         /   \
//       0.8   1.2       <-- index 1, 2
//      /   \
//    2.5   1.5          <-- index 3, 4
//
// OPERATIONS:
//   Insert (bubble up):
//     1. Add element to end of array
//     2. Compare with parent — if smaller, swap
//     3. Repeat until parent is smaller or we reach root
//
//   Extract Min (sink down):
//     1. Save root (minimum element)
//     2. Move last element to root
//     3. Compare with children — swap with smaller child
//     4. Repeat until children are larger or we reach leaf
//
// REAL-WORLD USAGE:
//   Uber/Swiggy rider dispatch, CPU task scheduling,
//   Dijkstra's algorithm, Top-K trending items
// ============================================================

class MinHeap {
    // compareFn determines the ordering:
    // For Min Heap: (a, b) => a.value - b.value (smaller = higher priority)
    // For Max Heap: (a, b) => b.value - a.value (larger = higher priority)
    constructor(compareFn = (a, b) => a.value - b.value) {
        this.heap = [];          // Array storing the heap elements
        this.compare = compareFn; // Comparison function
    }

    get size() { return this.heap.length; }

    // INSERT — Add element and bubble up to maintain heap property
    // Time: O(log n) — at most traverse height of tree
    //
    // Example: Insert rider with distance 0.5 km
    //   Before: [0.3, 0.8, 1.2, 2.5]
    //   Step 1: Push to end → [0.3, 0.8, 1.2, 2.5, 0.5]
    //   Step 2: Compare 0.5 with parent 0.8 → swap → [0.3, 0.5, 1.2, 2.5, 0.8]
    //   Step 3: Compare 0.5 with parent 0.3 → 0.5 > 0.3, stop
    //   Result: [0.3, 0.5, 1.2, 2.5, 0.8]
    insert(item) {
        this.heap.push(item);
        this._bubbleUp(this.heap.length - 1);
    }

    // EXTRACT MIN — Remove and return the smallest element
    // Time: O(log n) — at most traverse height of tree
    //
    // Example: Extract nearest rider
    //   Before: [0.3, 0.5, 1.2, 2.5, 0.8]
    //   Step 1: Save root 0.3 (this is our answer)
    //   Step 2: Move last (0.8) to root → [0.8, 0.5, 1.2, 2.5]
    //   Step 3: Sink down — compare 0.8 with children (0.5, 1.2)
    //           0.5 is smallest child and < 0.8, swap → [0.5, 0.8, 1.2, 2.5]
    //   Return: 0.3 (nearest rider!)
    extractMin() {
        if (this.size === 0) return null;
        const min = this.heap[0];        // Root = minimum
        const last = this.heap.pop();     // Remove last element
        if (this.size > 0) {
            this.heap[0] = last;          // Move last to root
            this._sinkDown(0);            // Fix heap property
        }
        return min;
    }

    // PEEK — View the minimum without removing it
    // Time: O(1) — just look at root
    peek() { return this.heap[0] || null; }

    // BUBBLE UP — Move element up until heap property restored
    // Called after insert
    //
    // Key insight: if child < parent, swap them
    // Keep going up until we find a parent that's smaller
    _bubbleUp(i) {
        while (i > 0) {
            const parent = Math.floor((i - 1) / 2); // Parent index formula

            // If current element is >= parent, heap is valid
            if (this.compare(this.heap[i], this.heap[parent]) >= 0) break;

            // Swap with parent (child is smaller, should be higher up)
            [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
            i = parent; // Move up to parent's position
        }
    }

    // SINK DOWN — Move element down until heap property restored
    // Called after extractMin replaces root
    //
    // Key insight: compare with BOTH children, swap with the SMALLER one
    // This ensures the smaller value "bubbles up" to become the new root
    _sinkDown(i) {
        while (true) {
            let smallest = i;
            const left = 2 * i + 1;   // Left child index
            const right = 2 * i + 2;  // Right child index

            // Check if left child is smaller
            if (left < this.size && this.compare(this.heap[left], this.heap[smallest]) < 0) {
                smallest = left;
            }
            // Check if right child is even smaller
            if (right < this.size && this.compare(this.heap[right], this.heap[smallest]) < 0) {
                smallest = right;
            }

            // If current is already smallest, heap is valid
            if (smallest === i) break;

            // Swap with smallest child
            [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
            i = smallest; // Move down to child's position
        }
    }

    toArray() { return [...this.heap]; }

    // GET INSERT STEPS — for frontend visualization
    // Shows step-by-step how a new element bubbles up
    getInsertSteps(item) {
        const steps = [];
        const tempHeap = [...this.heap];
        tempHeap.push(item);
        let i = tempHeap.length - 1;
        steps.push({ action: 'insert', index: i, heap: [...tempHeap] });

        while (i > 0) {
            const parent = Math.floor((i - 1) / 2);
            if ((item.value || item.distance) >= (tempHeap[parent].value || tempHeap[parent].distance)) break;
            [tempHeap[i], tempHeap[parent]] = [tempHeap[parent], tempHeap[i]];
            steps.push({ action: 'swap', from: i, to: parent, heap: [...tempHeap] });
            i = parent;
        }
        return steps;
    }
}

// MAX HEAP — Same structure but LARGEST element at root
// Used for: "Top 10 trending restaurants by order count"
//
// The only difference is the comparison function is REVERSED:
// Min Heap: a - b (smaller wins)
// Max Heap: b - a (larger wins)
class MaxHeap extends MinHeap {
    constructor() {
        super((a, b) => b.value - a.value); // Reversed comparator!
    }
    extractMax() { return this.extractMin(); } // Same operation, different name
}

module.exports = { MinHeap, MaxHeap };
