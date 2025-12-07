/**
 * graph.js
 * 
 * Graph generation utilities for DFS and BFS exercises.
 * Generates random connected graphs with specified properties.
 */

const GraphGenerator = {
    /**
     * Generate a random connected graph
     * 
     * @param {number} nodeCount - Number of nodes (default: 6-8)
     * @param {number} extraEdges - Additional edges beyond minimum spanning tree (default: 2-4)
     * @returns {Object} - { nodes: [...], edges: [...], adjacencyList: {...}, startNode: number }
     */
    generateGraph: function(nodeCount = null, extraEdges = null) {
        // Random node count between 6 and 8 for good visualization
        nodeCount = nodeCount || Math.floor(Math.random() * 3) + 6;
        extraEdges = extraEdges !== null ? extraEdges : Math.floor(Math.random() * 3) + 2;

        // Create nodes with IDs 1 to nodeCount
        const nodes = [];
        for (let i = 1; i <= nodeCount; i++) {
            nodes.push({ id: i });
        }

        const edges = [];
        const adjacencyList = {};

        // Initialize adjacency list
        for (let i = 1; i <= nodeCount; i++) {
            adjacencyList[i] = [];
        }

        // Helper to add edge (undirected)
        const addEdge = (from, to) => {
            if (from === to) return false;
            if (adjacencyList[from].includes(to)) return false;

            edges.push({ from, to });
            adjacencyList[from].push(to);
            adjacencyList[to].push(from);
            return true;
        };

        // First, create a spanning tree to ensure connectivity
        // Using a random approach: each new node connects to a random existing node
        const connected = [1];
        const unconnected = [];
        for (let i = 2; i <= nodeCount; i++) {
            unconnected.push(i);
        }

        // Shuffle unconnected nodes
        this.shuffleArray(unconnected);

        // Connect each unconnected node to a random connected node
        for (const node of unconnected) {
            const randomConnected = connected[Math.floor(Math.random() * connected.length)];
            addEdge(node, randomConnected);
            connected.push(node);
        }

        // Add extra edges for complexity
        let attempts = 0;
        let addedEdges = 0;
        while (addedEdges < extraEdges && attempts < 50) {
            const from = Math.floor(Math.random() * nodeCount) + 1;
            const to = Math.floor(Math.random() * nodeCount) + 1;
            if (addEdge(from, to)) {
                addedEdges++;
            }
            attempts++;
        }

        // Start node is always 1
        const startNode = 1;

        return {
            nodes,
            edges,
            adjacencyList,
            startNode
        };
    },

    /**
     * Calculate node positions for visualization
     * Uses an improved force-directed layout algorithm with better spacing
     * 
     * @param {Object} graph - Graph object from generateGraph
     * @param {number} width - Canvas width
     * @param {number} height - Canvas height
     * @returns {Object} - Map of node ID to { x, y } position
     */
    calculatePositions: function(graph, width, height) {
        const { nodes, adjacencyList } = graph;
        const nodeCount = nodes.length;
        const positions = {};
        const padding = 100; // Increased padding from edges
        const minNodeDistance = 120; // Minimum distance between any two nodes

        const centerX = width / 2;
        const centerY = height / 2;
        
        // Use larger initial radius for better spread
        const initialRadius = Math.min(width, height) / 2.5 - padding;

        // Initialize positions in a circle with more spacing
        nodes.forEach((node, index) => {
            const angle = (2 * Math.PI * index) / nodeCount - Math.PI / 2;
            positions[node.id] = {
                x: centerX + initialRadius * Math.cos(angle),
                y: centerY + initialRadius * Math.sin(angle)
            };
        });

        // Improved force-directed layout
        const iterations = 100; // More iterations for better convergence
        const repulsion = 15000; // Much stronger repulsion to push nodes apart
        const attraction = 0.02; // Weaker attraction to prevent clustering
        const damping = 0.9;
        const minDistance = 80; // Minimum distance for force calculation

        const velocities = {};
        nodes.forEach(node => {
            velocities[node.id] = { x: 0, y: 0 };
        });

        for (let iter = 0; iter < iterations; iter++) {
            const forces = {};
            nodes.forEach(node => {
                forces[node.id] = { x: 0, y: 0 };
            });

            // Strong repulsion between all nodes
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const nodeA = nodes[i];
                    const nodeB = nodes[j];
                    const posA = positions[nodeA.id];
                    const posB = positions[nodeB.id];

                    const dx = posB.x - posA.x;
                    const dy = posB.y - posA.y;
                    let distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Enforce minimum distance
                    if (distance < minDistance) {
                        distance = minDistance;
                    }

                    // Stronger repulsion force with distance floor
                    const force = repulsion / (distance * distance);
                    const fx = (dx / distance) * force;
                    const fy = (dy / distance) * force;

                    forces[nodeA.id].x -= fx;
                    forces[nodeA.id].y -= fy;
                    forces[nodeB.id].x += fx;
                    forces[nodeB.id].y += fy;
                }
            }

            // Gentle attraction along edges (only for connected nodes)
            graph.edges.forEach(edge => {
                const posA = positions[edge.from];
                const posB = positions[edge.to];

                const dx = posB.x - posA.x;
                const dy = posB.y - posA.y;
                const distance = Math.sqrt(dx * dx + dy * dy) || 1;

                // Only attract if distance is large (ideal edge length ~150px)
                const idealLength = 150;
                const force = (distance - idealLength) * attraction;
                const fx = (dx / distance) * force;
                const fy = (dy / distance) * force;

                forces[edge.from].x += fx;
                forces[edge.from].y += fy;
                forces[edge.to].x -= fx;
                forces[edge.to].y -= fy;
            });

            // Gentle center gravity to keep graph centered
            nodes.forEach(node => {
                const pos = positions[node.id];
                forces[node.id].x += (centerX - pos.x) * 0.005;
                forces[node.id].y += (centerY - pos.y) * 0.005;
            });

            // Apply forces with damping
            nodes.forEach(node => {
                velocities[node.id].x = (velocities[node.id].x + forces[node.id].x) * damping;
                velocities[node.id].y = (velocities[node.id].y + forces[node.id].y) * damping;

                // Limit velocity to prevent overshooting
                const maxVelocity = 20;
                const vel = velocities[node.id];
                const velMag = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
                if (velMag > maxVelocity) {
                    vel.x = (vel.x / velMag) * maxVelocity;
                    vel.y = (vel.y / velMag) * maxVelocity;
                }

                positions[node.id].x += velocities[node.id].x;
                positions[node.id].y += velocities[node.id].y;

                // Keep within bounds with larger padding
                positions[node.id].x = Math.max(padding, Math.min(width - padding, positions[node.id].x));
                positions[node.id].y = Math.max(padding, Math.min(height - padding, positions[node.id].y));
            });
        }

        // Post-processing: ensure minimum distance between nodes
        this.enforceMinDistance(nodes, positions, minNodeDistance, padding, width, height);

        return positions;
    },

    /**
     * Enforce minimum distance between all nodes
     * Pushes overlapping nodes apart
     */
    enforceMinDistance: function(nodes, positions, minDist, padding, width, height) {
        const iterations = 20;
        
        for (let iter = 0; iter < iterations; iter++) {
            let hadOverlap = false;
            
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const posA = positions[nodes[i].id];
                    const posB = positions[nodes[j].id];

                    const dx = posB.x - posA.x;
                    const dy = posB.y - posA.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < minDist && distance > 0) {
                        hadOverlap = true;
                        const overlap = (minDist - distance) / 2;
                        const pushX = (dx / distance) * overlap;
                        const pushY = (dy / distance) * overlap;

                        posA.x -= pushX;
                        posA.y -= pushY;
                        posB.x += pushX;
                        posB.y += pushY;

                        // Keep within bounds
                        posA.x = Math.max(padding, Math.min(width - padding, posA.x));
                        posA.y = Math.max(padding, Math.min(height - padding, posA.y));
                        posB.x = Math.max(padding, Math.min(width - padding, posB.x));
                        posB.y = Math.max(padding, Math.min(height - padding, posB.y));
                    }
                }
            }
            
            if (!hadOverlap) break;
        }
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
window.GraphGenerator = GraphGenerator;
