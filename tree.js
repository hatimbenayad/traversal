/**
 * tree.js
 * 
 * Binary tree generation utilities for tree traversal exercises.
 * Generates random binary trees with specified properties.
 */

const TreeGenerator = {
    /**
     * Generate a random binary tree
     * Creates a balanced-ish tree with random structure
     * 
     * @param {number} nodeCount - Number of nodes (default: 7)
     * @returns {Object} - { root: TreeNode, nodes: [...] }
     */
    generateTree: function(nodeCount = null) {
        // Default to 7 nodes for a nice looking tree
        nodeCount = nodeCount || Math.floor(Math.random() * 4) + 5; // 5-8 nodes
        
        if (nodeCount === 0) return { root: null, nodes: [] };

        // Generate node values 1 to nodeCount
        const values = [];
        for (let i = 1; i <= nodeCount; i++) {
            values.push(i);
        }

        // Build tree using level-order insertion with random branching
        const root = this.buildRandomTree(values);
        
        // Collect all nodes for reference
        const nodes = this.collectNodes(root);

        return { root, nodes };
    },

    /**
     * Build a random binary tree from array of values
     * Uses a modified level-order approach with random decisions
     * 
     * @param {Array} values - Array of node values
     * @returns {Object} - Root node of tree
     */
    buildRandomTree: function(values) {
        if (values.length === 0) return null;

        // Shuffle values for randomness
        const shuffled = [...values];
        this.shuffleArray(shuffled);

        // Create root
        const root = { value: shuffled[0], left: null, right: null };
        
        if (shuffled.length === 1) return root;

        // Use a queue-based approach with random insertion
        const queue = [root];
        let index = 1;

        while (index < shuffled.length && queue.length > 0) {
            const current = queue.shift();

            // Decide whether to add left child (higher probability)
            if (index < shuffled.length && Math.random() < 0.8) {
                current.left = { value: shuffled[index], left: null, right: null };
                queue.push(current.left);
                index++;
            }

            // Decide whether to add right child
            if (index < shuffled.length && Math.random() < 0.8) {
                current.right = { value: shuffled[index], left: null, right: null };
                queue.push(current.right);
                index++;
            }

            // If no children were added, add at least one
            if (!current.left && !current.right && index < shuffled.length) {
                if (Math.random() < 0.5) {
                    current.left = { value: shuffled[index], left: null, right: null };
                    queue.push(current.left);
                } else {
                    current.right = { value: shuffled[index], left: null, right: null };
                    queue.push(current.right);
                }
                index++;
            }
        }

        // Handle any remaining values
        while (index < shuffled.length) {
            this.insertRandom(root, shuffled[index]);
            index++;
        }

        return root;
    },

    /**
     * Insert a value at a random valid position in the tree
     * 
     * @param {Object} root - Root node
     * @param {*} value - Value to insert
     */
    insertRandom: function(root, value) {
        const queue = [root];
        
        while (queue.length > 0) {
            const current = queue[Math.floor(Math.random() * queue.length)];
            
            if (!current.left) {
                current.left = { value, left: null, right: null };
                return;
            } else if (!current.right) {
                current.right = { value, left: null, right: null };
                return;
            } else {
                queue.push(current.left, current.right);
                queue.shift();
            }
        }
    },

    /**
     * Collect all nodes in the tree (level-order)
     * 
     * @param {Object} root - Root node
     * @returns {Array} - Array of all nodes
     */
    collectNodes: function(root) {
        if (!root) return [];
        
        const nodes = [];
        const queue = [root];

        while (queue.length > 0) {
            const node = queue.shift();
            nodes.push(node);
            
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }

        return nodes;
    },

    /**
     * Calculate tree height
     * 
     * @param {Object} root - Root node
     * @returns {number} - Height of tree
     */
    getHeight: function(root) {
        if (!root) return 0;
        return 1 + Math.max(this.getHeight(root.left), this.getHeight(root.right));
    },

    /**
     * Calculate node positions for tree visualization
     * Uses a hierarchical layout
     * 
     * @param {Object} tree - Tree object from generateTree
     * @param {number} width - Canvas width
     * @param {number} height - Canvas height
     * @returns {Object} - Map of node value to { x, y, node } position
     */
    calculatePositions: function(tree, width, height) {
        const { root } = tree;
        if (!root) return {};

        const positions = {};
        const treeHeight = this.getHeight(root);
        const padding = 60;
        const verticalSpacing = (height - 2 * padding) / Math.max(treeHeight, 1);

        /**
         * Calculate positions recursively
         * Each node is centered between its leftmost and rightmost descendants
         */
        const calculateNodePositions = (node, depth, leftBound, rightBound) => {
            if (!node) return;

            const x = (leftBound + rightBound) / 2;
            const y = padding + depth * verticalSpacing + 30;

            positions[node.value] = { x, y, node };

            const mid = (leftBound + rightBound) / 2;

            if (node.left) {
                calculateNodePositions(node.left, depth + 1, leftBound, mid);
            }
            if (node.right) {
                calculateNodePositions(node.right, depth + 1, mid, rightBound);
            }
        };

        calculateNodePositions(root, 0, padding, width - padding);

        return positions;
    },

    /**
     * Get edges for tree visualization
     * 
     * @param {Object} root - Root node
     * @returns {Array} - Array of { from, to } edges
     */
    getEdges: function(root) {
        const edges = [];

        const traverse = (node) => {
            if (!node) return;

            if (node.left) {
                edges.push({ from: node.value, to: node.left.value });
                traverse(node.left);
            }
            if (node.right) {
                edges.push({ from: node.value, to: node.right.value });
                traverse(node.right);
            }
        };

        traverse(root);
        return edges;
    },

    /**
     * Shuffle array in place using Fisher-Yates algorithm
     * @param {Array} array 
     */
    shuffleArray: function(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
};

// Export for use in other modules
window.TreeGenerator = TreeGenerator;
