#!/usr/bin/env python3
"""Local-only static server for the Blackbox Field Guide (127.0.0.1 only)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

HOST = "127.0.0.1"
PORT = 8799
ROOT = Path(__file__).resolve().parent

class QuietHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

if __name__ == "__main__":
    os.chdir(ROOT)
    print(f"Blackbox Field Guide running locally at http://{HOST}:{PORT}")
    ThreadingHTTPServer((HOST, PORT), QuietHandler).serve_forever()
