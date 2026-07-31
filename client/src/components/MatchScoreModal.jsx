import { useState } from 'react';
import API from '../api/axios';

export default function MatchScoreModal({ application, onClose, onScored }) {
  const [resumeText, setResumeText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.post('/ai/match-score', {
        applicationId: application._id,
        resumeText,
        jobDescription: application.jobDescription,
      });
      setResult(res.data);
      onScored();
    } catch (err) {
      setError('Failed to analyze. Try again.');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-[480px] max-h-[80vh] overflow-y-auto">
        <h2 className="text-lg font-bold mb-2">AI Match Score \u2014 {application.company}</h2>
        <p className="text-xs text-gray-500 mb-4">Paste your resume text below to compare against this job's description.</p>
        <textarea
          placeholder="Paste your resume text here..."
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-3 h-40 text-sm"
        />
        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
        {result && (
          <div className="bg-blue-50 rounded p-4 mb-4">
            <p className="text-2xl font-bold text-blue-700">{result.score}% match</p>
            <p className="text-sm font-medium mt-2 mb-1">Gaps to address:</p>
            <ul className="text-sm text-gray-700 list-disc pl-5">
              {result.gaps.map((g, i) => <li key={i}>{g}</li>)}
            </ul>
          </div>
        )}
        <div className="flex gap-2">
          <button onClick={handleAnalyze} disabled={loading || !resumeText} className="flex-1 bg-blue-600 text-white py-2 rounded disabled:opacity-50">
            {loading ? 'Analyzing...' : 'Analyze Match'}
          </button>
          <button onClick={onClose} className="flex-1 bg-gray-200 py-2 rounded">Close</button>
        </div>
      </div>
    </div>
  );
}