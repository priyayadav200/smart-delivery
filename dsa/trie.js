// ============================================================
// TRIE DATA STRUCTURE — Restaurant Autocomplete Search
// ============================================================
//
// WHAT IS A TRIE?
// A Trie (from "retrieval") is a tree where each node stores
// one character. Words are built by following a path from root
// to a leaf node. All words sharing the same prefix share the
// same path up to that prefix.
//
// WHY USE A TRIE?
// - Array.filter() scans ALL items: O(n) per keystroke
// - Trie traverses only prefix characters: O(L) per keystroke
// - L = length of typed prefix (usually 2-5 characters)
// - With 10,000 restaurants, Trie needs 3 steps for "piz",
//   while Array.filter checks all 10,000 items
//
// STRUCTURE:
//         (root)
//        /  |  \
//       p   b   d
//       |   |   |
//       i   u   o
//       |   |   |
//       z   r   s
//       |   |   |
//       z   g   a   <-- isEnd=true, data=Dosa Factory
//       |   |
//       a   e   <-- isEnd=true, data=Burger Barn
//       |
//   isEnd=true, data=Pizza Paradise
//
// TIME COMPLEXITY:
//   Insert:  O(L) where L = word length
//   Search:  O(L + k) where k = number of matches
//   Space:   O(N * L) for N words of avg length L
//
// REAL-WORLD USAGE:
//   Google Search autocomplete, phone contacts search,
//   IDE code completion, dictionary spell-check
// ============================================================

class TrieNode {
    constructor() {
        // Each node has a map of children: character -> TrieNode
        // Example: node for 'p' might have children: { 'i': TrieNode, 'a': TrieNode }
        this.children = {};

        // Is this node the end of a complete word?
        // "pizza" -> only the 'a' node has isEnd=true
        this.isEnd = false;

        // Store the actual data (restaurant info) at the end of a word
        // So when we reach 'a' in "pizza", data = { id: 'r1', name: 'Pizza Paradise', ... }
        this.data = null;
    }
}

class Trie {
    constructor() {
        // Root node is empty — it's just the starting point
        this.root = new TrieNode();
    }

    // INSERT a word into the Trie with associated data
    // Example: insert("Pizza Paradise", { id: 'r1', name: 'Pizza Paradise', ... })
    //
    // How it works:
    // 1. Start at root
    // 2. For each character in the word:
    //    - If child node for this char doesn't exist, create it
    //    - Move to that child node
    // 3. At the last character, mark isEnd=true and store data
    insert(word, data) {
        let node = this.root;
        const lower = word.toLowerCase(); // Case-insensitive search

        for (const ch of lower) {
            // Create child node if it doesn't exist
            if (!node.children[ch]) {
                node.children[ch] = new TrieNode();
            }
            // Move to child
            node = node.children[ch];
        }

        // Mark end of word and store restaurant data
        node.isEnd = true;
        node.data = data;
    }

    // SEARCH by prefix — find all words starting with given prefix
    // Example: searchPrefix("piz") returns all restaurants starting with "piz"
    //
    // How it works:
    // 1. Traverse the Trie following the prefix characters
    // 2. If any character is missing, return [] (no matches)
    // 3. If prefix found, collect ALL words below that node (DFS)
    searchPrefix(prefix) {
        let node = this.root;
        const lower = prefix.toLowerCase();

        // Step 1: Navigate to the end of the prefix
        for (const ch of lower) {
            if (!node.children[ch]) return []; // Prefix not in Trie
            node = node.children[ch];
        }

        // Step 2: Collect all words below this node
        return this._collect(node, lower);
    }

    // Private helper: DFS to collect all words from a given node
    // Recursively traverses all children and collects words where isEnd=true
    _collect(node, prefix) {
        const results = [];

        // If this node is the end of a word, add it
        if (node.isEnd) {
            results.push({ word: prefix, data: node.data });
        }

        // Recurse into all children
        for (const [ch, child] of Object.entries(node.children)) {
            results.push(...this._collect(child, prefix + ch));
        }

        return results;
    }

    // GET TRAVERSAL STEPS — for frontend visualization
    // Returns step-by-step details of how the Trie is traversed
    // This helps students SEE the algorithm working character by character
    getTraversalSteps(prefix) {
        const steps = [];
        let node = this.root;
        const lower = prefix.toLowerCase();

        for (let i = 0; i < lower.length; i++) {
            const ch = lower[i];
            steps.push({
                char: ch,                                    // Current character being looked up
                found: !!node.children[ch],                  // Does this child exist?
                depth: i + 1,                                // How deep we are in the tree
                availableChildren: Object.keys(node.children) // What children exist at this level
            });

            if (!node.children[ch]) break; // Can't go further
            node = node.children[ch];
        }

        return steps;
    }
}

module.exports = { Trie, TrieNode };
