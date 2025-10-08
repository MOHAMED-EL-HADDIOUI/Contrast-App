'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket;

export default function WebSocketTestPage() {
  const [connectionStatus, setConnectionStatus] = useState<string>('Disconnected');
  const [messages, setMessages] = useState<string[]>([]);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    // Initialize WebSocket connection
    socket = io('http://localhost:3000', {
      transports: ['websocket'],
      withCredentials: true,
    });

    socket.on('connect', () => {
      setConnectionStatus('Connected');
      setMessages(prev => [...prev, 'WebSocket connected']);
    });

    socket.on('disconnect', () => {
      setConnectionStatus('Disconnected');
      setMessages(prev => [...prev, 'WebSocket disconnected']);
    });

    socket.on('connect_error', (error) => {
      setConnectionStatus('Connection Error');
      setMessages(prev => [...prev, `Connection error: ${error.message}`]);
    });

    // Cleanup on unmount
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  const sendMessage = () => {
    if (message.trim() && socket) {
      socket.emit('message', { content: message });
      setMessages(prev => [...prev, `Sent: ${message}`]);
      setMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-4">WebSocket Connection Test</h1>
        
        <div className="mb-6 p-4 bg-gray-100 rounded">
          <h2 className="text-lg font-semibold">Connection Status: {connectionStatus}</h2>
        </div>

        <div className="mb-6">
          <div className="flex">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter a message"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-l"
            />
            <button
              onClick={sendMessage}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-r"
            >
              Send
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">Messages:</h2>
          <div className="bg-gray-100 p-4 rounded h-64 overflow-y-auto">
            {messages.length === 0 ? (
              <p className="text-gray-500">No messages yet...</p>
            ) : (
              <ul className="space-y-2">
                {messages.map((msg, index) => (
                  <li key={index} className="border-b border-gray-200 pb-1">
                    {msg}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-2">Connection Details</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Frontend running on: <code className="bg-gray-200 px-1 rounded">http://localhost:3001</code></li>
            <li>WebSocket endpoint: <code className="bg-gray-200 px-1 rounded">http://localhost:3000</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}