import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const STATUS_COLORS = {
  Applied: 'border-gray-400',
  Interview: 'border-yellow-400',
  Offer: 'border-green-500',
  Rejected: 'border-red-400',
};

export default function Dashboard() {
  const [apps, setApps] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ company: '', role: '', jobDescription: '', notes: '' });
  const { user, logout } = useAuth();

  useEffect(() => { fetchApps(); }, []);

  const fetchApps = async () => {
    const res = await API.get('/applications');
    setApps(res.data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await API.post('/applications', form);
    setForm({ company: '', role: '', jobDescription: '', notes: '' });
    setShowModal(false);
    fetchApps();
  };

  const handleDelete = async (id) => {
    await API.delete(`/applications/${id}`);
    fetchApps();
  };

  const handleDrop = async (e, status) => {
    const id = e.dataTransfer.getData('id');
    await API.put(`/applications/${id}`, { status });
    fetchApps();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">JobPilot</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Hi, {user?.name}</span>
          <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            + Add Application
          </button>
          <button onClick={logout} className="text-sm text-gray-500 hover:text-gray-800">Log out</button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {STATUSES.map((status) => (
          <div
            key={status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, status)}
            className="bg-white rounded-lg p-3 min-h-[400px]"
          >
            <h2 className="font-semibold mb-3 text-gray-700">{status} ({apps.filter(a => a.status === status).length})</h2>
            {apps.filter(a => a.status === status).map((app) => (
              <div
                key={app._id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData('id', app._id)}
                className={`bg-gray-50 border-l-4 ${STATUS_COLORS[status]} rounded p-3 mb-2 cursor-grab shadow-sm`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-sm">{app.company}</p>
                    <p className="text-xs text-gray-500">{app.role}</p>
                  </div>
                  <button onClick={() => handleDelete(app._id)} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
                </div>
                {app.matchScore && (
                  <p className="text-xs mt-2 text-blue-600 font-medium">Match: {app.matchScore}%</p>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg w-96">
            <h2 className="text-lg font-bold mb-4">Add Application</h2>
            <input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full border rounded px-3 py-2 mb-3" required />
            <input placeholder="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full border rounded px-3 py-2 mb-3" required />
            <textarea placeholder="Job description (optional, for AI match score)" value={form.jobDescription} onChange={(e) => setForm({ ...form, jobDescription: e.target.value })} className="w-full border rounded px-3 py-2 mb-3 h-24" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded">Add</button>
              <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-200 py-2 rounded">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}