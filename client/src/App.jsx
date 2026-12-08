import { Toaster } from 'react-hot-toast';
import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Auth from './components/Auth';
import Navbar from './components/Navbar';
import Feed from './pages/feed';
import PostFood from './pages/PostFood';
import MyActivity from './pages/MyActivity';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);

  const handleLogin = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  if (!token) {
    return (
      <>
        <Toaster position="top-right" />
        <Auth onLogin={handleLogin} />
      </>
    );
  }

  return (
    <BrowserRouter>
      {/* RENDER THE TOASTER HERE */}
      <Toaster position="top-right" reverseOrder={false} />
      
      <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
        <Navbar user={user} handleLogout={handleLogout} />
        
        <main className="px-4 pb-12">
          <Routes>
            <Route path="/" element={<Feed token={token} />} />
            <Route path="/post" element={<PostFood token={token} />} />
            <Route path="/my-activity" element={<MyActivity token={token} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;