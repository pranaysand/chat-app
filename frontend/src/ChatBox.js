import React, { useState, useEffect, useRef } from 'react';

function ChatBox({ user, messages, onSend }) {
  const [input, setInput] = useState('');
  const messageEndRef = useRef(null);

  const handleSend = () => {
    if (input.trim()) {
      onSend(input);
      setInput('');
    }
  };

  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #b3d1ff',
      padding: '1rem'
    }}>
      <h3 style={{ marginBottom: '1rem', color: '#004080' }}>
        Chatting with {user.name}
      </h3>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '1rem',
        border: '1px solid #ccc',
        borderRadius: '5px',
        marginBottom: '1rem',
        backgroundColor: '#f2f9ff'
      }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{
            marginBottom: '0.5rem',
            textAlign: msg.from === user.id ? 'left' : 'right'
          }}>
            <strong style={{ color: '#005cbf' }}>
              {msg.from.slice(0, 5)}:
            </strong> {msg.message}
          </div>
        ))}
        <div ref={messageEndRef} />
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          style={{
            flex: 1,
            padding: '0.5rem',
            borderRadius: '4px',
            border: '1px solid #80bfff'
          }}
          placeholder="Type your message..."
        />
        <button
          onClick={handleSend}
          style={{
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default ChatBox;
