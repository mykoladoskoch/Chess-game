// Board Initialization and UI Logic
import { gameState } from './gameState.js';
import { renderPiece, highlightMoves, movePiece } from './pieces.js';
import { clearHighlights } from './utils.js';
import { isValidMove } from './validation.js';
import { moveWouldDefendKing, isKingInCheck, isCheckmate } from './check.js';

let selectedPiece = null;

// Initialize the board
export function initBoard(board, turnIndicator) {
    // Clear existing board
    board.innerHTML = '';

    // Create 8x8 grid
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.dataset.row = row;
            square.dataset.col = col;
            square.addEventListener('click', (e) => handlePieceClick(e, board, turnIndicator));
            board.appendChild(square);
        }
    }

    // Set initial pieces
    setupPieces(board);
    updateTurnIndicator(turnIndicator, board);
}

// Setup initial piece positions
function setupPieces(board) {
    gameState.initPieces();
    
    // Render pieces from gameState to DOM
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = gameState.boardState[row][col];
            if (piece) {
                renderPiece(row, col, piece.type, piece.color, board);
            }
        }
    }
}

// Handle piece selection/movement
function handlePieceClick(e, board, turnIndicator) {
    e.stopPropagation();
    console.log('--- Piece click event ---');
    console.log('Event target:', e.target);
    console.log('Current player:', gameState.currentPlayer);
    const clickedElement = e.target;
    const square = clickedElement.classList.contains('piece') 
        ? clickedElement.parentElement 
        : clickedElement;
    const piece = square.firstChild;

    console.log('Clicked square:', square);
    console.log('Clicked piece:', piece);
    
    // Allow clicks only on: current player's pieces or valid move squares
    if (!square.classList.contains('valid-move') && 
        !square.classList.contains('valid-capture') &&
        (!piece || piece.dataset.color !== gameState.currentPlayer)) {
        console.log('Invalid click - not a valid move target');
        return;
    }

    // If clicking on a highlighted square (move piece)
    if (square.classList.contains('valid-move') || 
        square.classList.contains('valid-capture')) {
        const piece = selectedPiece;
        const fromSquare = piece.parentElement;
        const fromRow = parseInt(fromSquare.dataset.row);
        const fromCol = parseInt(fromSquare.dataset.col);
        const toRow = parseInt(square.dataset.row);
        const toCol = parseInt(square.dataset.col);
        
        // Only allow move if it defends king when in check
        if (moveWouldDefendKing(piece, toRow, toCol)) {
            movePiece(piece, square, board, () => updateTurnIndicator(turnIndicator, board));
        }
        clearHighlights();
        return;
    }

    // If no piece is selected, select this one
    if (!selectedPiece) {
        selectedPiece = piece;
        piece.style.boxShadow = '0 0 10px gold';
        highlightMoves(piece, board, isKingInCheck, clearHighlights);
        return;
    }

    // If same piece is clicked again, deselect it
    if (selectedPiece === piece) {
        selectedPiece.style.boxShadow = '';
        selectedPiece = null;
        clearHighlights();
        return;
    }

    // Select new piece
    clearHighlights();
    selectedPiece.style.boxShadow = '';
    selectedPiece = piece;
    piece.style.boxShadow = '0 0 10px gold';
    highlightMoves(piece, board, isKingInCheck, clearHighlights);
}

// Update turn indicator
export function updateTurnIndicator(turnIndicator, board) {
    turnIndicator.innerHTML = `<span style="color: ${gameState.currentPlayer === 'white' ? '#fff' : '#000'}">${gameState.currentPlayer.toUpperCase()}'s turn</span>`;
    
    // Set background color based on current player
    if (gameState.currentPlayer === 'white') {
        turnIndicator.style.backgroundColor = 'rgba(46, 31, 21, 0.8)';
    } else {
        // Lighter background for black's turn to ensure text visibility
        turnIndicator.style.backgroundColor = 'rgba(180, 140, 100, 0.9)';
    }
    
    // Check for check/checkmate
    if (isKingInCheck(gameState.currentPlayer, board)) {
        if (isCheckmate(gameState.currentPlayer, board, (e) => handlePieceClick(e, board, turnIndicator))) {
            turnIndicator.textContent = `CHECKMATE! ${gameState.currentPlayer === 'white' ? 'BLACK' : 'WHITE'} WINS!`;
            board.style.pointerEvents = 'none';
        } else {
            turnIndicator.textContent = `${gameState.currentPlayer.toUpperCase()} is in CHECK!`;
            turnIndicator.style.color = '#ff0000';
        }
    }
}
