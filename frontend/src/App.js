import React, { useEffect, useState, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import OnlineUsersList from './OnlineUsersList';
import ChatBox from './ChatBox';

const userId = uuidv4();

function App() {
  const [users, setUsers] = useState([]);
  const [chatUser, setChatUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    const backendHost = window.location.hostname === 'localhost'
      ? 'localhost'
      : 'backend';

    const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${wsProtocol}://${backendHost}:8000/ws/${userId}`);

    socketRef.current = ws;

    ws.onopen = () => console.log('[WebSocket] Connected');
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "users") {
        setUsers(data.users.filter(u => u.id !== userId));
      } else {
        setMessages(prev => [...prev, data]);
      }
    };
    ws.onclose = () => console.log('[WebSocket] Closed');
    ws.onerror = (e) => console.error('[WebSocket] Error:', e);

    return () => ws.close();
  }, []);

  const sendMessage = (message) => {
    if (chatUser && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ to: chatUser.id, message }));
      setMessages(prev => [...prev, { from: userId, message }]);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      backgroundColor: '#e6f0ff',
      fontFamily: 'Arial, sans-serif'
    }}>
      <header style={{
        backgroundColor: '#005cbf',
        color: 'white',
        padding: '1rem',
        textAlign: 'center'
      }}>
        <h1>Real-Time Chat App</h1>
        <p>Your ID: {userId.slice(0, 5)}</p>
      </header>

      <main style={{
        display: 'flex',
        flex: 1,
        padding: '1rem',
        gap: '1rem',
        overflow: 'hidden'
      }}>
        <div style={{
          flex: '0 0 200px',
          backgroundColor: '#cce0ff',
          borderRadius: '5px',
          padding: '1rem',
          overflowY: 'auto',
          height: '100%'
        }}>
          <OnlineUsersList users={users} onSelect={setChatUser} />
        </div>

        <div style={{ flex: 1 }}>
          {chatUser ? (
            <ChatBox user={chatUser} messages={messages} onSend={sendMessage} />
          ) : (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              color: '#666'
            }}>
              <p>Select a user to start chatting</p>
            </div>
          )}
        </div>
      </main>

      <footer style={{
        backgroundColor: '#005cbf',
        color: 'white',
        textAlign: 'center',
        padding: '0.5rem'
      }}>
        <p>© 2025 Real-Time Chat. Built with FastAPI & React.</p>
      </footer>
    </div>
  );
}

export default App;
