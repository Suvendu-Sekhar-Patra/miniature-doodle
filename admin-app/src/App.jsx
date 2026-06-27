import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:3001/api/admin';

function App() {
  const [token, setToken] = useState(localStorage.getItem('admin_token') || '');
  const [view, setView] = useState('login'); // 'login' or 'signup'
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgId, setOrgId] = useState('');
  const [orgs, setOrgs] = useState([]);
  const [error, setError] = useState('');

  const [flags, setFlags] = useState([]);
  const [newFlagKey, setNewFlagKey] = useState('');
  const [newFlagEnabled, setNewFlagEnabled] = useState(false);

  useEffect(() => {
    if (!token && view === 'signup') {
      fetchPublicOrgs();
    }
  }, [view, token]);

  useEffect(() => {
    if (token) {
      fetchFlags();
    }
  }, [token]);

  const fetchPublicOrgs = async () => {
    try {
      const res = await fetch(`${API_URL}/organizations/public`);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setOrgs(data);
        if (data.length > 0) setOrgId(data[0].id.toString());
      } else {
        console.error('Failed to fetch orgs:', data.error);
        setError(data.error || 'Failed to load organizations');
      }
    } catch (err) {
      console.error(err);
      setError('Cannot connect to backend');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = view === 'login' ? '/login' : '/signup';
      const body = { email, password };
      if (view === 'signup') body.organization_id = parseInt(orgId);

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      
      if (view === 'login') {
        setToken(data.token);
        localStorage.setItem('admin_token', data.token);
      } else {
        setView('login');
        setError('Signup successful. Please login.');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('admin_token');
    setFlags([]);
  };

  const fetchFlags = async () => {
    try {
      const res = await fetch(`${API_URL}/flags`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setFlags(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateFlag = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/flags`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ feature_key: newFlagKey, enabled: newFlagEnabled })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create flag');
      
      setNewFlagKey('');
      setNewFlagEnabled(false);
      fetchFlags();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleFlag = async (id, currentStatus) => {
    try {
      const res = await fetch(`${API_URL}/flags/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ enabled: !currentStatus })
      });
      if (!res.ok) throw new Error('Failed to update flag');
      fetchFlags();
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteFlag = async (id) => {
    if (!confirm('Are you sure you want to delete this flag?')) return;
    try {
      const res = await fetch(`${API_URL}/flags/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete flag');
      fetchFlags();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!token) {
    return (
      <div className="flex flex-col items-center justify-center w-full min-h-screen p-4">
        <div className="p-8 bg-slate-800 rounded-2xl shadow-xl w-full max-w-md border border-slate-700">
          <h2 className="text-3xl font-bold mb-2 text-center text-indigo-400">
            {view === 'login' ? 'Admin Login' : 'Admin Signup'}
          </h2>
          <p className="text-slate-400 text-center mb-6">
            {view === 'login' ? 'Manage your organization\'s feature flags.' : 'Create an account to manage flags.'}
          </p>
          
          {error && <div className="mb-4 p-3 bg-red-900/50 border border-red-500 rounded text-red-200 text-sm text-center">{error}</div>}
          
          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            {view === 'signup' && (
              <select 
                className="p-3 rounded bg-slate-900 border border-slate-600 focus:border-indigo-500 outline-none text-white transition-all"
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
                required
              >
                <option value="" disabled>Select Organization</option>
                {orgs.map(org => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            )}
            <input 
              type="email" 
              placeholder="Email" 
              className="p-3 rounded bg-slate-900 border border-slate-600 focus:border-indigo-500 outline-none text-white transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input 
              type="password" 
              placeholder="Password" 
              className="p-3 rounded bg-slate-900 border border-slate-600 focus:border-indigo-500 outline-none text-white transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="mt-2 p-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded transition-colors shadow-lg shadow-indigo-500/30">
              {view === 'login' ? 'Login' : 'Sign Up'}
            </button>
          </form>
          
          <div className="mt-6 text-center text-sm text-slate-400">
            {view === 'login' ? (
              <p>Don't have an account? <button onClick={() => {setView('signup'); setError('');}} className="text-indigo-400 hover:underline">Sign up</button></p>
            ) : (
              <p>Already have an account? <button onClick={() => {setView('login'); setError('');}} className="text-indigo-400 hover:underline">Login</button></p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-10 border-b border-slate-700 pb-4">
          <h1 className="text-3xl font-bold text-indigo-400">Feature Flag Management</h1>
          <button onClick={handleLogout} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm transition-colors text-white">
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg sticky top-8">
              <h3 className="text-xl font-semibold mb-4 text-white">Create New Flag</h3>
              {error && <div className="mb-4 text-red-400 text-sm">{error}</div>}
              <form onSubmit={handleCreateFlag} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Feature Key</label>
                  <input 
                    type="text" 
                    placeholder="e.g. new_dashboard" 
                    className="w-full p-3 rounded bg-slate-900 border border-slate-600 focus:border-indigo-500 outline-none text-white transition-all font-mono text-sm"
                    value={newFlagKey}
                    onChange={(e) => setNewFlagKey(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                    required
                  />
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <input 
                    type="checkbox" 
                    id="initialState"
                    className="w-5 h-5 accent-indigo-500 rounded cursor-pointer"
                    checked={newFlagEnabled}
                    onChange={(e) => setNewFlagEnabled(e.target.checked)}
                  />
                  <label htmlFor="initialState" className="text-slate-300 cursor-pointer">Enabled initially</label>
                </div>
                <button type="submit" className="mt-4 p-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded transition-colors shadow-lg shadow-indigo-500/30">
                  Add Feature Flag
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden">
              <div className="p-6 border-b border-slate-700">
                <h3 className="text-xl font-semibold text-white">Active Flags ({flags.length})</h3>
              </div>
              <div className="p-0">
                {flags.length === 0 ? (
                  <div className="p-8 text-slate-400 text-center flex flex-col items-center">
                    <div className="w-16 h-16 mb-4 rounded-full bg-slate-700 flex items-center justify-center">
                      <span className="text-2xl">🚩</span>
                    </div>
                    <p>No feature flags created yet.</p>
                    <p className="text-sm mt-1">Create one using the form on the left.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-700">
                    {flags.map(flag => (
                      <li key={flag.id} className="p-6 hover:bg-slate-750 transition-colors flex justify-between items-center group">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-lg font-semibold text-indigo-300 bg-slate-900 px-3 py-1 rounded border border-slate-600">
                              {flag.feature_key}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-2">
                            Created: {new Date(flag.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-3">
                            <span className={`text-sm font-medium ${flag.enabled ? 'text-emerald-400' : 'text-slate-500'}`}>
                              {flag.enabled ? 'Enabled' : 'Disabled'}
                            </span>
                            <button 
                              onClick={() => toggleFlag(flag.id, flag.enabled)}
                              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${flag.enabled ? 'bg-emerald-500' : 'bg-slate-600'}`}
                            >
                              <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${flag.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                          </div>
                          <button 
                            onClick={() => deleteFlag(flag.id)}
                            className="text-slate-500 hover:text-red-400 transition-colors p-2 opacity-50 group-hover:opacity-100"
                            title="Delete flag"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
