/**
 * renderer.js
 * 
 * SVG rendering utilities for graphs and trees.
 * Handles drawing nodes, edges, and visual feedback.
 */

const Renderer = {
    // Node visual properties
    nodeRadius: 28,
    
    /**
     * Initialize the SVG canvas
     * 
     * @param {string} canvasId - ID of the SVG element
     * @returns {Object} - { svg, width, height }
     */
    initCanvas: function(canvasId) {
        const svg = document.getElementById(canvasId);
        const rect = svg.getBoundingClientRect();
        
        // Set viewBox for responsive scaling
        svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
        
        return {
            svg,
            width: rect.width,
            height: rect.height
        };
    },

    /**
     * Clear all elements from the SVG
     * 
     * @param {SVGElement} svg - SVG element to clear
     */
    clear: function(svg) {
        while (svg.firstChild) {
            svg.removeChild(svg.firstChild);
        }
    },

    /**
     * Render a graph (for DFS/BFS)
     * 
     * @param {SVGElement} svg - SVG element
     * @param {Object} graph - Graph data
     * @param {Object} positions - Node positions
     * @param {Function} onNodeClick - Callback when node is clicked
     * @param {number} startNode - Starting node ID
     */
    renderGraph: function(svg, graph, positions, onNodeClick, startNode) {
        this.clear(svg);

        // Create groups for edges and nodes (edges behind nodes)
        const edgeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        edgeGroup.setAttribute('class', 'edges');
        svg.appendChild(edgeGroup);

        const nodeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        nodeGroup.setAttribute('class', 'nodes');
        svg.appendChild(nodeGroup);

        // Render edges
        graph.edges.forEach(edge => {
            const fromPos = positions[edge.from];
            const toPos = positions[edge.to];

            if (fromPos && toPos) {
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', fromPos.x);
                line.setAttribute('y1', fromPos.y);
                line.setAttribute('x2', toPos.x);
                line.setAttribute('y2', toPos.y);
                line.setAttribute('class', 'edge');
                edgeGroup.appendChild(line);
            }
        });

        // Render nodes
        graph.nodes.forEach(node => {
            const pos = positions[node.id];
            if (!pos) return;

            const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            group.setAttribute('class', 'node');
            group.setAttribute('data-id', node.id);
            group.style.cursor = 'pointer';

            // Circle
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', pos.x);
            circle.setAttribute('cy', pos.y);
            circle.setAttribute('r', this.nodeRadius);
            circle.setAttribute('class', 'node-circle' + (node.id === startNode ? ' start' : ''));
            group.appendChild(circle);

            // Label
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', pos.x);
            text.setAttribute('y', pos.y);
            text.setAttribute('class', 'node-label');
            text.textContent = node.id;
            group.appendChild(text);

            // Click handler
            group.addEventListener('click', () => onNodeClick(node.id));

            nodeGroup.appendChild(group);
        });
    },

    /**
     * Render a binary tree
     * 
     * @param {SVGElement} svg - SVG element
     * @param {Object} tree - Tree data
     * @param {Object} positions - Node positions (value -> { x, y })
     * @param {Function} onNodeClick - Callback when node is clicked
     */
    renderTree: function(svg, tree, positions, onNodeClick) {
        this.clear(svg);

        // Create groups for edges and nodes
        const edgeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        edgeGroup.setAttribute('class', 'edges');
        svg.appendChild(edgeGroup);

        const nodeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        nodeGroup.setAttribute('class', 'nodes');
        svg.appendChild(nodeGroup);

        // Get edges from tree
        const edges = TreeGenerator.getEdges(tree.root);

        // Render edges (curved lines for tree look)
        edges.forEach(edge => {
            const fromPos = positions[edge.from];
            const toPos = positions[edge.to];

            if (fromPos && toPos) {
                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                
                // Create a curved path
                const midY = (fromPos.y + toPos.y) / 2;
                const d = `M ${fromPos.x} ${fromPos.y} 
                           Q ${fromPos.x} ${midY} ${(fromPos.x + toPos.x) / 2} ${midY}
                           Q ${toPos.x} ${midY} ${toPos.x} ${toPos.y}`;
                
                path.setAttribute('d', d);
                path.setAttribute('class', 'edge tree-edge');
                edgeGroup.appendChild(path);
            }
        });

        // Render nodes
        tree.nodes.forEach((node, index) => {
            const pos = positions[node.value];
            if (!pos) return;

            const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            group.setAttribute('class', 'node');
            group.setAttribute('data-id', node.value);
            group.style.cursor = 'pointer';

            // Circle - root node is the start
            const isRoot = node === tree.root;
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', pos.x);
            circle.setAttribute('cy', pos.y);
            circle.setAttribute('r', this.nodeRadius);
            circle.setAttribute('class', 'node-circle' + (isRoot ? ' start' : ''));
            group.appendChild(circle);

            // Label
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', pos.x);
            text.setAttribute('y', pos.y);
            text.setAttribute('class', 'node-label');
            text.textContent = node.value;
            group.appendChild(text);

            // Click handler
            group.addEventListener('click', () => onNodeClick(node.value));

            nodeGroup.appendChild(group);
        });
    },

    /**
     * Update a node's visual state
     * 
     * @param {SVGElement} svg - SVG element
     * @param {number|string} nodeId - Node ID to update
     * @param {string} state - 'correct', 'incorrect', 'neutral', 'start'
     */
    updateNodeState: function(svg, nodeId, state) {
        const nodeGroup = svg.querySelector(`.node[data-id="${nodeId}"]`);
        if (!nodeGroup) return;

        const circle = nodeGroup.querySelector('.node-circle');
        if (!circle) return;

        // Remove existing state classes
        circle.classList.remove('correct', 'incorrect', 'start');
        
        // Add new state class
        if (state && state !== 'neutral') {
            circle.classList.add(state);
        }

        // Add animation for incorrect state
        if (state === 'incorrect') {
            circle.style.animation = 'none';
            // Trigger reflow
            circle.offsetHeight;
            circle.style.animation = 'shake 0.3s ease';
        }
    },

    /**
     * Reset all nodes to neutral state (except start node)
     * 
     * @param {SVGElement} svg - SVG element
     * @param {number|string} startNode - Starting node ID (stays highlighted)
     */
    resetNodes: function(svg, startNode) {
        const nodes = svg.querySelectorAll('.node');
        nodes.forEach(node => {
            const nodeId = node.getAttribute('data-id');
            const circle = node.querySelector('.node-circle');
            if (circle) {
                circle.classList.remove('correct', 'incorrect');
                if (parseInt(nodeId) === startNode || nodeId === String(startNode)) {
                    circle.classList.add('start');
                }
            }
        });
    }
};

// Export for use in other modules
window.Renderer = Renderer;
