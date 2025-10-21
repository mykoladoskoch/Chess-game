#!/usr/bin/env python3
"""
Chess Game Launcher
Starts a local HTTP server and opens the game in your default browser.
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import threading
import time

# Configuration
PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class ChessServerHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
    
    def log_message(self, format, *args):
        # Suppress server logs for cleaner output
        pass

def start_server():
    """Start the HTTP server"""
    with socketserver.TCPServer(("", PORT), ChessServerHandler) as httpd:
        print(f"🎮 Chess Game Server Running!")
        print(f"📍 Server: http://localhost:{PORT}")
        print(f"🌐 Opening game in your browser...")
        print(f"\n✨ Game is ready! Close this window to stop the server.\n")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\n👋 Shutting down server...")
            httpd.shutdown()

def open_browser():
    """Open the game in the default browser after a short delay"""
    time.sleep(1.5)  # Wait for server to start
    webbrowser.open(f'http://localhost:{PORT}/index.html')

if __name__ == "__main__":
    # Check if port is already in use
    try:
        # Start browser opener in a separate thread
        browser_thread = threading.Thread(target=open_browser, daemon=True)
        browser_thread.start()
        
        # Start the server (this blocks)
        start_server()
        
    except OSError as e:
        if "Address already in use" in str(e):
            print(f"❌ Error: Port {PORT} is already in use!")
            print(f"💡 Try closing other applications or changing the PORT in this script.")
        else:
            print(f"❌ Error starting server: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        sys.exit(1)
