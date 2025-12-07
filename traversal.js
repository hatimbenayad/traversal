/**
 * traversal.js
 * 
 * Contains traversal algorithm implementations:
 * - DFS (Depth-First Search) for graphs
 * - BFS (Breadth-First Search) for graphs
 * - Preorder, Inorder, Postorder for binary trees
 */

const TraversalAlgorithms = {
    /**
     * Depth-First Search traversal
     * Uses a stack (recursion) to explore as deep as possible before backtracking
     * 
     * @param {Object} graph - Adjacency list representation { nodeId: [neighborIds] }
     * @param {string|number} startNode - Starting node for traversal
     * @returns {Array} - Array of node IDs in DFS order
     */
    dfs: function(graph, startNode) {
        const visited = new Set();
        const result = [];

        function dfsRecursive(node) {
            if (visited.has(node)) return;
            
            visited.add(node);
            result.push(node);

            // Get neighbors and sort them for consistent ordering
            const neighbors = graph[node] || [];
            neighbors.sort((a, b) => a - b);

            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    dfsRecursive(neighbor);
                }
            }
        }

        dfsRecursive(startNode);
        return result;
    },

    /**
     * Breadth-First Search traversal
     * Uses a queue to explore all neighbors at current depth before going deeper
     * 
     * @param {Object} graph - Adjacency list representation { nodeId: [neighborIds] }
     * @param {string|number} startNode - Starting node for traversal
     * @returns {Array} - Array of node IDs in BFS order
     */
    bfs: function(graph, startNode) {
        const visited = new Set();
        const result = [];
        const queue = [startNode];

        visited.add(startNode);

        while (queue.length > 0) {
            const node = queue.shift();
            result.push(node);

            // Get neighbors and sort them for consistent ordering
            const neighbors = graph[node] || [];
            neighbors.sort((a, b) => a - b);

            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push(neighbor);
                }
            }
        }

        return result;
    },

    /**
     * Preorder traversal (Root -> Left -> Right)
     * Visit root first, then recursively visit left subtree, then right subtree
     * 
     * @param {Object} root - Root node of binary tree { value, left, right }
     * @returns {Array} - Array of node values in preorder
     */
    preorder: function(root) {
        const result = [];

        function traverse(node) {
            if (!node) return;
            
            result.push(node.value);  // Visit root
            traverse(node.left);       // Traverse left subtree
            traverse(node.right);      // Traverse right subtree
        }

        traverse(root);
        return result;
    },

    /**
     * Inorder traversal (Left -> Root -> Right)
     * Recursively visit left subtree, then visit root, then right subtree
     * For BST, this gives nodes in sorted order
     * 
     * @param {Object} root - Root node of binary tree { value, left, right }
     * @returns {Array} - Array of node values in inorder
     */
    inorder: function(root) {
        const result = [];

        function traverse(node) {
            if (!node) return;
            
            traverse(node.left);       // Traverse left subtree
            result.push(node.value);   // Visit root
            traverse(node.right);      // Traverse right subtree
        }

        traverse(root);
        return result;
    },

    /**
     * Postorder traversal (Left -> Right -> Root)
     * Recursively visit left subtree, then right subtree, then visit root
     * Useful for deletion operations or calculating directory sizes
     * 
     * @param {Object} root - Root node of binary tree { value, left, right }
     * @returns {Array} - Array of node values in postorder
     */
    postorder: function(root) {
        const result = [];

        function traverse(node) {
            if (!node) return;
            
            traverse(node.left);       // Traverse left subtree
            traverse(node.right);      // Traverse right subtree
            result.push(node.value);   // Visit root
        }

        traverse(root);
        return result;
    }
};

/**
 * Algorithm descriptions for the UI
 */
const AlgorithmDescriptions = {
    dfs: `<strong>Depth-First Search (DFS)</strong><br><br>
        Explores as far as possible along each branch before backtracking.<br><br>
        <strong>Strategy:</strong> Go deep first<br>
        <strong>Data Structure:</strong> Stack (or recursion)<br>
        <strong>Use Cases:</strong> Pathfinding, cycle detection, topological sorting`,
    
    bfs: `<strong>Breadth-First Search (BFS)</strong><br><br>
        Explores all neighbors at the current depth before moving to the next level.<br><br>
        <strong>Strategy:</strong> Go wide first<br>
        <strong>Data Structure:</strong> Queue<br>
        <strong>Use Cases:</strong> Shortest path (unweighted), level-order traversal`,
    
    preorder: `<strong>Preorder Traversal</strong><br><br>
        Visit order: <strong>Root → Left → Right</strong><br><br>
        The root is processed before its subtrees.<br><br>
        <strong>Use Cases:</strong> Copying a tree, prefix expression evaluation`,
    
    inorder: `<strong>Inorder Traversal</strong><br><br>
        Visit order: <strong>Left → Root → Right</strong><br><br>
        For a Binary Search Tree, this produces nodes in sorted order.<br><br>
        <strong>Use Cases:</strong> BST operations, sorted output`,
    
    postorder: `<strong>Postorder Traversal</strong><br><br>
        Visit order: <strong>Left → Right → Root</strong><br><br>
        Children are processed before their parent.<br><br>
        <strong>Use Cases:</strong> Tree deletion, postfix expression evaluation, calculating folder sizes`
};

// Export for use in other modules
window.TraversalAlgorithms = TraversalAlgorithms;
window.AlgorithmDescriptions = AlgorithmDescriptions;
