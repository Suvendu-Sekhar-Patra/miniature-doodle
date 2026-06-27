import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:3001/api/super-admin';

function App() {
  const [token, setToken] = useState(localStorage.getItem('sa_token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [orgs, setOrgs] = useState([]);
  const [newOrgName, setNewOrgName] = useState('');

  useEffect(() => {
    if (token) {
      fetchOrgs();
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      
      setToken(data.token);
      localStorage.setItem('sa_token', data.token);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('sa_token');
    setOrgs([]);
  };

  const fetchOrgs = async () => {
    try {
      const res = await fetch(`${API_URL}/organizations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setOrgs(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/organizations`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: newOrgName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create organization');
      
      setNewOrgName('');
      fetchOrgs();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!token) {
    return (
      <div className="flex flex-col items-center justify-center w-full min-h-screen">
        <div className="p-8 bg-slate-800 rounded-2xl shadow-xl w-96 border border-slate-700 glassmorphism">
          <h2 className="text-3xl font-bold mb-6 text-center text-blue-400">Super Admin</h2>
          {error && <div className="mb-4 p-3 bg-red-900/50 border border-red-500 rounded text-red-200 text-sm">{error}</div>}
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input 
              type="email" 
              placeholder="Email" 
              className="p-3 rounded bg-slate-900 border border-slate-600 focus:border-blue-500 outline-none text-white transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input 
              type="password" 
              placeholder="Password" 
              className="p-3 rounded bg-slate-900 border border-slate-600 focus:border-blue-500 outline-none text-white transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="mt-2 p-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded transition-colors shadow-lg shadow-blue-500/30">
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-10 border-b border-slate-700 pb-4">
          <h1 className="text-3xl font-bold text-blue-400">Super Admin Dashboard</h1>
          <button onClick={handleLogout} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm transition-colors">
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
              <h3 className="text-xl font-semibold mb-4 text-white">Create Organization</h3>
              {error && <div className="mb-4 text-red-400 text-sm">{error}</div>}
              <form onSubmit={handleCreateOrg} className="flex flex-col gap-3">
                <input 
                  type="text" 
                  placeholder="Organization Name" 
                  className="p-3 rounded bg-slate-900 border border-slate-600 focus:border-blue-500 outline-none text-white transition-all"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  required
                />
                <button type="submit" className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded transition-colors shadow-lg shadow-emerald-500/30">
                  Create
                </button>
              </form>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden">
              <div className="p-6 border-b border-slate-700">
                <h3 className="text-xl font-semibold text-white">Organizations ({orgs.length})</h3>
              </div>
              <div className="p-0">
                {orgs.length === 0 ? (
                  <div className="p-6 text-slate-400 text-center">No organizations found.</div>
                ) : (
                  <ul className="divide-y divide-slate-700">
                    {orgs.map(org => (
                      <li key={org.id} className="p-6 hover:bg-slate-750 transition-colors flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-lg text-slate-200">{org.name}</p>
                          <p className="text-sm text-slate-500 mt-1">ID: {org.id}</p>
                        </div>
                        <div className="text-xs text-slate-400 bg-slate-900 px-3 py-1 rounded-full border border-slate-600">
                          {new Date(org.created_at).toLocaleDateString()}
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
