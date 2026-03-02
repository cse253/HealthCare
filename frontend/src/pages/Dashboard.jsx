import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const Dashboard = () => {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [error, setError] = useState(null);
  
  // Doctor specific state
  const [patientId, setPatientId] = useState('');
  
  // Create Record state
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newPrescription, setNewPrescription] = useState('');

  useEffect(() => {
    if (!user) navigate('/login');
    if (user?.role === 'Patient') {
      fetchMyRecords();
    }
  }, [user, navigate]);

  const fetchMyRecords = async () => {
    try {
      const { data } = await api.get('/records/my-records');
      setRecords(data);
    } catch (err) {
      setError('Failed to load records. Ensure you are authorized.');
    }
  };

  const fetchPatientRecords = async (e) => {
    e?.preventDefault();
    try {
      const { data } = await api.get(`/records/patient/${patientId}`);
      setRecords(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'ABAC Blocked: Not assigned to this patient.');
      setRecords([]);
    }
  };

  const createRecord = async (e) => {
    e.preventDefault();
    try {
       await api.post('/records/patient', {
         patientId,
         diagnosis: newDiagnosis,
         prescriptions: newPrescription,
         vitals: 'Temp: 98.6F, BP: 120/80'
       });
       alert('Encrypted Record Saved!');
       fetchPatientRecords();
    } catch(err) {
       setError('Failed to create record');
    }
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 relative">
      <nav className="bg-brand-dark text-white p-4 shadow-md flex justify-between items-center">
        <h1 className="text-xl font-bold tracking-wider">MediShield Access</h1>
        <div className="flex items-center gap-4">
          <span className="bg-brand/30 px-3 py-1 rounded-full text-sm">{user.role}: {user.name}</span>
          <button onClick={logout} className="hover:text-red-300 transition-colors text-sm font-semibold">Logout</button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6 mt-8">
        {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6">{error}</div>}

        {user.role === 'Patient' && (
          <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 mb-8 mt-4 hover:shadow-xl transition-shadow">
            <h2 className="text-2xl font-bold text-slate-800 mb-4 border-b pb-2">My Decrypted Records</h2>
            {records.length === 0 ? <p className="text-slate-500 italic">No medical records found.</p> : (
              <div className="grid gap-4 md:grid-cols-2">
                 {records.map((r, i) => (
                    <div key={i} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                      <p className="text-xs text-brand uppercase font-bold mb-1">{new Date(r.createdAt).toLocaleDateString()}</p>
                      <h3 className="font-semibold text-lg text-slate-800">{r.diagnosis}</h3>
                      <p className="text-slate-600 mt-2 text-sm"><span className="font-medium">Prescription:</span> {r.prescriptions}</p>
                      <p className="text-slate-600 text-sm"><span className="font-medium">Vitals:</span> {r.vitals}</p>
                    </div>
                 ))}
              </div>
            )}
            
            <div className="mt-8 pt-4 border-t">
              <button className="bg-brand text-white px-4 py-2 rounded shadow hover:bg-brand-dark transition-colors">Book Appointment</button>
            </div>
          </div>
        )}

        {user.role === 'Doctor' && (
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow border border-slate-100">
               <h2 className="text-xl font-bold mb-4">Patient Lookup (ABAC Enforced)</h2>
               <form onSubmit={fetchPatientRecords} className="flex gap-2 mb-6">
                 <input 
                   type="text" placeholder="Enter Patient ID" required
                   className="flex-1 border rounded px-3 py-2 focus:ring-2 focus:ring-brand outline-none"
                   value={patientId} onChange={e => setPatientId(e.target.value)}
                 />
                 <button type="submit" className="bg-slate-800 text-white px-4 py-2 rounded hover:bg-slate-700">Fetch</button>
               </form>

               {records.length > 0 && (
                 <div className="space-y-4">
                   <h3 className="font-bold text-green-700">Access Granted - Decrypted View</h3>
                   {records.map((r, i) => (
                     <div key={i} className="bg-slate-50 p-3 rounded text-sm border">
                       <p><strong>Diag:</strong> {r.diagnosis}</p>
                       <p><strong>Rx:</strong> {r.prescriptions}</p>
                     </div>
                   ))}
                 </div>
               )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow border border-slate-100">
               <h2 className="text-xl font-bold mb-4">Add Encrypted Record</h2>
               <form onSubmit={createRecord} className="space-y-4">
                 <input type="text" placeholder="Patient ID" required className="w-full border rounded px-3 py-2" value={patientId} onChange={e => setPatientId(e.target.value)} />
                 <input type="text" placeholder="Diagnosis" required className="w-full border rounded px-3 py-2" value={newDiagnosis} onChange={e => setNewDiagnosis(e.target.value)} />
                 <input type="text" placeholder="Prescription" required className="w-full border rounded px-3 py-2" value={newPrescription} onChange={e => setNewPrescription(e.target.value)} />
                 <button type="submit" className="w-full bg-brand text-white py-2 rounded hover:bg-brand-dark">Encrypt & Save</button>
               </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default Dashboard;
