import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import AppNavbar from "../features/ui/components/AppNavbar";

// Assuming backend runs on 5001 or uses proxy. Using standard API_URL logic if available, otherwise relative.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const Compare = () => {
  const navigate = useNavigate();
  const [pageState, setPageState] = useState("upload"); // upload, loading, results
  const [resumeA, setResumeA] = useState(null);
  const [resumeB, setResumeB] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/compare/history`, {
        withCredentials: true,
      });
      if (response.data?.comparisons) {
        setHistory(response.data.comparisons);
      }
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  };

  const handleCompare = async () => {
    if (!resumeA || !resumeB || !jobDescription.trim()) {
      setError("Please provide both resumes and a job description.");
      return;
    }

    setError("");
    setPageState("loading");
    setLoadingStep(0);

    // Simulate loading steps since we don't have SSE
    const loadingInterval = setInterval(() => {
      setLoadingStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 5000);

    try {
      const formData = new FormData();
      formData.append("resumeA", resumeA);
      formData.append("resumeB", resumeB);
      formData.append("jobDescription", jobDescription);

      const response = await axios.post(`${API_URL}/compare`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      clearInterval(loadingInterval);
      setResult(response.data.result);
      setPageState("results");
    } catch (err) {
      clearInterval(loadingInterval);
      setError(err.response?.data?.message || err.message || "Comparison failed");
      setPageState("upload");
    }
  };

  const loadingMessages = [
    "✓ Extracting text from Resume A",
    "✓ Extracting text from Resume B",
    "⟳ Running NLP analysis...",
    "⟳ Calculating scores...",
    "⟳ Generating comparison..."
  ];

  const renderUploadState = () => (
    <div className="max-w-6xl mx-auto px-4 py-8 dark:text-white">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
          Resume Comparison
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Find out which version of your resume performs better for this role
        </p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded shadow">
          <p>{error}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Resume A Dropzone */}
        <div className="border-2 border-dashed border-blue-500/50 rounded-xl p-8 text-center bg-blue-50/30 dark:bg-blue-900/10 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition cursor-pointer relative">
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setResumeA(e.target.files?.[0])}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <h3 className="text-xl font-bold text-blue-600 dark:text-blue-400 mb-1">Resume A</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Current Version</p>
          {resumeA ? (
            <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
              <span>✅</span> {resumeA.name}
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-300">Drag & drop or click to upload PDF</p>
          )}
        </div>

        {/* Resume B Dropzone */}
        <div className="border-2 border-dashed border-purple-500/50 rounded-xl p-8 text-center bg-purple-50/30 dark:bg-purple-900/10 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition cursor-pointer relative">
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setResumeB(e.target.files?.[0])}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <h3 className="text-xl font-bold text-purple-600 dark:text-purple-400 mb-1">Resume B</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Improved Version</p>
          {resumeB ? (
            <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
              <span>✅</span> {resumeB.name}
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-300">Drag & drop or click to upload PDF</p>
          )}
        </div>
      </div>

      {/* JD Input */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Target Job Description</h2>
          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Required</span>
        </div>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          className="w-full h-40 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
          placeholder="Paste the full job description here..."
        />
      </div>

      <button
        onClick={handleCompare}
        disabled={!resumeA || !resumeB || !jobDescription.trim()}
        className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition transform hover:-translate-y-1"
      >
        Compare Resumes
      </button>

      {/* History */}
      {history.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6">Recent Comparisons</h2>
          <div className="grid gap-4">
            {history.map((item, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold">Resume A vs Resume B</h3>
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${item.winner === 'A' ? 'bg-blue-100 text-blue-800' : item.winner === 'B' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                      {item.winner === 'tie' ? 'Tie' : `Winner: ${item.winner}`}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Score A: {Math.round(item.scoreA?.final_score || 0)} vs Score B: {Math.round(item.scoreB?.final_score || 0)}
                  </p>
                  <p className="text-xs text-gray-400 truncate max-w-md">
                    JD: {item.jobDescription}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setResult(item);
                    setPageState("results");
                  }}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-sm font-medium transition"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderLoadingState = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] dark:text-white">
      <div className="bg-white dark:bg-gray-800 p-10 rounded-2xl shadow-xl max-w-md w-full border border-gray-100 dark:border-gray-700 text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
        <h2 className="text-2xl font-bold mb-2">Analyzing Resumes</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">This takes about 30 seconds</p>
        
        <div className="space-y-3 text-left">
          {loadingMessages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex items-center gap-3 transition-opacity duration-500 ${idx <= loadingStep ? 'opacity-100' : 'opacity-30'}`}
            >
              <span className={msg.includes('✓') ? 'text-green-500' : 'text-blue-500'}>
                {msg.split(' ')[0]}
              </span>
              <span className="text-sm">{msg.substring(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderResultsState = () => {
    if (!result) return null;

    const { winner, diff, scoreA, scoreB, onlyInA, onlyInB, commonSkills } = result;
    const sA = Math.round(scoreA?.final_score || 0);
    const sB = Math.round(scoreB?.final_score || 0);
    const delta = diff?.final_score ? Math.round(diff.final_score) : 0;

    const bannerColors = winner === 'A' ? 'from-blue-600 to-blue-800' : winner === 'B' ? 'from-purple-600 to-purple-800' : 'from-gray-600 to-gray-800';

    return (
      <div className="max-w-6xl mx-auto px-4 py-8 pb-20 dark:text-white animate-fade-in">
        
        {/* Winner Banner */}
        <div className={`w-full rounded-2xl bg-gradient-to-r ${bannerColors} text-white p-8 text-center shadow-xl mb-12 relative overflow-hidden`}>
          <div className="absolute top-0 right-0 opacity-10 text-9xl transform translate-x-4 -translate-y-4">🏆</div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 flex items-center justify-center gap-4">
            <span className="animate-bounce">🏆</span> 
            {winner === 'tie' ? "It's a Tie!" : `Resume ${winner} Wins!`}
          </h1>
          <div className="text-2xl font-bold mb-2 bg-white/20 inline-block px-6 py-2 rounded-full backdrop-blur-sm">
            {delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : "0"} points difference
          </div>
          <p className="text-white/80">Based on 5 rigorous scoring dimensions</p>
        </div>

        {/* Main Score Comparison */}
        <div className="grid md:grid-cols-2 gap-8 relative mb-16">
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 hidden md:flex flex-col items-center">
            <div className="bg-white dark:bg-gray-800 w-12 h-12 rounded-full flex items-center justify-center font-black text-xl shadow-lg border-2 border-gray-100 dark:border-gray-700">VS</div>
            {winner !== 'tie' && (
              <svg className={`w-8 h-8 mt-2 transition-transform ${winner === 'B' ? 'rotate-90 text-purple-500' : '-rotate-90 text-blue-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            )}
          </div>

          {/* Card A */}
          <div className={`bg-white dark:bg-gray-800 rounded-3xl p-8 text-center shadow-lg border-4 ${winner === 'A' ? 'border-yellow-400 dark:border-yellow-500 shadow-yellow-400/20' : 'border-transparent'}`}>
            <h2 className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-6">Resume A</h2>
            <div className="relative w-48 h-48 mx-auto mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" className="text-gray-100 dark:text-gray-700" strokeWidth="8" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" className="text-blue-500" strokeWidth="8" strokeDasharray={`${sA * 2.82} 282`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-black">{sA}</span>
                <span className="text-sm text-gray-500 mt-1">/ 100</span>
              </div>
            </div>
          </div>

          {/* Card B */}
          <div className={`bg-white dark:bg-gray-800 rounded-3xl p-8 text-center shadow-lg border-4 ${winner === 'B' ? 'border-yellow-400 dark:border-yellow-500 shadow-yellow-400/20' : 'border-transparent'}`}>
            <h2 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-6">Resume B</h2>
            <div className="relative w-48 h-48 mx-auto mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" className="text-gray-100 dark:text-gray-700" strokeWidth="8" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" className="text-purple-500" strokeWidth="8" strokeDasharray={`${sB * 2.82} 282`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-black">{sB}</span>
                <span className="text-sm text-gray-500 mt-1">/ 100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mb-12">
          <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-bold text-lg">Detailed Score Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-gray-800/50">
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Dimension</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-center">Resume A</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-center">Difference</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-center">Resume B</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { key: 'semantic', label: 'Semantic Match (30%)', objA: scoreA?.breakdown?.semantic_similarity, objB: scoreB?.breakdown?.semantic_similarity },
                  { key: 'skill_match', label: 'Skill Match (25%)', objA: scoreA?.breakdown?.skill_match, objB: scoreB?.breakdown?.skill_match },
                  { key: 'keyword_relevance', label: 'Keyword Relevance (20%)', objA: scoreA?.breakdown?.keyword_relevance, objB: scoreB?.breakdown?.keyword_relevance },
                  { key: 'bullet_quality', label: 'Bullet Quality (15%)', objA: scoreA?.breakdown?.bullet_quality, objB: scoreB?.breakdown?.bullet_quality },
                  { key: 'completeness', label: 'Completeness (10%)', objA: scoreA?.breakdown?.completeness, objB: scoreB?.breakdown?.completeness },
                ].map((row, idx) => {
                  const valA = Math.round(row.objA?.score || 0);
                  const valB = Math.round(row.objB?.score || 0);
                  const d = Math.round(diff?.[row.key] || 0);
                  
                  return (
                    <tr key={idx} className="border-t border-gray-100 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="p-4">
                        <div className="font-medium">{row.label}</div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${valA > valB ? 'bg-blue-100 text-blue-800 border-2 border-blue-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                          {valA}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {d > 0 ? (
                          <span className="text-green-500 font-bold flex items-center justify-center gap-1"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg> +{d}</span>
                        ) : d < 0 ? (
                          <span className="text-red-500 font-bold flex items-center justify-center gap-1"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg> {d}</span>
                        ) : (
                          <span className="text-gray-400 font-medium">=</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${valB > valA ? 'bg-purple-100 text-purple-800 border-2 border-purple-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                          {valB}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Skills Comparison */}
        <h3 className="font-bold text-2xl mb-6">Skills Comparison</h3>
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30">
            <h4 className="font-bold text-red-600 dark:text-red-400 mb-4 flex items-center gap-2">
              <span className="bg-red-100 dark:bg-red-900/50 p-1.5 rounded-md">⛔</span> Lost in Version B
            </h4>
            <div className="flex flex-wrap gap-2">
              {onlyInA?.length ? onlyInA.map(s => (
                <span key={s} className="px-2.5 py-1 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-xs rounded-md border border-red-200 dark:border-red-800">
                  {s}
                </span>
              )) : <span className="text-sm text-gray-400 italic">No skills lost</span>}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h4 className="font-bold text-gray-600 dark:text-gray-300 mb-4 flex items-center gap-2">
              <span className="bg-gray-100 dark:bg-gray-700 p-1.5 rounded-md">🤝</span> In Both Versions
            </h4>
            <div className="flex flex-wrap gap-2">
              {commonSkills?.length ? commonSkills.map(s => (
                <span key={s} className="px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-md border border-gray-200 dark:border-gray-600">
                  {s}
                </span>
              )) : <span className="text-sm text-gray-400 italic">No common skills</span>}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-green-100 dark:border-green-900/30">
            <h4 className="font-bold text-green-600 dark:text-green-400 mb-4 flex items-center gap-2">
              <span className="bg-green-100 dark:bg-green-900/50 p-1.5 rounded-md">✨</span> Added in Version B
            </h4>
            <div className="flex flex-wrap gap-2">
              {onlyInB?.length ? onlyInB.map(s => (
                <span key={s} className="px-2.5 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-xs rounded-md border border-green-200 dark:border-green-800">
                  {s}
                </span>
              )) : <span className="text-sm text-gray-400 italic">No new skills added</span>}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => setPageState('upload')}
            className="px-8 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-white font-bold rounded-xl transition"
          >
            Compare Again
          </button>
          <button 
            onClick={() => navigate('/workspace')}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg transition transform hover:-translate-y-1"
          >
            Analyze Winning Resume in Workspace
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-[#0f172a]">
      <AppNavbar />
      <main className="pt-20">
        {pageState === "upload" && renderUploadState()}
        {pageState === "loading" && renderLoadingState()}
        {pageState === "results" && renderResultsState()}
      </main>
    </div>
  );
};

export default Compare;
