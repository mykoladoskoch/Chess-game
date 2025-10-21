// Check and Checkmate Detection Logic
import { gameState } from './gameState.js';
import { isValidMove, isValidMoveInState } from './validation.js';
import { copyBoardState, restoreBoardState } from './utils.js';

// Check if a square can be attacked by opponent pieces on the live board
export function canSquareBeAttacked(row, col, defenderColor, board) {
    const attackerColor = defenderColor === 'white' ? 'black' : 'white';
    const savedPlayer = gameState.currentPlayer;
    gameState.currentPlayer = attackerColor;
    
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board.children[r*8+c].firstChild;
            if (piece && piece.dataset.color === attackerColor) {
                // Special handling for pawn attacks (different from movement)
                if (piece.dataset.type === 'pawn') {
                    const direction = attackerColor === 'white' ? -1 : 1;
                    const attackRow = r + direction;
                    if (Math.abs(c - col) === 1 && attackRow === row) {
                        gameState.currentPlayer = savedPlayer;
                        return true;
                    }
                }
                // Standard move validation for other pieces
                else if (isValidMove(piece.dataset.type, r, c, row, col, board, attackerColor, true)) {
                    gameState.currentPlayer = savedPlayer;
                    return true;
                }
            }
        }
    }
    
    gameState.currentPlayer = savedPlayer;
    return false;
}

// Check if a square can be attacked by opponent pieces in a given state
export function canSquareBeAttackedInState(row, col, defenderColor, state) {
    const attackerColor = defenderColor === 'white' ? 'black' : 'white';
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = state.boardState[r][c];
            if (piece && piece.color === attackerColor) {
                // Special handling for pawn attacks
                if (piece.type === 'pawn') {
                    const direction = piece.color === 'white' ? -1 : 1;
                    const attackRow = r + direction;
                    if (Math.abs(c - col) === 1 && attackRow === row) {
                        return true;
                    }
                }
                // Standard move validation for other pieces
                else if (isValidMoveInState(piece.type, r, c, row, col, state, true, piece.color)) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Check if king is in check on the live board
export function isKingInCheck(color, board) {
    // Find king's position
    let kingPos = {row: -1, col: -1};
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board.children[row*8+col].firstChild;
            if (piece && piece.dataset.type === 'king' && piece.dataset.color === color) {
                kingPos = {row, col};
                break;
            }
        }
        if (kingPos.row !== -1) break;
    }

    if (kingPos.row === -1) return false; // King not found (shouldn't happen)

    const opponent = color === 'white' ? 'black' : 'white';
    // Save current player and switch to opponent for validation
    const savedPlayer = gameState.currentPlayer;
    gameState.currentPlayer = opponent;

    // Check all opponent pieces that can attack the king
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board.children[row*8+col].firstChild;
            if (piece && piece.dataset.color === opponent) {
                // Special case for pawns (they attack differently than they move)
                if (piece.dataset.type === 'pawn') {
                    const direction = piece.dataset.color === 'white' ? -1 : 1;
                    const attackRow = row + direction;
                    if (Math.abs(col - kingPos.col) === 1 && 
                        attackRow === kingPos.row) {
                        gameState.currentPlayer = savedPlayer;
                        return true;
                    }
                } 
                // For other pieces, use standard move validation
                else if (isValidMove(piece.dataset.type, row, col, kingPos.row, kingPos.col, board, piece.dataset.color, true)) {
                    gameState.currentPlayer = savedPlayer;
                    return true;
                }
            }
        }
    }
    
    gameState.currentPlayer = savedPlayer;
    return false;
}

// Check if king is in check in a given state
export function isKingInCheckInState(color, state) {
    // Find king's position
    let kingPos = {row: -1, col: -1};
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = state.boardState[row][col];
            if (piece && piece.type === 'king' && piece.color === color) {
                kingPos = {row, col};
                break;
            }
        }
        if (kingPos.row !== -1) break;
    }

    if (kingPos.row === -1) return false;

    // Check all opponent pieces that can attack the king
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = state.boardState[row][col];
            if (piece && piece.color !== color) {
                // Special case for pawns (they attack differently than they move)
                if (piece.type === 'pawn') {
                    const direction = piece.color === 'white' ? -1 : 1;
                    const attackRow = row + direction;
                    if (Math.abs(col - kingPos.col) === 1 && 
                        attackRow === kingPos.row) {
                        return true;
                    }
                } 
                // For other pieces, use standard move validation
                else if (isValidMoveInState(piece.type, row, col, kingPos.row, kingPos.col, state, true, piece.color)) {
                    return true;
                }
            }
        }
    }
    
    return false;
}

// Check if move would defend king from check and destination is safe
export function moveWouldDefendKing(piece, toRow, toCol) {
    const fromRow = parseInt(piece.parentElement.dataset.row);
    const fromCol = parseInt(piece.parentElement.dataset.col);
    const color = piece.dataset.color;
    const type = piece.dataset.type;
    
    // Create simulation state
    const simState = gameState.copy();
    
    // Apply move to simulation state
    simState.boardState[fromRow][fromCol] = null;
    simState.boardState[toRow][toCol] = {type, color};
    
    // For king moves, check if destination square is under attack in simulation state
    if (type === 'king') {
        if (canSquareBeAttackedInState(toRow, toCol, color, simState)) {
            return false;
        }
    }
    
    // Check if king is still in check in simulation
    return !isKingInCheckInState(color, simState);
}

// Get all pieces currently checking the king
export function getCheckingPieces(color, board) {
    const checkingPieces = [];
    const kingPos = {row: -1, col: -1};
    
    // Find king's position
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board.children[row*8+col].firstChild;
            if (piece && piece.dataset.type === 'king' && piece.dataset.color === color) {
                kingPos.row = row;
                kingPos.col = col;
                break;
            }
        }
        if (kingPos.row !== -1) break;
    }

    if (kingPos.row === -1) return checkingPieces;

    const opponent = color === 'white' ? 'black' : 'white';
    const savedPlayer = gameState.currentPlayer;
    gameState.currentPlayer = opponent;

    // Check all opponent pieces attacking the king
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board.children[row*8+col].firstChild;
            if (piece && piece.dataset.color === opponent) {
                if (isValidMove(piece.dataset.type, row, col, kingPos.row, kingPos.col, board, piece.dataset.color, true)) {
                    checkingPieces.push({
                        piece,
                        fromRow: row,
                        fromCol: col,
                        path: getAttackPath(row, col, kingPos.row, kingPos.col, piece.dataset.type)
                    });
                }
            }
        }
    }

    gameState.currentPlayer = savedPlayer;
    return checkingPieces;
}

// Get squares between attacker and king (for blocking)
export function getAttackPath(fromRow, fromCol, toRow, toCol, pieceType) {
    const path = [];
    if (pieceType === 'knight' || pieceType === 'pawn' || pieceType === 'king') {
        return path; // No blocking path for these pieces
    }

    const rowStep = fromRow === toRow ? 0 : fromRow < toRow ? 1 : -1;
    const colStep = fromCol === toCol ? 0 : fromCol < toCol ? 1 : -1;
    
    let row = fromRow + rowStep;
    let col = fromCol + colStep;
    
    while (row !== toRow || col !== toCol) {
        path.push({row, col});
        row += rowStep;
        col += colStep;
    }
    
    return path;
}

// Check for checkmate
export function isCheckmate(color, board, handlePieceClick) {
    const originalState = copyBoardState(board);
    
    // Try all possible moves to see if any would get out of check
    for (let fromRow = 0; fromRow < 8; fromRow++) {
        for (let fromCol = 0; fromCol < 8; fromCol++) {
            const fromIndex = fromRow * 8 + fromCol;
            const pieceData = originalState[fromIndex].piece;
            
            if (pieceData && pieceData.color === color) {
                for (let toRow = 0; toRow < 8; toRow++) {
                    for (let toCol = 0; toCol < 8; toCol++) {
                        const toIndex = toRow * 8 + toCol;
                        
                        // Create temporary state for this move simulation
                        const tempState = JSON.parse(JSON.stringify(originalState));
                        
                        // Check if move is valid
                        if (isValidMove(pieceData.type, fromRow, fromCol, toRow, toCol, board, pieceData.color)) {
                            // Simulate the move
                            tempState[fromIndex].piece = null;
                            tempState[toIndex].piece = {
                                type: pieceData.type,
                                color: pieceData.color
                            };
                            
                            // Apply the temporary state
                            restoreBoardState(tempState, board, handlePieceClick);
                            
                            // Check if still in check
                            const stillInCheck = isKingInCheck(color, board);
                            
                            // Restore original state
                            restoreBoardState(originalState, board, handlePieceClick);
                            
                            if (!stillInCheck) {
                                return false; // Found a valid move that gets out of check
                            }
                        }
                    }
                }
            }
        }
    }
    return true; // No moves get out of check - checkmate
}

// Validate castling move with all checks
export function isValidCastling(fromRow, fromCol, toRow, toCol, color, board) {
    const colDiff = toCol - fromCol;
    
    // Check if king has moved
    const kingPiece = gameState.boardState[fromRow][fromCol];
    if (kingPiece && kingPiece.hasMoved) {
        return false;
    }
    
    // Check if king is in check
    if (isKingInCheck(color, board)) {
        return false;
    }
    
    // Determine rook position and check if it has moved
    const rookCol = colDiff > 0 ? 7 : 0; // Kingside (7) or Queenside (0)
    const rookPiece = gameState.boardState[fromRow][rookCol];
    if (!rookPiece || rookPiece.type !== 'rook' || rookPiece.hasMoved) {
        return false;
    }
    
    // Check if path is clear between king and rook
    const startCol = Math.min(fromCol, rookCol) + 1;
    const endCol = Math.max(fromCol, rookCol);
    for (let col = startCol; col < endCol; col++) {
        if (gameState.boardState[fromRow][col]) {
            return false;
        }
    }
    
    // Check if king passes through or ends on a square under attack
    const step = colDiff > 0 ? 1 : -1;
    for (let col = fromCol + step; col !== toCol + step; col += step) {
        if (canSquareBeAttacked(fromRow, col, color, board)) {
            return false;
        }
    }
    
    return true;
}
