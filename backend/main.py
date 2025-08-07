from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from uuid import uuid4
from typing import Dict
import asyncio
import asyncpg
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

connections: Dict[str, WebSocket] = {}

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://chatuser:chatpass@db:5432/chatdb")

async def get_db():
    retries = 5
    delay = 2  # seconds
    for i in range(retries):
        try:
            conn = await asyncpg.connect(DATABASE_URL)
            return conn
        except Exception as e:
            print(f"[DB] Connection failed ({i + 1}/{retries}), retrying in {delay}s... Error: {e}")
            await asyncio.sleep(delay)
    raise Exception("Could not connect to the PostgreSQL database after several retries.")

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

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await websocket.accept()
    name = f"User-{user_id[:5]}"
    connections[user_id] = websocket

    db = await get_db()
    await db.execute("INSERT INTO online_users (id, name) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING", user_id, name)

    await broadcast_users()

    try:
        while True:
            data = await websocket.receive_json()
            target_id = data.get("to")
            message = data.get("message")
            if target_id in connections:
                await connections[target_id].send_json({"from": user_id, "message": message})
    except WebSocketDisconnect:
        del connections[user_id]
        await db.execute("DELETE FROM online_users WHERE id = $1", user_id)
        await broadcast_users()
        await db.close()

async def broadcast_users():
    db = await get_db()
    rows = await db.fetch("SELECT id, name FROM online_users")
    users = [{"id": str(row["id"]), "name": row["name"]} for row in rows]
    for conn in connections.values():
        await conn.send_json({"type": "users", "users": users})
    await db.close()

@app.get("/online-users")
async def get_online_users():
    db = await get_db()
    rows = await db.fetch("SELECT id, name FROM online_users")
    await db.close()
    return [{"id": str(row["id"]), "name": row["name"]} for row in rows]