import React, { useState } from 'react';

function ChatBox({ user, messages, onSend }) {
    console.log("messages", messages)
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      onSend(input);
      setInput('');
    }
  };

  return (
    <div>
      <h4>Chatting with {user.name}</h4>
      <div style={{ border: '1px solid #ccc', height: '200px', overflowY: 'scroll' }}>
        {messages.map((msg, idx) => (
          <div key={idx}><strong>{msg.from.slice(0, 5)}:</strong> {msg.message}</div>
        ))}
      </div>
      <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} />
      <button onClick={handleSend}>Send</button>
    </div>
  );
}

export default ChatBox;