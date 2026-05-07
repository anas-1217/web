import React, { useState, useEffect } from "react";
import "./ChatW.css";

function ChatW() {
  const [isOpen, setIsOpen] = useState(false); // For toggling chat
  const [messages, setMessages] = useState([]); // Message history
  const [input, setInput] = useState(''); // Current input

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };
  const sendMessage = async () => {
    if (input.trim() === '') return;

    const messageText = input.trim();
    const newMsg = { sender: 'user', text: messageText };

    setMessages(prev => [...prev, newMsg]);
    setInput('');

    try {
      const sendRes = await fetch('http://localhost:5000/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          senderId: 'A',
          receiverId: 'B',
          message: messageText
        })
      });

      if (!sendRes.ok) {
        throw new Error('Failed to store user message');
      }
      setTimeout(async () => {
        try {
          await fetch('http://localhost:5000/send', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              senderId: 'B',
              receiverId: 'A',
              message: 'Message received.'
            })
          });
          fetchMessages();
        } catch (err) {
          console.error('Error sending contact reply:', err);
        }
      }, 400);
    } catch (err) {
      console.error('Error sending message:', err);
      fetchMessages();
    }
  };
  const fetchMessages = async () => {
    try {
      const res = await fetch(
        'http://localhost:5000/messages?user1=A&user2=B'
      );

      if (!res.ok) {
        throw new Error('Failed to fetch messages');
      }

      const data = await res.json();

      const formatted = data.map(msg => ({
        sender: msg.senderId === 'A' ? 'user' : 'contact',
        text: msg.message
      }));

      setMessages(formatted);
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMessages();
    }
  }, [isOpen]);

  return (
    <div>
      <button className="ab" onClick={toggleChat}>
        {isOpen ? 'Close Chat' : 'Open Chat'}
      </button>

      {isOpen && (
        <div className="chat">
          <div className="chat-header">Chat</div>

          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`chat-message ${msg.sender === 'user' ? 'right' : 'left'}`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <div className="chat-input">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type a message..."
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
            />
            <button onClick={sendMessage}>➤</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatW;