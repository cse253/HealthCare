import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const AdminDashboard = () => {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [threats, setThreats] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user || (user.role !== 'Admin' && user.role !== 'Super Admin')) {
      navigate('/dashboard');
    }
    fetchLogs();
    fetchThreats();
  }, [user, navigate]);

  const fetchLogs = async () => {
    try {
      const { data } = await api.get('/admin/logs');
      setLogs(data);
    } catch {
      setError('Failed to fetch logs');
    }
  };

  const fetchThreats = async () => {
    try {
      const { data } = await api.get('/admin/threats');
      setThreats(data.suspiciousUsers || []);
    } catch {
      console.warn('Could not load threats');
    }
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300">
      <nav className="bg-black/50 border-b border-white/10 p-4 flex justify-between items-center backdrop-blur-md">
        <h1 className="text-2xl font-bold text-red-500 tracking-widest flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
          SEC-OPS DASHBOARD
        </h1>
        <div className="flex items-center gap-6">
          <span className="font-mono text-sm bg-white/10 px-2 py-1 rounded">{user?.role}</span>
          <button onClick={logout} className="text-sm font-semibold hover:text-white transition-colors">Logout</button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 mt-6 grid lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-black/40 border border-red-900/50 rounded-xl p-6 shadow-2xl">
             <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
               Active Threat Alerts
             </h2>
             {threats.length === 0 ? (
               <p className="text-green-500 font-mono text-sm">System Normal. No suspicious behavior detected.</p>
             ) : (
               threats.map((t, idx) => (
                 <div key={idx} className="bg-red-500/20 border border-red-500 p-3 rounded mt-3">
                   <p className="text-red-300 font-bold text-sm">WARNING: High Velocity Access</p>
                   <p className="text-xs text-white mt-1 font-mono">User ID: {t.userId}</p>
                   <p className="text-xs text-red-200">Accessed {t.accessCount} unique patient records in 1 hr</p>
                 </div>
               ))
             )}
          </div>

          <div className="bg-black/40 border border-slate-800 rounded-xl p-6 shadow-2xl">
             <h2 className="text-xl font-bold text-white mb-4">Break-Glass Protocol</h2>
             <p className="text-xs text-slate-400 mb-4">Super Admin emergency override. Action will be heavily audited.</p>
             <button onClick={() => alert('Emergency access modal would open here')} className="w-full bg-red-900 hover:bg-red-800 text-white font-bold py-2 rounded uppercase tracking-wider text-sm transition-colors">
               Initiate Override
             </button>
          </div>
        </div>

        <div className="lg:col-span-2 bg-black/40 border border-slate-800 rounded-xl p-6 shadow-2xl overflow-hidden flex flex-col h-[700px]">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center justify-between">
            Immutable Audit Trail
            <span className="text-xs font-normal text-slate-500 bg-slate-800 px-2 py-1 rounded">Blockchain Hash-Chained</span>
          </h2>
          <div className="overflow-y-auto flex-1 pr-2 space-y-2">
            {logs.map((log, i) => (
              <div key={log._id} className="bg-slate-900/50 p-3 rounded border border-slate-800 hover:border-slate-600 transition-colors">
                 <div className="flex justify-between items-start mb-1">
                   <span className="text-xs font-bold px-2 py-0.5 rounded">
                     {log.action}
                   </span>
                   <span className="text-xs text-slate-500 font-mono">{new Date(log.createdAt).toLocaleString()}</span>
                 </div>
                 <div className="text-sm mt-2 font-mono break-all text-slate-400">
                   <span className="text-white">Actor:</span> {log.userId?.email || 'System/Unknown'} ({log.userId?.role || 'N/A'}) <br/>
                   <span className="text-white">Resource:</span> {log.resource} <span className="text-white">Target:</span> {log.targetId || 'N/A'} <br/>
                   <span className="text-slate-600">IP: {log.ipAddress}</span> <br/>
                   <span className="text-xs text-slate-700 mt-2 block">Hash: {log.currentHash}</span>
                 </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminDashboard;
