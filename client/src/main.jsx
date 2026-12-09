import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Automatically route API calls to backend port 5001 if loaded via Live Server (5500) or other static server
if (typeof window !== 'undefined') {
  const originalFetch = window.fetch;
  window.fetch = (url, options) => {
    if (typeof url === 'string' && url.startsWith('/api/')) {
      if (window.location.port !== '5001' && window.location.port !== '5173') {
        url = `http://localhost:5001${url}`;
      }
    }
    return originalFetch(url, options);
  };
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
