// Game State Management
export const gameState = {
    currentPlayer: 'white',
    selectedPiece: null,
    boardState: Array(8).fill().map(() => Array(8).fill(null)),
    
    // Initialize piece positions
    initPieces() {
        // Black pieces
        this.boardState[0] = [
            {type: 'rook', color: 'black', hasMoved: false},
            {type: 'knight', color: 'black', hasMoved: false},
            {type: 'bishop', color: 'black', hasMoved: false},
            {type: 'queen', color: 'black', hasMoved: false},
            {type: 'king', color: 'black', hasMoved: false},
            {type: 'bishop', color: 'black', hasMoved: false},
            {type: 'knight', color: 'black', hasMoved: false},
            {type: 'rook', color: 'black', hasMoved: false}
        ];
        for (let col = 0; col < 8; col++) {
            this.boardState[1][col] = {type: 'pawn', color: 'black', hasMoved: false};
        }

        // White pieces
        this.boardState[7] = [
            {type: 'rook', color: 'white', hasMoved: false},
            {type: 'knight', color: 'white', hasMoved: false},
            {type: 'bishop', color: 'white', hasMoved: false},
            {type: 'queen', color: 'white', hasMoved: false},
            {type: 'king', color: 'white', hasMoved: false},
            {type: 'bishop', color: 'white', hasMoved: false},
            {type: 'knight', color: 'white', hasMoved: false},
            {type: 'rook', color: 'white', hasMoved: false}
        ];
        for (let col = 0; col < 8; col++) {
            this.boardState[6][col] = {type: 'pawn', color: 'white', hasMoved: false};
        }
    },
    
    // Create a deep copy of the game state for simulations
    copy() {
        return JSON.parse(JSON.stringify(this));
    }
};
