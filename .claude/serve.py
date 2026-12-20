"""Local preview server: serves the site with caching turned off, so edits show on reload."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class NoCache(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 5174
root = Path(__file__).resolve().parent.parent
handler = partial(NoCache, directory=str(root))
print(f'Serving {root} at http://localhost:{port}', flush=True)
ThreadingHTTPServer(('127.0.0.1', port), handler).serve_forever()
