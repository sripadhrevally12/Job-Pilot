import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import MatchScoreModal from '../components/MatchScoreModal';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const STATUS_STYLES = {
  Applied: { border: 'border-slate-400', chip: 'bg-slate-100 text-slate-700' },
  Interview: { border: 'border-amber-400', chip: 'bg-amber-100 text-amber-700' },
  Offer: { border: 'border-emerald-500', chip: 'bg-emerald-100 text-emerald-700' },
  Rejected: { border: 'border-rose-400', chip: 'bg-rose-100 text-rose-700' },
};

export default function Dashboard() {
  const [apps, setApps] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [scoringApp, setScoringApp] = useState(null);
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

  const handleStatusChange = async (id, status) => {
    await API.put(`/applications/${id}`, { status });
    fetchApps();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header banner */}
      <div className="bg-indigo-600 px-6 py-4 shadow-sm">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white tracking-tight">JobPilot</h1>
          <div className="flex items-center gap-5">
            <span className="text-sm text-indigo-100">Hi, {user?.name}</span>
            <Link to="/analytics" className="text-sm text-white/90 hover:text-white font-medium">
              Analytics →
            </Link>
            <button
              onClick={() => setShowModal(true)}
              className="bg-amber-400 text-indigo-900 font-semibold px-4 py-2 rounded-md hover:bg-amber-300 transition-colors text-sm"
            >
              + Add Application
            </button>
            <button onClick={logout} className="text-sm text-indigo-200 hover:text-white">
              Log out
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-4 gap-4">
          {STATUSES.map((status) => (
            <div
              key={status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, status)}
              className="bg-white rounded-lg p-3 min-h-[420px] border border-slate-200"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${STATUS_STYLES[status].chip}`}>
                  {status}
                </span>
                <span className="text-xs text-slate-400">
                  {apps.filter((a) => a.status === status).length}
                </span>
              </div>

              {apps
                .filter((a) => a.status === status)
                .map((app) => (
                  <div
                    key={app._id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('id', app._id)}
                    className={`bg-slate-50 border-l-4 ${STATUS_STYLES[status].border} rounded-md p-3 mb-2 cursor-grab shadow-sm hover:shadow-md transition-shadow`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-sm text-slate-800">{app.company}</p>
                        <p className="text-xs text-slate-500">{app.role}</p>
                      </div>
                      <button
                        onClick={() => handleDelete(app._id)}
                        className="text-slate-400 hover:text-rose-500 text-xs"
                      >
                        ✕
                      </button>
                    </div>

                    {app.matchScore && (
                      <p className="text-xs mt-2 text-indigo-600 font-semibold">
                        ⚡ Match: {app.matchScore}%
                      </p>
                    )}

                    <button
                      onClick={() => setScoringApp(app)}
                      className="text-xs mt-2 text-indigo-500 hover:text-indigo-700 hover:underline block"
                    >
                      {app.matchScore ? 'Re-check match' : 'Check AI match score'}
                    </button>

                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className="text-xs mt-2 border border-slate-300 rounded px-1.5 py-1 w-full bg-white text-slate-700"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg w-96 border border-slate-200">
            <h2 className="text-lg font-bold mb-4 text-slate-800">Add Application</h2>
            <input
              placeholder="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
              required
            />
            <input
              placeholder="Role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
              required
            />
            <textarea
              placeholder="Job description (optional, for AI match score)"
              value={form.jobDescription}
              onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2 mb-3 h-24"
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 bg-slate-100 text-slate-700 py-2 rounded hover:bg-slate-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {scoringApp && (
        <MatchScoreModal
          application={scoringApp}
          onClose={() => setScoringApp(null)}
          onScored={fetchApps}
        />
      )}
    </div>
  );
}
