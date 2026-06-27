import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:3001/api';

function App() {
  const [orgs, setOrgs] = useState([]);
  const [selectedOrgName, setSelectedOrgName] = useState('');
  const [featureKey, setFeatureKey] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPublicOrgs();
  }, []);

  const fetchPublicOrgs = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/organizations/public`);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setOrgs(data);
        if (data.length > 0) setSelectedOrgName(data[0].name);
      } else {
        console.error('Failed to fetch orgs:', data.error);
        setError(data.error || 'Failed to load organizations');
      }
    } catch (err) {
      console.error('Failed to fetch orgs:', err);
      setError('Cannot connect to backend');
    }
  };

  const checkFeatureFlag = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/user/flags/check?orgName=${encodeURIComponent(selectedOrgName)}&featureKey=${encodeURIComponent(featureKey)}`);
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to check feature flag');
      
      setResult(data.enabled);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-screen p-4 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-900 to-black">
      <div className="p-10 bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-md border border-slate-700">
        
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <h2 className="text-3xl font-bold mb-2 text-center text-white">
          Feature Checker
        </h2>
        <p className="text-slate-400 text-center mb-8">
          Check if a feature is enabled for your organization.
        </p>
        
        <form onSubmit={checkFeatureFlag} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5 ml-1">Organization</label>
            <select 
              className="w-full p-3.5 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-white transition-all appearance-none"
              value={selectedOrgName}
              onChange={(e) => setSelectedOrgName(e.target.value)}
              required
            >
              <option value="" disabled>Select your organization</option>
              {orgs.map(org => (
                <option key={org.id} value={org.name}>{org.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5 ml-1">Feature Key</label>
            <input 
              type="text" 
              placeholder="e.g. beta_features" 
              className="w-full p-3.5 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-white transition-all font-mono"
              value={featureKey}
              onChange={(e) => setFeatureKey(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
              required
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="mt-4 p-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold rounded-xl transition-all transform hover:-translate-y-0.5 shadow-lg shadow-teal-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Checking...' : 'Check Status'}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 bg-red-900/30 border border-red-500/50 rounded-xl text-red-300 text-sm text-center">
            {error}
          </div>
        )}

        {result !== null && !error && (
          <div className={`mt-8 p-6 rounded-2xl border text-center transition-all ${result ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-slate-800/50 border-slate-700'}`}>
            <div className="flex flex-col items-center justify-center gap-3">
              {result ? (
                <>
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mb-2">
                    <span className="text-2xl">✨</span>
                  </div>
                  <h3 className="text-xl font-bold text-emerald-400">Feature Enabled</h3>
                  <p className="text-emerald-300/70 text-sm">You have access to <strong>{featureKey}</strong>.</p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-slate-700/50 flex items-center justify-center mb-2">
                    <span className="text-2xl grayscale opacity-50">🔒</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-300">Feature Disabled</h3>
                  <p className="text-slate-500 text-sm">You do not have access to <strong>{featureKey}</strong>.</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
