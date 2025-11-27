import React, { useEffect, useState } from 'react';
import api from '../lib/api';

export default function Project(){
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState('');
  const [projectId, setProjectId] = useState(null);
  const [buildCmd, setBuildCmd] = useState('npm ci');
  const [testCmd, setTestCmd] = useState('npm test');
  const [artifacts, setArtifacts] = useState([]);

  useEffect(()=> {
    api.get('/projects').then(r => setProjects(r.data)).catch(()=>[]);
    api.get('/templates').then(r => setTemplates(r.data)).catch(()=>[]);
  }, []);

  async function createProject(){
    const r = await api.post('/projects', { name, metadata: {} });
    setProjects(prev => [...prev, r.data]);
    setName('');
  }

  async function generate(){
    if (!projectId || !selected) return alert('select project and template');
    const resp = await api.post('/generate', {
      projectId, projectName: projects.find(p=>p.id===projectId)?.name,
      buildCmd, testCmd, imageName: 'ucpg-frontend:latest', registry: '', templateKey: selected
    });
    setArtifacts(resp.data.artifacts);
  }

  return (
    <div>
      <div className="card mb-4">
        <h3 className="font-semibold mb-2">Create Project</h3>
        <div className="flex gap-2">
          <input className="border p-2 rounded flex-1" value={name} onChange={e=>setName(e.target.value)} placeholder="Project name"/>
          <button className="btn-primary" onClick={createProject}>Create</button>
        </div>
      </div>

      <div className="card mb-4">
        <h3 className="font-semibold mb-2">Generate Pipeline</h3>
        <div className="grid grid-cols-2 gap-3">
          <select className="border p-2" value={projectId||''} onChange={e=>setProjectId(Number(e.target.value))}>
            <option value="">Select project</option>
            {projects.map(p=> <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className="border p-2" value={selected} onChange={e=>setSelected(e.target.value)}>
            <option value="">Select template</option>
            {templates.map(t=> <option key={t.key} value={t.key}>{t.name} ({t.platform})</option>)}
          </select>

          <input className="border p-2" value={buildCmd} onChange={e=>setBuildCmd(e.target.value)} />
          <input className="border p-2" value={testCmd} onChange={e=>setTestCmd(e.target.value)} />
        </div>
        <div className="mt-3">
          <button className="btn-primary" onClick={generate}>Generate</button>
        </div>
      </div>

      <div>
        {artifacts.map((a,i)=>(
          <div className="card mb-3" key={i}>
            <div className="flex justify-between items-center">
              <strong>{a.filename}</strong>
              <a className="btn-outline" href={`data:text/plain;charset=utf-8,${encodeURIComponent(a.content)}`} download={a.filename}>Download</a>
            </div>
            <pre className="mt-2 p-2 bg-slate-50 rounded">{a.content}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}
