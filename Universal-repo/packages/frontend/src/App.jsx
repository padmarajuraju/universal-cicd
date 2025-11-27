import React, { useEffect, useState } from 'react';
import api from './lib/api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

export default function App(){
  const [user, setUser] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('ucpg_token');
    if (token) {
      api.get('/auth/me').then(r => setUser(r.data.user)).catch(()=> localStorage.removeItem('ucpg_token'));
    }
  }, []);
  if (!user) return <Login onLogin={u => setUser(u)} />;
  return <Dashboard user={user} onLogout={() => { localStorage.removeItem('ucpg_token'); setUser(null); }} />;
}
