# Creating an Executable (.exe) for the Chess Game

This guide will help you create a standalone `.exe` file that launches the chess game with one double-click.

## Prerequisites

- Python installed on your system
- pip (Python package manager)

## Step-by-Step Instructions

### 1. Install PyInstaller

Open Command Prompt or PowerShell and run:

```bash
pip install pyinstaller
```

### 2. Navigate to Your Chess Directory

```bash
cd C:\Users\Mykola\Desktop\chess
```

### 3. Create the Executable

Run this command to build the executable:

```bash
pyinstaller --onefile --noconsole --name "ChessGame" run_chess.py
```

**Command Explanation:**
- `--onefile`: Creates a single executable file
- `--noconsole`: Hides the console window (game opens in browser only)
- `--name "ChessGame"`: Names the executable "ChessGame.exe"

**Alternative (with console window for debugging):**
```bash
pyinstaller --onefile --name "ChessGame" run_chess.py
```

### 4. Find Your Executable

After the build completes, you'll find:
- `ChessGame.exe` in the `dist` folder
- You can move this `.exe` file to your main chess directory

### 5. Clean Up (Optional)

You can delete these build artifacts:
- `build/` folder
- `ChessGame.spec` file
- `__pycache__/` folder

Keep the `dist/ChessGame.exe` file!

## Using the Executable

1. **Double-click `ChessGame.exe`**
2. Your default browser will open with the chess game
3. The server runs in the background
4. Close the browser tab when done
5. The server will automatically stop

## Troubleshooting

### "Windows protected your PC" message
- Click "More info"
- Click "Run anyway"
- This happens because the .exe isn't digitally signed

### Port already in use
- Close any other applications using port 8000
- Or edit `run_chess.py` and change `PORT = 8000` to another number

### Antivirus blocking the .exe
- Add an exception for the executable in your antivirus software
- This is common with PyInstaller executables

## Distribution

If you want to share the game:
1. Copy the entire `chess` folder
2. Include `ChessGame.exe` in the root
3. Users can double-click the .exe to play
4. No Python installation required on their end!

## File Size

The executable will be approximately 8-12 MB because it includes:
- Python interpreter
- Required libraries
- Your game files

This is normal for PyInstaller executables.
