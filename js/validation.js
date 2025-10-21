// Move Validation Logic
import { gameState } from './gameState.js';

// Validate chess moves on the live board
export function isValidMove(pieceType, fromRow, fromCol, toRow, toCol, board, movingColor = gameState.currentPlayer, ignoreCheck = false) {
    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;
    const absRowDiff = Math.abs(rowDiff);
    const absColDiff = Math.abs(colDiff);
    const targetSquare = board.children[toRow*8+toCol];
    const targetPiece = targetSquare.firstChild;
    
    // Cannot capture own pieces
    if (targetPiece && targetPiece.dataset.color === movingColor) {
        return false;
    }
    
    // Cannot move to square containing king (except during check simulation)
    if (!ignoreCheck && targetPiece && targetPiece.dataset.type === 'king') {
        return false;
    }

    // Check path is clear (for sliding pieces)
    function isPathClear() {
        const rowStep = rowDiff === 0 ? 0 : rowDiff > 0 ? 1 : -1;
        const colStep = colDiff === 0 ? 0 : colDiff > 0 ? 1 : -1;
        let checkRow = fromRow + rowStep;
        let checkCol = fromCol + colStep;
        
        while (checkRow !== toRow || checkCol !== toCol) {
            if (board.children[checkRow*8+checkCol].firstChild) {
                return false;
            }
            checkRow += rowStep;
            checkCol += colStep;
        }
        return true;
    }

    switch(pieceType) {
        case 'pawn':
            const direction = movingColor === 'white' ? -1 : 1;
            const startRow = movingColor === 'white' ? 6 : 1;
            
            // Forward moves
            if (colDiff === 0) {
                // Standard one-square move
                if (rowDiff === direction && !targetPiece) {
                    return true;
                }
                // Two-square move from starting position
                if (fromRow === startRow && 
                    rowDiff === 2*direction && 
                    !targetPiece) {
                    // Check if intermediate square is empty
                    const midRow = fromRow + direction;
                    if (!board.children[midRow*8+fromCol].firstChild) {
                        return true;
                    }
                }
            }
            // Diagonal captures
            else if (absColDiff === 1 && 
                     rowDiff === direction && 
                     targetPiece) {
                return true;
            }
            return false;

        case 'rook':
            // Rooks move straight any number of squares
            return (absRowDiff === 0 || absColDiff === 0) && isPathClear();

        case 'knight':
            // Knights move in L-shape
            return (absRowDiff === 2 && absColDiff === 1) || 
                   (absRowDiff === 1 && absColDiff === 2);

        case 'bishop':
            // Bishops move diagonally any number of squares
            return absRowDiff === absColDiff && isPathClear();

        case 'queen':
            // Queens move any number of squares straight or diagonally
            return (absRowDiff === 0 || absColDiff === 0 || absRowDiff === absColDiff) && 
                   isPathClear();

        case 'king':
            // Standard king move - one square in any direction
            if (absRowDiff <= 1 && absColDiff <= 1) {
                return true;
            }
            
            // Castling logic - will be handled by check.js functions
            if (absRowDiff === 0 && absColDiff === 2) {
                return true; // Basic validation, detailed check happens in check.js
            }
            
            return false;

        default:
            return false;
    }
}

// Validate chess moves in a given state
export function isValidMoveInState(pieceType, fromRow, fromCol, toRow, toCol, state, ignoreCheck = false, movingColor) {
    movingColor = movingColor || state.currentPlayer;
    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;
    const absRowDiff = Math.abs(rowDiff);
    const absColDiff = Math.abs(colDiff);
    const targetPiece = state.boardState[toRow][toCol];

    // Cannot capture own pieces
    if (targetPiece && targetPiece.color === movingColor) {
        return false;
    }
    
    // Cannot move to square containing king (except during check simulation)
    if (!ignoreCheck && targetPiece && targetPiece.type === 'king') {
        return false;
    }
    
    // Check path is clear (for sliding pieces)
    function isPathClear() {
        const rowStep = rowDiff === 0 ? 0 : (rowDiff > 0 ? 1 : -1);
        const colStep = colDiff === 0 ? 0 : (colDiff > 0 ? 1 : -1);
        let checkRow = fromRow + rowStep;
        let checkCol = fromCol + colStep;
        
        while (checkRow !== toRow || checkCol !== toCol) {
            if (state.boardState[checkRow][checkCol]) {
                return false;
            }
            checkRow += rowStep;
            checkCol += colStep;
        }
        return true;
    }
    
    switch(pieceType) {
        case 'pawn':
            const direction = movingColor === 'white' ? -1 : 1;
            const startRow = movingColor === 'white' ? 6 : 1;
            // Forward moves
            if (colDiff === 0) {
                if (rowDiff === direction && !targetPiece) {
                    return true;
                }
                if (fromRow === startRow &&
                    rowDiff === 2 * direction && 
                    !targetPiece) {
                    const midRow = fromRow + direction;
                    if (!state.boardState[midRow][fromCol]) {
                        return true;
                    }
                }
            } else if (absColDiff === 1 &&
                       rowDiff === direction &&
                       targetPiece) {
                return true;
            }
            return false;
        case 'rook':
            return (absRowDiff === 0 || absColDiff === 0) && isPathClear();
        case 'knight':
            return (absRowDiff === 2 && absColDiff === 1) || 
                   (absRowDiff === 1 && absColDiff === 2);
        case 'bishop':
            return absRowDiff === absColDiff && isPathClear();
        case 'queen':
            return (absRowDiff === 0 || absColDiff === 0 || absRowDiff === absColDiff) && isPathClear();
        case 'king':
            return absRowDiff <= 1 && absColDiff <= 1;
        default:
            return false;
    }
}
