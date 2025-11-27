import React, { useState } from 'react';
import api from '../lib/api';

export default function Login({ onLogin }){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function doLocal(){
    const r = await api.post('/auth/login', { email, password });
    localStorage.setItem('ucpg_token', r.data.token);
    onLogin(r.data.user);
  }

  function githubLogin(){
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID || '__PUT_CLIENT_ID__';
    const redirect = encodeURIComponent(window.location.origin + '/api/auth/github/callback');
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=user:email`;
  }

  return (
    <div className="container">
      <div className="card max-w-md mx-auto">
        <h2 className="text-2xl font-semibold mb-4">Sign in to UCPG</h2>
        <input className="border p-2 rounded mb-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="border p-2 rounded mb-2" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <div className="flex gap-2">
          <button className="btn-primary" onClick={doLocal}>Login</button>
          <button className="btn-outline" onClick={githubLogin}>Sign in with GitHub</button>
        </div>
      </div>
    </div>
  );
}
