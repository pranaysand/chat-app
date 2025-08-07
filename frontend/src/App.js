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

    // ✅ Store WebSocket reference
    socketRef.current = ws;

    ws.onopen = () => {
      console.log('[WebSocket] Connected to server');
    };

    ws.onmessage = (event) => {
      console.log('[WebSocket] Message received:', event.data);
      const data = JSON.parse(event.data);

      if (data.type === "users") {
        setUsers(data.users.filter(u => u.id !== userId));
      } else {
        setMessages(prev => [...prev, data]);
      }
    };

    ws.onclose = () => {
      console.log('[WebSocket] Disconnected');
    };

    ws.onerror = (e) => {
      console.error('[WebSocket] Error:', e);
    };

    return () => {
      ws.close();
    };
  }, []);

  const sendMessage = (message) => {
    console.log("[sendMessage] Attempting to send:", message);
    console.log("[sendMessage] chatUser:", chatUser);
    console.log("[sendMessage] socketRef.current:", socketRef.current);

    if (
      chatUser &&
      socketRef.current &&
      socketRef.current.readyState === WebSocket.OPEN
    ) {
      socketRef.current.send(JSON.stringify({ to: chatUser.id, message }));
      setMessages(prev => [...prev, { from: userId, message }]);
    } else {
      console.warn("[sendMessage] Cannot send message. Conditions not met.");
    }
  };

  return (
    <div>
      <h2>Your ID: {userId.slice(0, 5)}</h2>
      <OnlineUsersList users={users} onSelect={setChatUser} />
      {chatUser && <ChatBox user={chatUser} messages={messages} onSend={sendMessage} />}
    </div>
  );
}

export default App;
