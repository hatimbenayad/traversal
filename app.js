/**
 * app.js
 * 
 * Main application logic for the Traversal Trainer.
 * Manages state, user interactions, and coordinates between modules.
 */

(function() {
    'use strict';

    // ========================================
    // Application State
    // ========================================
    const state = {
        mode: 'dfs',                    // Current traversal mode
        structure: null,                // Current graph or tree data
        positions: null,                // Node positions for rendering
        expectedSequence: [],           // Correct traversal order
        currentIndex: 0,                // Pointer to next expected node
        userSequence: [],               // Nodes clicked by user (with correctness)
        correctCount: 0,                // Number of correct clicks
        mistakeCount: 0,                // Number of incorrect clicks
        isComplete: false,              // Whether exercise is complete
        isTreeMode: false               // Whether current mode is tree traversal
    };

    // ========================================
    // DOM Elements
    // ========================================
    const elements = {
        traversalMode: document.getElementById('traversalMode'),
        generateBtn: document.getElementById('generateBtn'),
        resetBtn: document.getElementById('resetBtn'),
        remainingCount: document.getElementById('remainingCount'),
        correctCount: document.getElementById('correctCount'),
        mistakeCount: document.getElementById('mistakeCount'),
        progressFill: document.getElementById('progressFill'),
        traversalOrder: document.getElementById('traversalOrder'),
        expectedSequence: document.getElementById('expectedSequence'),
        showAnswerToggle: document.getElementById('showAnswerToggle'),
        algorithmDescription: document.getElementById('algorithmDescription'),
        messageOverlay: document.getElementById('messageOverlay'),
        messageIcon: document.getElementById('messageIcon'),
        messageText: document.getElementById('messageText'),
        graphCanvas: document.getElementById('graphCanvas')
    };

    // ========================================
    // Initialization
    // ========================================
    function init() {
        // Set up event listeners
        elements.traversalMode.addEventListener('change', handleModeChange);
        elements.generateBtn.addEventListener('click', generateExercise);
        elements.resetBtn.addEventListener('click', resetExercise);
        elements.showAnswerToggle.addEventListener('change', toggleExpectedSequence);

        // Handle window resize
        window.addEventListener('resize', debounce(handleResize, 250));

        // Set initial algorithm description
        updateAlgorithmDescription();

        // Generate initial exercise
        generateExercise();
    }

    // ========================================
    // Event Handlers
    // ========================================

    /**
     * Handle mode selection change
     */
    function handleModeChange() {
        state.mode = elements.traversalMode.value;
        updateAlgorithmDescription();
        generateExercise();
    }

    /**
     * Handle window resize - recalculate positions and re-render
     */
    function handleResize() {
        if (!state.structure) return;
        
        const canvas = Renderer.initCanvas('graphCanvas');
        
        if (state.isTreeMode) {
            state.positions = TreeGenerator.calculatePositions(
                state.structure,
                canvas.width,
                canvas.height
            );
            Renderer.renderTree(
                elements.graphCanvas,
                state.structure,
                state.positions,
                handleNodeClick
            );
        } else {
            state.positions = GraphGenerator.calculatePositions(
                state.structure,
                canvas.width,
                canvas.height
            );
            Renderer.renderGraph(
                elements.graphCanvas,
                state.structure,
                state.positions,
                handleNodeClick,
                state.structure.startNode
            );
        }

        // Re-apply visual states
        reapplyNodeStates();
    }

    /**
     * Toggle expected sequence visibility
     */
    function toggleExpectedSequence() {
        if (elements.showAnswerToggle.checked) {
            elements.expectedSequence.classList.add('visible');
        } else {
            elements.expectedSequence.classList.remove('visible');
        }
    }

    // ========================================
    // Core Functions
    // ========================================

    /**
     * Generate a new exercise based on current mode
     */
    function generateExercise() {
        // Determine if this is tree mode
        state.isTreeMode = ['preorder', 'inorder', 'postorder'].includes(state.mode);

        // Initialize canvas
        const canvas = Renderer.initCanvas('graphCanvas');

        if (state.isTreeMode) {
            // Generate tree
            state.structure = TreeGenerator.generateTree();
            state.positions = TreeGenerator.calculatePositions(
                state.structure,
                canvas.width,
                canvas.height
            );

            // Calculate expected traversal
            state.expectedSequence = TraversalAlgorithms[state.mode](state.structure.root);

            // Render tree
            Renderer.renderTree(
                elements.graphCanvas,
                state.structure,
                state.positions,
                handleNodeClick
            );
        } else {
            // Generate graph
            state.structure = GraphGenerator.generateGraph();
            state.positions = GraphGenerator.calculatePositions(
                state.structure,
                canvas.width,
                canvas.height
            );

            // Calculate expected traversal
            state.expectedSequence = TraversalAlgorithms[state.mode](
                state.structure.adjacencyList,
                state.structure.startNode
            );

            // Render graph
            Renderer.renderGraph(
                elements.graphCanvas,
                state.structure,
                state.positions,
                handleNodeClick,
                state.structure.startNode
            );
        }

        // Reset state
        state.currentIndex = 0;
        state.userSequence = [];
        state.correctCount = 0;
        state.mistakeCount = 0;
        state.isComplete = false;

        // Update UI
        updateProgressUI();
        updateTraversalOrderUI();
        updateExpectedSequenceUI();
        hideMessage();

        console.log('Generated exercise:', state.mode, 'Expected:', state.expectedSequence);
    }

    /**
     * Reset the current exercise without generating new structure
     */
    function resetExercise() {
        // Reset state
        state.currentIndex = 0;
        state.userSequence = [];
        state.correctCount = 0;
        state.mistakeCount = 0;
        state.isComplete = false;

        // Reset visual states
        const startNode = state.isTreeMode 
            ? state.structure.root.value 
            : state.structure.startNode;
        Renderer.resetNodes(elements.graphCanvas, startNode);

        // Update UI
        updateProgressUI();
        updateTraversalOrderUI();
        hideMessage();
    }

    /**
     * Handle node click - check if correct
     * 
     * @param {number|string} nodeId - ID of clicked node
     */
    function handleNodeClick(nodeId) {
        // Ignore clicks if exercise is complete
        if (state.isComplete) return;

        const expectedNode = state.expectedSequence[state.currentIndex];
        const isCorrect = nodeId === expectedNode;

        // Record the click
        state.userSequence.push({ node: nodeId, correct: isCorrect });

        if (isCorrect) {
            // Correct click
            state.correctCount++;
            state.currentIndex++;
            Renderer.updateNodeState(elements.graphCanvas, nodeId, 'correct');

            // Check if exercise is complete
            if (state.currentIndex >= state.expectedSequence.length) {
                state.isComplete = true;
                showMessage('✔ Exercise completed!', false);
            }
        } else {
            // Incorrect click
            state.mistakeCount++;
            Renderer.updateNodeState(elements.graphCanvas, nodeId, 'incorrect');

            // Reset incorrect node after delay
            setTimeout(() => {
                // Only reset if it's not already marked correct
                const alreadyCorrect = state.userSequence.some(
                    u => u.node === nodeId && u.correct
                );
                if (!alreadyCorrect) {
                    const isStart = state.isTreeMode 
                        ? nodeId === state.structure.root.value
                        : nodeId === state.structure.startNode;
                    Renderer.updateNodeState(
                        elements.graphCanvas, 
                        nodeId, 
                        isStart ? 'start' : 'neutral'
                    );
                }
            }, 500);
        }

        // Update UI
        updateProgressUI();
        updateTraversalOrderUI();
    }

    /**
     * Re-apply visual states to nodes after re-render
     */
    function reapplyNodeStates() {
        // Get correctly clicked nodes
        const correctNodes = new Set(
            state.userSequence
                .filter(u => u.correct)
                .map(u => u.node)
        );

        // Apply correct state to all correctly clicked nodes
        correctNodes.forEach(nodeId => {
            Renderer.updateNodeState(elements.graphCanvas, nodeId, 'correct');
        });
    }

    // ========================================
    // UI Update Functions
    // ========================================

    /**
     * Update progress display
     */
    function updateProgressUI() {
        const remaining = state.expectedSequence.length - state.currentIndex;
        const progress = state.expectedSequence.length > 0
            ? (state.currentIndex / state.expectedSequence.length) * 100
            : 0;

        elements.remainingCount.textContent = remaining;
        elements.correctCount.textContent = state.correctCount;
        elements.mistakeCount.textContent = state.mistakeCount;
        elements.progressFill.style.width = `${progress}%`;
    }

    /**
     * Update traversal order display (user's clicks)
     */
    function updateTraversalOrderUI() {
        elements.traversalOrder.innerHTML = '';

        if (state.userSequence.length === 0) {
            const placeholder = document.createElement('span');
            placeholder.className = 'placeholder';
            placeholder.textContent = 'Click nodes in order...';
            elements.traversalOrder.appendChild(placeholder);
            return;
        }

        // Only show correct clicks in order
        state.userSequence
            .filter(u => u.correct)
            .forEach(({ node }) => {
                const nodeEl = document.createElement('span');
                nodeEl.className = 'traversal-node correct';
                nodeEl.textContent = node;
                elements.traversalOrder.appendChild(nodeEl);
            });
    }

    /**
     * Update expected sequence display
     */
    function updateExpectedSequenceUI() {
        elements.expectedSequence.innerHTML = '';

        if (state.expectedSequence.length === 0) {
            const placeholder = document.createElement('span');
            placeholder.className = 'placeholder';
            placeholder.textContent = 'Generate an exercise to see the sequence';
            elements.expectedSequence.appendChild(placeholder);
            return;
        }

        state.expectedSequence.forEach((node, index) => {
            const nodeEl = document.createElement('span');
            
            // Determine state
            if (index < state.currentIndex) {
                nodeEl.className = 'traversal-node correct';
            } else if (index === state.currentIndex) {
                nodeEl.className = 'traversal-node current';
            } else {
                nodeEl.className = 'traversal-node expected';
            }
            
            nodeEl.textContent = node;
            elements.expectedSequence.appendChild(nodeEl);
        });
    }

    /**
     * Update algorithm description
     */
    function updateAlgorithmDescription() {
        elements.algorithmDescription.innerHTML = AlgorithmDescriptions[state.mode] || '';
    }

    /**
     * Show a message overlay
     * 
     * @param {string} text - Message text
     * @param {boolean} isError - Whether this is an error message
     */
    function showMessage(text, isError = false) {
        elements.messageIcon.textContent = isError ? '✖' : '✔';
        elements.messageText.textContent = text;
        elements.messageOverlay.querySelector('.message-content').classList.toggle('error', isError);
        elements.messageOverlay.classList.remove('hidden');
    }

    /**
     * Hide the message overlay
     */
    function hideMessage() {
        elements.messageOverlay.classList.add('hidden');
    }

    // ========================================
    // Utility Functions
    // ========================================

    /**
     * Debounce function for resize handler
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // ========================================
    // Start Application
    // ========================================
    document.addEventListener('DOMContentLoaded', init);
})();
