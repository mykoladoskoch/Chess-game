# Fantasy Chess Game

A fully-featured chess game built with vanilla JavaScript, HTML5, and CSS3. Features a modular ES6 architecture with complete chess rule implementation and a fantasy-themed user interface.

## Features

- Complete chess rules including castling
- Check and checkmate detection
- Move validation and highlighting
- Captured pieces tracking
- Smooth piece animations
- Responsive design
- Fantasy-themed styling

## Project Structure

```
chess/
├── index.html                 # Application entry point
├── run_chess.py              # Python launcher script
├── run_chess.bat             # Windows batch launcher
├── BUILD_EXE.md              # Executable creation guide
├── css/
│   └── styles.css            # All styling and animations
└── js/
    ├── game.js               # Application initialization
    ├── gameState.js          # State management
    ├── board.js              # UI and event handling
    ├── pieces.js             # Piece logic and rendering
    ├── validation.js         # Move validation rules
    ├── check.js              # Check/checkmate detection
    └── utils.js              # Utility functions
```

## Architecture

### Module Organization

**game.js** - Application entry point that initializes the game

**gameState.js** - Manages game state including current player, board state, and piece positions

**board.js** - Handles UI interactions, board rendering, and event management

**pieces.js** - Manages piece rendering, move highlighting, and animations

**validation.js** - Implements chess movement rules for all pieces

**check.js** - Handles check/checkmate detection and king safety validation

**utils.js** - Provides helper functions for piece symbols and state management

## Getting Started

### Prerequisites

- Modern web browser (Chrome 61+, Firefox 60+, Safari 11+, Edge 16+)
- Python 3.x

### Running the Game

#### Quick Launch (Recommended)

**Windows:**
```bash
run_chess.bat
```

**All Platforms:**
```bash
python run_chess.py
```

The launcher will start a local server and automatically open the game in your browser.

#### Manual Server

```bash
python -m http.server 8000
# Then open: http://localhost:8000
```

#### Create Executable

```bash
pip install pyinstaller
pyinstaller --onefile --noconsole --name "ChessGame" run_chess.py
```

See `BUILD_EXE.md` for detailed instructions.

## How to Play

1. Launch the game using one of the methods above
2. White moves first - click a piece to select it
3. Valid moves are highlighted (green for moves, red for captures)
4. Click a highlighted square to move
5. The game enforces all chess rules including check and checkmate

## Technical Details

### Technology Stack

- HTML5
- CSS3
- JavaScript ES6+ with modules
- Python 3 (for local server)

### Why a Local Server?

ES6 modules require CORS compliance. Browsers block module imports when opening HTML files directly from the file system for security reasons. A local HTTP server resolves this.

### Game Logic Flow

1. User clicks a piece → board.js handles the event
2. pieces.js highlights valid moves using validation.js
3. User clicks destination → check.js validates the move
4. pieces.js executes the move with animation
5. gameState.js updates the board state
6. check.js evaluates for check/checkmate
7. board.js updates the UI

## License

Free to use and modify.
