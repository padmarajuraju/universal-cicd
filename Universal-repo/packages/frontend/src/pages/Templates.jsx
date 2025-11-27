import React, { useEffect, useState } from 'react';
import api from '../lib/api';

export default function Templates(){
  const [templates, setTemplates] = useState([]);
  useEffect(()=> api.get('/templates').then(r=> setTemplates(r.data)), []);
  return (
    <div className="card">
      <h3 className="font-semibold mb-2">Templates</h3>
      <ul className="space-y-2">
        {templates.map(t=>(
          <li key={t.key} className="p-2 border rounded">
            <div className="flex justify-between">
              <div>
                <div className="font-medium">{t.name}</div>
                <div className="text-sm text-gray-600">{t.platform} — {t.description}</div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
