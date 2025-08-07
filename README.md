#  Real-Time 1-to-1 Chat App

A simple real-time chat app with live online user tracking using:

- FastAPI backend (WebSocket + REST)
- React frontend
- PostgreSQL database
- Docker (optional but recommended)

---

##  Features

-  Automatic user session (UUID)
-  Live list of online users
-  1-to-1 real-time chat via WebSocket
-  Graceful user disconnect handling
-  Fully Dockerized setup

---

##  Installation Options

###  Option 1: Run with Docker (Recommended)

> No need to install anything locally except Docker

####  Step-by-Step

```bash
# 1. Clone the repo
git clone https://github.com/pranaysand/chat-app.git
cd chat-app

# 2. Run the full stack
docker-compose up --build
