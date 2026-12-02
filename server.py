from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

PORT = 8080

class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

print(f"Xander Heredia website running at http://localhost:{PORT}")
ThreadingHTTPServer(("0.0.0.0", PORT), NoCacheHandler).serve_forever()
