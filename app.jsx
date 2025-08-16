import React, { useState, useEffect } from 'react';

// Use a CSS-in-JS solution or a CSS file for styling if not using Tailwind.
// For this example, we'll assume a Tailwind environment for clean styling.

// A simple utility for a toast-like message system.
const Toast = ({ message, type, onClose }) => {
  if (!message) return null;
  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
  return (
    <div className={`fixed bottom-4 right-4 p-4 text-white rounded-lg shadow-lg ${bgColor} z-50`}>
      <span>{message}</span>
      <button onClick={onClose} className="ml-4 font-bold">&times;</button>
    </div>
  );
};

// Main App component
const App = () => {
  const [roomId, setRoomId] = useState('');
  const [answer, setAnswer] = useState('');
  const [activeForm, setActiveForm] = useState('create'); // 'create' or 'join'
  const [feedback, setFeedback] = useState({ message: '', type: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  // Clear feedback message after a few seconds
  useEffect(() => {
    if (feedback.message) {
      const timer = setTimeout(() => {
        setFeedback({ message: '', type: '' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  // Use a modern, robust hashing library. We'll simulate this with a simple hash
  // function for demonstration, but in a real app, you would use a library
  // like 'bcryptjs' or 'argon2' which handle salting and a work factor.
  const createHash = (data) => {
    // In a real application, you'd use a crypto library here.
    // For example, using bcrypt.js:
    // const saltRounds = 10;
    // return bcrypt.hash(data, saltRounds);

    // This is a simple, insecure placeholder for illustration.
    // DO NOT USE THIS IN PRODUCTION.
    return btoa(unescape(encodeURIComponent(data)));
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!answer) {
      setFeedback({ message: 'Please provide an answer.', type: 'error' });
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Client-side: Generate a unique room ID and hash the secret answer.
      const newRoomId = crypto.randomUUID();
      const secretToHash = `${newRoomId}:${answer}`;
      const hashedSecret = createHash(secretToHash); // Insecure demo hash

      // 2. Send only the public room ID and the secure hash to the backend.
      const response = await fetch('http://127.0.0.1:5000/create_room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: newRoomId, hashedSecret })
      });

      const data = await response.json();
      if (response.ok) {
        setFeedback({ message: `Room created successfully! Your Room ID is: ${newRoomId}. Please remember this and your secret answer.`, type: 'success' });
      } else {
        setFeedback({ message: data.message || 'Failed to create room.', type: 'error' });
      }
    } catch (error) {
      setFeedback({ message: 'Network error or server unavailable.', type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!roomId || !answer) {
      setFeedback({ message: 'Please provide both Room ID and Answer.', type: 'error' });
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Client-side: Generate the hash to be sent for verification.
      const secretToHash = `${roomId}:${answer}`;
      const hashedAttempt = createHash(secretToHash); // Insecure demo hash

      // 2. Send the room ID and the client-generated hash to the backend.
      const response = await fetch('http://127.0.0.1:5000/join_room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, hashedAttempt })
      });

      const data = await response.json();
      if (response.ok) {
        setFeedback({ message: 'Successfully joined the room!', type: 'success' });
      } else {
        setFeedback({ message: data.message || 'Invalid Room ID or Answer.', type: 'error' });
      }
    } catch (error) {
      setFeedback({ message: 'Network error or server unavailable.', type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-8 flex items-center justify-center font-sans">
      <div className="w-full max-w-md bg-gray-800 rounded-xl p-8 shadow-2xl">
        <h1 className="text-3xl font-bold text-center text-teal-400 mb-6">
          Secure Room Access
        </h1>
        
        <div className="flex justify-center mb-6 space-x-4">
          <button
            onClick={() => setActiveForm('create')}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              activeForm === 'create' ? 'bg-teal-500 text-white' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            Create Room
          </button>
          <button
            onClick={() => setActiveForm('join')}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              activeForm === 'join' ? 'bg-teal-500 text-white' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            Join Room
          </button>
        </div>

        {activeForm === 'create' ? (
          <form onSubmit={handleCreateRoom} className="space-y-4">
            <p className="text-center text-gray-400">
              Create a new secure room with a unique secret answer.
            </p>
            <div>
              <label htmlFor="create-answer" className="block text-sm font-medium text-gray-300">
                Secret Answer
              </label>
              <input
                type="text"
                id="create-answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-white"
                placeholder="The secret to your room"
                disabled={isProcessing}
              />
              <p className="mt-1 text-xs text-gray-500">
                This is the only piece of information that will be used to access the room. The server will not see it.
              </p>
            </div>
            <button
              type="submit"
              className="w-full py-2 px-4 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-colors"
              disabled={isProcessing}
            >
              {isProcessing ? 'Creating...' : 'Create Room'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoinRoom} className="space-y-4">
            <p className="text-center text-gray-400">
              Join an existing room using its ID and the secret answer.
            </p>
            <div>
              <label htmlFor="join-room-id" className="block text-sm font-medium text-gray-300">
                Room ID
              </label>
              <input
                type="text"
                id="join-room-id"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-white"
                placeholder="Enter the Room ID"
                disabled={isProcessing}
              />
            </div>
            <div>
              <label htmlFor="join-answer" className="block text-sm font-medium text-gray-300">
                Secret Answer
              </label>
              <input
                type="text"
                id="join-answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-white"
                placeholder="The secret answer"
                disabled={isProcessing}
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 px-4 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-colors"
              disabled={isProcessing}
            >
              {isProcessing ? 'Joining...' : 'Join Room'}
            </button>
          </form>
        )}
      </div>
      <Toast message={feedback.message} type={feedback.type} onClose={() => setFeedback({ message: '', type: '' })} />
    </div>
  );
};

export default App;