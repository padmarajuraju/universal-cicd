import React, { useState } from 'react';
import Project from './Project';
import Templates from './Templates';

export default function Dashboard({ user, onLogout }){
  const [tab, setTab] = useState('projects');
  return (
    <div className="container">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">UCPG</h1>
        <div className="flex items-center gap-4">
          <div>{user.name || user.email}</div>
          <button className="btn-outline" onClick={onLogout}>Logout</button>
        </div>
      </div>

      <div className="mb-4 flex gap-2">
        <button className={`px-3 py-2 rounded ${tab==='projects' ? 'bg-indigo-50':'bg-white'}`} onClick={()=>setTab('projects')}>Projects</button>
        <button className={`px-3 py-2 rounded ${tab==='templates' ? 'bg-indigo-50':'bg-white'}`} onClick={()=>setTab('templates')}>Templates</button>
      </div>

      {tab==='projects' ? <Project/> : <Templates/>}
    </div>
  );
}
