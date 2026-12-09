import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import Console from './components/Console';
import LoginModal from './components/LoginModal';

/**
 * App — top-level auth gate.
 * Logged out  → LandingPage (information only: what Aarthik is, capabilities).
 * Logged in   → Console (every feature in its own dedicated section).
 */
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('aarthik_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('aarthik_user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const isLoggedIn = Boolean(token && user);

  const handleAuthSuccess = (newUser, newToken) => {
    setUser(newUser);
    setToken(newToken);
    localStorage.setItem('aarthik_token', newToken);
    localStorage.setItem('aarthik_user', JSON.stringify(newUser));
    setIsAuthModalOpen(false);
    window.scrollTo({ top: 0 });
  };

  const handleLogout = () => {
    localStorage.removeItem('aarthik_token');
    localStorage.removeItem('aarthik_user');
    setToken('');
    setUser(null);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-black text-[#F8F7FF] relative w-full max-w-full overflow-x-hidden font-sans">
      {isLoggedIn ? (
        <Console user={user} token={token} onLogout={handleLogout} />
      ) : (
        <LandingPage onOpenLogin={() => setIsAuthModalOpen(true)} />
      )}

      {/* Authentication / Vault Login Modal */}
      <LoginModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
