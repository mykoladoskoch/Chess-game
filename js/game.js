// Fantasy Chess Game - Main Entry Point
import { initBoard } from './board.js';

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('board');
    const turnIndicator = document.querySelector('.turn-indicator');
    
    // Debug logging
    console.log('Chess game initialized');
    console.log('Board element:', board);
    console.log('Turn indicator:', turnIndicator);

    // Initialize the game board
    initBoard(board, turnIndicator);
});
