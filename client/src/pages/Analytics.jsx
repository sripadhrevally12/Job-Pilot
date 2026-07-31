import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = { Applied: '#94a3b8', Interview: '#eab308', Offer: '#22c55e', Rejected: '#ef4444' };

export default function Analytics() {
  const [apps, setApps] = useState([]);

  useEffect(() => {
    API.get('/applications').then((res) => setApps(res.data));
  }, []);

  const total = apps.length;
  const interviews = apps.filter(a => a.status === 'Interview' || a.status === 'Offer').length;
  const responseRate = total ? Math.round((interviews / total) * 100) : 0;
  const avgScore = apps.filter(a => a.matchScore).length
    ? Math.round(apps.filter(a => a.matchScore).reduce((s, a) => s + a.matchScore, 0) / apps.filter(a => a.matchScore).length)
    : 0;

  const statusData = ['Applied', 'Interview', 'Offer', 'Rejected'].map((status) => ({
    name: status,
    value: apps.filter(a => a.status === status).length,
  }));

  const trendMap = {};
  apps.forEach((a) => {
    const week = new Date(a.appliedDate).toISOString().slice(0, 10);
    trendMap[week] = (trendMap[week] || 0) + 1;
  });
  const trendData = Object.entries(trendMap)
    .sort(([a], [b]) => new Date(a) - new Date(b))
    .map(([date, count]) => ({ date, count }));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <Link to="/dashboard" className="text-blue-600 text-sm">← Back to Pipeline</Link>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          ['Total Applications', total],
          ['Response Rate', `${responseRate}%`],
          ['Interviews', interviews],
          ['Avg Match Score', avgScore ? `${avgScore}%` : 'N/A'],
        ].map(([label, value]) => (
          <div key={label} className="bg-white rounded-lg p-4 shadow-sm">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h2 className="font-semibold mb-3 text-sm">Applications Over Time</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h2 className="font-semibold mb-3 text-sm">Status Breakdown</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {statusData.map((entry) => <Cell key={entry.name} fill={COLORS[entry.name]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}