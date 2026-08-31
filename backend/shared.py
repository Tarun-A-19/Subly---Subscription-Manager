"""
Shared singleton objects used across main.py and routers.
Extracted here to break circular import chains.
"""
from slowapi import Limiter
from slowapi.util import get_remote_address
from fastapi import WebSocket
from typing import Dict


# --- Rate Limiter (used by auth.py and main.py) ---
limiter = Limiter(key_func=get_remote_address)


# --- WebSocket Connection Manager (used by usage.py and main.py) ---
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        self.active_connections[client_id] = websocket

    def disconnect(self, client_id: str):
        if client_id in self.active_connections:
            del self.active_connections[client_id]

    async def send_personal_message(self, message: dict, client_id: str):
        if client_id in self.active_connections:
            await self.active_connections[client_id].send_json(message)

manager = ConnectionManager()
