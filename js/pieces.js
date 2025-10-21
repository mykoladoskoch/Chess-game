// Piece Movement and Rendering Logic
import { gameState } from './gameState.js';
import { getPieceSymbol } from './utils.js';
import { isValidMove } from './validation.js';
import { moveWouldDefendKing, getCheckingPieces } from './check.js';

// Render a piece to the board
export function renderPiece(row, col, type, color, board) {
    const square = board.children[row * 8 + col];
    const piece = document.createElement('div');
    piece.className = 'piece';
    piece.dataset.color = color;
    piece.dataset.type = type;
    
    piece.textContent = getPieceSymbol(type, color);
    piece.style.fontSize = '50px';
    piece.style.textAlign = 'center';
    piece.style.lineHeight = '80px';
    piece.style.color = color === 'white' ? '#fff' : '#000';
    
    square.appendChild(piece);
}

// Highlight valid moves for selected piece
export function highlightMoves(piece, board, isKingInCheck, clearHighlights) {
    clearHighlights();
    const square = piece.parentElement;
    const fromRow = parseInt(square.dataset.row);
    const fromCol = parseInt(square.dataset.col);
    const pieceType = piece.dataset.type;
    const color = piece.dataset.color;
    const inCheck = isKingInCheck(color, board);
    const checkingPieces = getCheckingPieces(color, board);

    // In check - only show moves that resolve the check
    if (inCheck && checkingPieces.length > 0) {
        // King can move out of attack
        if (pieceType === 'king') {
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    if (isValidMove(pieceType, fromRow, fromCol, row, col, board) && 
                        moveWouldDefendKing(piece, row, col)) {
                        const targetSquare = board.children[row*8+col];
                        targetSquare.classList.add(targetSquare.firstChild ? 'valid-capture' : 'valid-move');
                    }
                }
            }
        } 
        // Other pieces can block or capture
        else {
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    if (isValidMove(pieceType, fromRow, fromCol, row, col, board)) {
                        // Check if move would capture checking piece
                        const wouldCapture = checkingPieces.some(cp => 
                            cp.fromRow === row && cp.fromCol === col);
                        
                        // Check if move would block attack path
                        const wouldBlock = checkingPieces.length === 1 && 
                            checkingPieces[0].path.some(p => p.row === row && p.col === col);
                        
                        if (wouldCapture || wouldBlock) {
                            const targetSquare = board.children[row*8+col];
                            targetSquare.classList.add(targetSquare.firstChild ? 'valid-capture' : 'valid-move');
                        }
                    }
                }
            }
        }
    }
    // Not in check - show all valid moves that don't leave king in check
    else {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (isValidMove(pieceType, fromRow, fromCol, row, col, board) && 
                    moveWouldDefendKing(piece, row, col)) {
                    const targetSquare = board.children[row*8+col];
                    targetSquare.classList.add(targetSquare.firstChild ? 'valid-capture' : 'valid-move');
                }
            }
        }
    }
}

// Move a piece to a new square with animation
export function movePiece(piece, newSquare, board, updateTurnIndicator) {
    console.log('Attempting to move piece:', piece);
    console.log('From:', piece.parentElement);
    console.log('To:', newSquare);
    
    // If moving to same square, do nothing
    if (piece.parentElement === newSquare) {
        console.log('Aborting move - same square');
        piece.style.boxShadow = '';
        gameState.selectedPiece = null;
        return;
    }

    const fromRow = parseInt(piece.parentElement.dataset.row);
    const fromCol = parseInt(piece.parentElement.dataset.col);
    const toRow = parseInt(newSquare.dataset.row);
    const toCol = parseInt(newSquare.dataset.col);
    const color = piece.dataset.color;
    const type = piece.dataset.type;

    // Check for castling move
    let castlingRook = null;
    let rookFromCol = -1;
    let rookToCol = -1;
    
    if (type === 'king' && Math.abs(toCol - fromCol) === 2) {
        // Determine rook position and destination
        rookFromCol = toCol > fromCol ? 7 : 0; // Kingside (7) or Queenside (0)
        rookToCol = toCol > fromCol ? toCol - 1 : toCol + 1; // Place rook next to king
        
        // Get the rook piece
        const rookSquare = board.children[fromRow * 8 + rookFromCol];
        castlingRook = rookSquare.firstChild;
    }

    const capturedPiecesContainer = gameState.currentPlayer === 'white' 
        ? document.querySelector('.captured-black')
        : document.querySelector('.captured-white');

    // Get positions
    const oldSquare = piece.parentElement;
    const oldRect = oldSquare.getBoundingClientRect();
    const newRect = newSquare.getBoundingClientRect();
    const dx = newRect.left - oldRect.left;
    const dy = newRect.top - oldRect.top;

    // Apply transform for animation
    piece.style.transform = `translate(${dx}px, ${dy}px)`;
    piece.style.transition = 'transform 0.3s ease-in-out';

    // After animation completes
    setTimeout(() => {
        // Reset transform and ensure DOM update
        piece.style.transform = '';
        piece.style.transition = '';
        // Force layout recalculation
        void piece.offsetHeight;

        // If target square has a piece, capture it
        if (newSquare.firstChild) {
            const capturedPiece = newSquare.firstChild;
            const capturedClone = capturedPiece.cloneNode(true);
            capturedClone.style.boxShadow = '';
            capturedPiecesContainer.appendChild(capturedClone);
            newSquare.removeChild(capturedPiece);
        }

        // Remove piece from old square (ensure it's removed first)
        if (piece.parentElement) {
            piece.parentElement.removeChild(piece);
        }

        // Clear new square before adding piece
        while (newSquare.firstChild) {
            newSquare.removeChild(newSquare.firstChild);
        }
        newSquare.appendChild(piece);
        piece.style.boxShadow = '';

        // Update game state model
        gameState.boardState[fromRow][fromCol] = null;
        gameState.boardState[toRow][toCol] = {type, color, hasMoved: true};
        
        // Handle castling rook movement
        if (castlingRook) {
            // Get the rook's destination square
            const rookDestSquare = board.children[fromRow * 8 + rookToCol];
            
            // Remove rook from original square
            const rookSquare = board.children[fromRow * 8 + rookFromCol];
            if (rookSquare.firstChild) {
                rookSquare.removeChild(castlingRook);
            }
            
            // Place rook in new position
            rookDestSquare.appendChild(castlingRook);
            
            // Update game state for rook
            gameState.boardState[fromRow][rookFromCol] = null;
            gameState.boardState[fromRow][rookToCol] = {
                type: 'rook', 
                color: color, 
                hasMoved: true
            };
        }
        
        // Update current player
        gameState.currentPlayer = gameState.currentPlayer === 'white' ? 'black' : 'white';
        gameState.selectedPiece = null;
        
        // Update turn indicator
        updateTurnIndicator();
    }, 300);
}
