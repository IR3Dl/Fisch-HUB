#!/usr/bin/env python3
"""Controlador local do llama-server para Companhia IA."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json, subprocess, threading, time

HOME = Path.home()
LLAMA = HOME / "llama.cpp"
BINARY = LLAMA / "build/bin/llama-server"
MODEL = LLAMA / "models/qwen3-4b-q4_k_m.gguf"
LOG = LLAMA / "llama-server.log"
PORT = 8765
ORIGIN = "https://ir3dl.github.io"

_lock = threading.Lock()
_process = None
_log_handle = None

def status():
    global _process
    with _lock:
        running = _process is not None and _process.poll() is None
        if not running:
            _process = None
        return {"ok": True, "running": running, "pid": _process.pid if running else None}

def start_server():
    global _process, _log_handle
    with _lock:
        if _process is not None and _process.poll() is None:
            return {"ok": True, "running": True, "already_running": True, "pid": _process.pid}
        if not BINARY.exists():
            return {"ok": False, "error": f"Não encontrei {BINARY}"}
        if not MODEL.exists():
            return {"ok": False, "error": f"Não encontrei {MODEL}"}
        _log_handle = open(LOG, "a", buffering=1)
        _process = subprocess.Popen(
            [str(BINARY), "-m", str(MODEL), "--host", "127.0.0.1",
             "--port", "8080", "-c", "3072", "-np", "1", "-t", "3",
             "-n", "192", "--jinja"],
            cwd=str(LLAMA), stdout=_log_handle, stderr=subprocess.STDOUT,
            start_new_session=True
        )
        pid = _process.pid
    time.sleep(1.2)
    if _process.poll() is not None:
        return {"ok": False, "running": False, "error": "O llama-server encerrou ao iniciar. Confira ~/llama.cpp/llama-server.log"}
    return {"ok": True, "running": True, "pid": pid}

def stop_server():
    global _process, _log_handle
    with _lock:
        proc = _process
        if proc is None or proc.poll() is not None:
            _process = None
            return {"ok": True, "running": False, "already_stopped": True}
        proc.terminate()
    try:
        proc.wait(timeout=12)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait(timeout=5)
    with _lock:
        _process = None
        if _log_handle:
            _log_handle.close()
            _log_handle = None
    return {"ok": True, "running": False}

class Handler(BaseHTTPRequestHandler):
    def add_cors_headers(self):
        origin = self.headers.get("Origin", "")
        if origin == ORIGIN:
            self.send_header("Access-Control-Allow-Origin", ORIGIN)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")
    def reply(self, data, code=200):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.add_cors_headers()
        self.end_headers()
        self.wfile.write(body)
    def do_OPTIONS(self):
        if self.headers.get("Origin", "") != ORIGIN:
            return self.reply({"ok": False, "error": "Origem não autorizada"}, 403)
        self.send_response(204); self.add_cors_headers(); self.end_headers()
    def do_GET(self):
        if self.path == "/status":
            return self.reply(status())
        return self.reply({"ok": False, "error": "Rota não encontrada"}, 404)
    def do_POST(self):
        if self.headers.get("Origin", "") != ORIGIN:
            return self.reply({"ok": False, "error": "Origem não autorizada"}, 403)
        if self.path == "/start":
            return self.reply(start_server())
        if self.path == "/stop":
            return self.reply(stop_server())
        return self.reply({"ok": False, "error": "Rota não encontrada"}, 404)
    def log_message(self, *_):
        pass

if __name__ == "__main__":
    if not BINARY.exists() or not MODEL.exists():
        raise SystemExit("Não encontrei o llama.cpp ou o modelo Qwen nos caminhos esperados.")
    print("Controlador Companhia IA ativo em http://127.0.0.1:8765")
    print("Mantenha este processo em execução. O Qwen inicia desligado.")
    HTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
