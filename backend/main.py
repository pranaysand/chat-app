from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, List
from uuid import uuid4
import asyncpg
import asyncio
import os

app = FastAPI()

# Allow CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store active WebSocket connections
connections: Dict[str, WebSocket] = {}

# Database config
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://chatuser:chatpass@db:5432/chatdb")

# ---------------------------
# ✅ Pydantic Models
# ---------------------------

class ChatMessage(BaseModel):
    to: str
    message: str

class OnlineUser(BaseModel):
    id: str
    name: str

class UserListResponse(BaseModel):
    type: str = "users"
    users: List[OnlineUser]

# ---------------------------
# ✅ Database Connection Helper
# ---------------------------

async def get_db():
    retries = 5
    delay = 2
    for i in range(retries):
        try:
            conn = await asyncpg.connect(DATABASE_URL)
            return conn
        except Exception as e:
            print(f"[DB] Retry {i+1}/{retries} - Error: {e}")
            await asyncio.sleep(delay)
    raise Exception("Could not connect to DB")

# ---------------------------
# ✅ App Startup
# ---------------------------

@app.on_event("startup")
async def startup():
    conn = await get_db()
    await conn.execute("""
        CREATE TABLE IF NOT EXISTS online_users (
            id UUID PRIMARY KEY,
            name TEXT
        )
    """)
    await conn.close()

# ---------------------------
# ✅ WebSocket Endpoint
# ---------------------------

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await websocket.accept()
    print(f"[WS] Connected: {user_id}")

    name = f"User-{user_id[:5]}"
    connections[user_id] = websocket

    db = await get_db()
    await db.execute(
        "INSERT INTO online_users (id, name) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING",
        user_id, name
    )
    await broadcast_users()
    
    try:
        while True:
            data = await websocket.receive_json()
            try:
                chat_data = ChatMessage(**data)
            except Exception as e:
                print(f"[WS] Invalid message format: {e}")
                continue

            target_ws = connections.get(chat_data.to)
            if target_ws:
                await target_ws.send_json({
                    "from": user_id,
                    "message": chat_data.message
                })
    except WebSocketDisconnect:
        print(f"[WS] Disconnected: {user_id}")
        del connections[user_id]
        await db.execute("DELETE FROM online_users WHERE id = $1", user_id)
        await broadcast_users()
        await db.close()

# ---------------------------
# ✅ Broadcast Online Users
# ---------------------------

async def broadcast_users():
    db = await get_db()
    rows = await db.fetch("SELECT id, name FROM online_users")
    users = [OnlineUser(id=str(row["id"]), name=row["name"]) for row in rows]
    payload = UserListResponse(users=users).dict()

    for conn in connections.values():
        await conn.send_json(payload)

    await db.close()

# ---------------------------
# ✅ REST API: Get Online Users
# ---------------------------

@app.get("/online-users", response_model=List[OnlineUser])
async def get_online_users():
    db = await get_db()
    rows = await db.fetch("SELECT id, name FROM online_users")
    await db.close()
    return [OnlineUser(id=str(row["id"]), name=row["name"]) for row in rows]
