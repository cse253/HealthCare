import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const MFA = () => {
  const [token, setToken] = useState('');
  const [qrCode, setQrCode] = useState(null);
  const [secret, setSecret] = useState('');
  const [error, setError] = useState(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);
  
  const { tempToken, isMfaEnabled } = location.state || {};

  useEffect(() => {
    if (!tempToken) navigate('/login');
    if (!isMfaEnabled) {
      api.post('/auth/mfa/setup', { tempToken })
        .then(res => {
          setQrCode(res.data.qrCode);
          setSecret(res.data.secret);
        })
        .catch(err => setError('Failed to generate MFA setup'));
    }
  }, [tempToken, isMfaEnabled, navigate]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const { data } = await api.post('/auth/mfa/verify', { tempToken, token });
      setUser({ name: data.name, role: data.role });
      navigate(data.role === 'Admin' || data.role === 'Super Admin' ? '/admin' : '/dashboard');
    } catch(err) {
      setError(err.response?.data?.error || 'Invalid code');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border-t-8 border-brand">
        <h2 className="text-2xl font-bold text-slate-800 text-center mb-6">Multi-Factor Authentication</h2>
        
        {!isMfaEnabled && qrCode && (
          <div className="mb-6 text-center">
            <p className="text-sm text-slate-600 mb-4">Scan this QR code with your Authenticator App (Google Authenticator, Authy, etc.)</p>
            <img src={qrCode} alt="QR Code" className="mx-auto border p-2 rounded-lg shadow-sm w-48 h-48" />
            <p className="mt-4 text-xs font-mono bg-slate-100 p-2 rounded text-slate-700">{secret}</p>
          </div>
        )}

        {error && <div className="text-red-500 text-center text-sm mb-4 font-medium">{error}</div>}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">6-Digit Code</label>
            <input 
              type="text" 
              maxLength="6"
              required
              placeholder="e.g. 123456"
              className="w-full border border-slate-300 rounded-lg px-4 py-3 text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
              value={token} onChange={(e) => setToken(e.target.value)}
            />
          </div>
          <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-4 rounded-lg transition-colors">
            Verify & Authenticate
          </button>
        </form>
      </div>
    </div>
  );
};
export default MFA;
