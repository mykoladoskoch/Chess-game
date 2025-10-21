// Utility Functions

// Get piece Unicode symbols
export function getPieceSymbol(type, color) {
    const symbols = {
        king: color === 'white' ? '♔' : '♚',
        queen: color === 'white' ? '♕' : '♛',
        rook: color === 'white' ? '♖' : '♜',
        bishop: color === 'white' ? '♗' : '♝',
        knight: color === 'white' ? '♘' : '♞',
        pawn: color === 'white' ? '♙' : '♟'
    };
    return symbols[type];
}

// Create a deep copy of board state for simulation
export function copyBoardState(board) {
    const state = [];
    for (let i = 0; i < 64; i++) {
        const square = board.children[i];
        state.push({
            row: parseInt(square.dataset.row),
            col: parseInt(square.dataset.col),
            piece: square.firstChild ? {
                type: square.firstChild.dataset.type,
                color: square.firstChild.dataset.color
            } : null
        });
    }
    return state;
}

// Restore board from copied state
export function restoreBoardState(state, boardElement, handlePieceClick) {
    boardElement.innerHTML = '';
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.dataset.row = row;
            square.dataset.col = col;
            square.addEventListener('click', handlePieceClick);
            boardElement.appendChild(square);
        }
    }
    
    state.forEach(sq => {
        if (sq.piece) {
            const piece = document.createElement('div');
            piece.className = 'piece';
            piece.dataset.color = sq.piece.color;
            piece.dataset.type = sq.piece.type;
            
            piece.textContent = getPieceSymbol(sq.piece.type, sq.piece.color);
            piece.style.fontSize = '50px';
            piece.style.textAlign = 'center';
            piece.style.lineHeight = '80px';
            piece.style.color = sq.piece.color === 'white' ? '#fff' : '#000';
            
            boardElement.children[sq.row * 8 + sq.col].appendChild(piece);
        }
    });
}

// Clear all move highlights
export function clearHighlights() {
    document.querySelectorAll('.valid-move, .valid-capture').forEach(el => {
        el.classList.remove('valid-move', 'valid-capture');
    });
}
