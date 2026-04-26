import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import { renderToString } from "react-dom/server";
import AppNavbar from "../features/ui/components/AppNavbar";
import { TEMPLATES } from "../features/builder/components/Templates";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const ML_URL = "http://localhost:8000";

const Builder = () => {
  const [template, setTemplate] = useState("modern");
  const [isGenerating, setIsGenerating] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [rawInfo, setRawInfo] = useState("");
  const [overallScore, setOverallScore] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState("");

  const [data, setData] = useState({
    personal: { name: "", email: "", phone: "", linkedin: "", location: "", summary: "" },
    experience: [],
    education: [],
    projects: [],
    skills: ""
  });

  // Store scores for individual bullets: { [path]: scoreObject }
  const [bulletScores, setBulletScores] = useState({});
  const typingTimers = useRef({});

  // ----------------------------------------------------------------------
  // State Handlers
  // ----------------------------------------------------------------------
  const updatePersonal = (field, val) => {
    setData(prev => ({ ...prev, personal: { ...prev.personal, [field]: val } }));
  };

  const addExperience = () => {
    setData(prev => ({
      ...prev,
      experience: [...prev.experience, { company: "", title: "", location: "", startDate: "", endDate: "", bullets: [""] }]
    }));
  };

  const updateExperience = (idx, field, val) => {
    setData(prev => {
      const newExp = [...prev.experience];
      newExp[idx][field] = val;
      return { ...prev, experience: newExp };
    });
  };

  const addExpBullet = (idx) => {
    setData(prev => {
      const newExp = [...prev.experience];
      newExp[idx].bullets.push("");
      return { ...prev, experience: newExp };
    });
  };

  const updateExpBullet = (expIdx, bulletIdx, val) => {
    setData(prev => {
      const newExp = [...prev.experience];
      newExp[expIdx].bullets[bulletIdx] = val;
      return { ...prev, experience: newExp };
    });
    scoreBulletDebounced(`exp-${expIdx}-${bulletIdx}`, val);
  };

  const addEducation = () => {
    setData(prev => ({
      ...prev,
      education: [...prev.education, { school: "", degree: "", field: "", startDate: "", endDate: "", gpa: "" }]
    }));
  };

  const updateEducation = (idx, field, val) => {
    setData(prev => {
      const newEdu = [...prev.education];
      newEdu[idx][field] = val;
      return { ...prev, education: newEdu };
    });
  };

  // ----------------------------------------------------------------------
  // Real-time Scoring
  // ----------------------------------------------------------------------
  const scoreBulletDebounced = (path, text) => {
    if (!text || text.length < 10) {
      setBulletScores(prev => ({ ...prev, [path]: null }));
      return;
    }

    if (typingTimers.current[path]) clearTimeout(typingTimers.current[path]);

    typingTimers.current[path] = setTimeout(async () => {
      try {
        const res = await axios.post(`${ML_URL}/score-bullet`, { bullet: text });
        setBulletScores(prev => ({ ...prev, [path]: res.data }));
      } catch (err) {
        console.error("Failed to score bullet", err);
      }
    }, 800);
  };

  const getOverallScore = async () => {
    if (!jobDescription || data.experience.length === 0) return;
    
    // Compile text
    let rawText = Object.values(data.personal).join(" ") + "\n";
    rawText += data.skills + "\n";
    data.experience.forEach(e => {
      rawText += `${e.title} ${e.company} ${e.bullets.join(" ")}\n`;
    });

    try {
      const res = await axios.post(`${API_URL}/builder/score`, {
        resumeText: rawText,
        jdText: jobDescription
      }, { withCredentials: true });
      setOverallScore(res.data.final_score);
    } catch (err) {
      console.error("Overall score failed", err);
    }
  };

  // ----------------------------------------------------------------------
  // AI Auto-Generate & File Upload
  // ----------------------------------------------------------------------
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file.");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("resume", file);

    try {
      const res = await axios.post(`${API_URL}/builder/parse-pdf`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true
      });
      // Append instead of overwrite so they can combine PDF + manual notes
      setRawInfo(prev => prev + (prev ? "\n\n" : "") + res.data.text);
    } catch (err) {
      console.error("PDF parse failed", err);
      alert("Failed to parse the PDF. Please try copying and pasting the text instead.");
    }
    setIsUploading(false);
  };

  const autoGenerate = async () => {
    // Only rawInfo is strictly required now. JD is highly recommended but optional.
    if (!rawInfo.trim()) {
      setFormError("Please provide your info or upload a PDF to generate.");
      return;
    }
    setFormError("");
    
    setIsGenerating(true);
    try {
      const res = await axios.post(`${API_URL}/builder/auto-generate`, {
        rawInfo,
        jobDescription
      }, { withCredentials: true });
      
      const generated = res.data;
      
      // Merge generated data into state, ensuring arrays exist
      setData({
        personal: generated.personal || { name: "", email: "", phone: "", linkedin: "", location: "", summary: "" },
        experience: generated.experience || [],
        education: generated.education || [],
        projects: generated.projects || [],
        skills: generated.skills || ""
      });

    } catch (err) {
      console.error("Auto-generate failed", err);
      alert("Failed to auto-generate resume. Please try again.");
    }
    setIsGenerating(false);
  };

  // ----------------------------------------------------------------------
  // Download PDF
  // ----------------------------------------------------------------------
  const downloadPdf = async () => {
    setIsGenerating(true);
    try {
      const SelectedTemplate = TEMPLATES[template];
      // Render the exact React component to an HTML string
      const htmlString = renderToString(<SelectedTemplate data={data} />);
      
      const response = await axios.post(`${API_URL}/builder/download`, { html: htmlString }, {
        responseType: "blob",
        withCredentials: true
      });

      // Verification: Check if the blob is actually a JSON error
      if (response.data.type === "application/json") {
        const text = await response.data.text();
        const error = JSON.parse(text);
        throw new Error(error.message || "Failed to generate PDF");
      }

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.style.display = "none";
      link.href = url;
      link.download = `${data.personal.name?.replace(/\s+/g, '_') || "resume"}.pdf`;
      
      document.body.appendChild(link);
      link.click();
      
      // Cleanup with a small delay to ensure the browser has started the download
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 500);
    } catch (err) {
      console.error("PDF download failed", err);
      alert("Failed to generate PDF. Please try again.");
    }
    setIsGenerating(false);
  };

  // ----------------------------------------------------------------------
  // Renders
  // ----------------------------------------------------------------------
  const SelectedTemplate = TEMPLATES[template];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <AppNavbar />
      
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 mt-16 flex justify-between items-center z-10 sticky top-16 shadow-sm">
        <div className="flex gap-4 items-center">
          <span className="font-bold text-gray-700 dark:text-gray-200">Template:</span>
          <select 
            value={template} 
            onChange={e => setTemplate(e.target.value)}
            className="border rounded px-3 py-1.5 bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="classic">Classic Professional</option>
            <option value="modern">Modern Minimalist</option>
            <option value="twocolumn">Two Column Split</option>
            <option value="tech">Tech Focused</option>
            <option value="executive">Executive</option>
          </select>
        </div>

        <div className="flex gap-6 items-center">
          {overallScore !== null && (
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 px-4 py-1.5 rounded-full border border-blue-100 dark:border-blue-800">
              <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">ATS Match:</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">{Math.round(overallScore)}/100</span>
            </div>
          )}
          
          <button 
            onClick={getOverallScore}
            className="text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-800/40 py-2 px-4 rounded transition"
          >
            Check ATS Score
          </button>

          <button
            onClick={downloadPdf}
            disabled={isGenerating}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded shadow disabled:opacity-50 transition flex items-center gap-2"
          >
            {isGenerating ? "Generating..." : "Download PDF"}
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden h-[calc(100vh-130px)]">
        
        {/* Left Pane - Form */}
        <div className="w-1/2 overflow-y-auto p-6 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 custom-scrollbar">
          
          {/* AI Auto-Generate */}
          <div className="mb-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-xl shadow-sm border border-blue-100 dark:border-blue-800">
            <h2 className="text-lg font-bold mb-2 text-blue-800 dark:text-blue-300 flex items-center gap-2">
              ✨ AI Auto-Generator
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Paste your messy notes, old resume text, and the target job description below. Our AI will automatically extract, format, and write highly-optimized ATS bullet points for you!
            </p>
            
            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Target Job Description</label>
                <textarea
                  className="w-full border rounded-lg p-3 text-sm h-24 focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Raw Info Dump</label>
                  <label className="cursor-pointer text-xs font-bold text-blue-600 hover:text-blue-800 transition flex items-center gap-1">
                    {isUploading ? "⏳ Parsing PDF..." : "📄 Upload PDF instead"}
                    <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
                  </label>
                </div>
                <textarea
                  className="w-full border rounded-lg p-3 text-sm h-32 focus:ring-2 focus:ring-purple-500 outline-none dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                  placeholder="Paste your old resume text, random work notes... OR upload a PDF above!"
                  value={rawInfo}
                  onChange={e => setRawInfo(e.target.value)}
                />
              </div>
              {formError && (
                <p className="text-red-500 text-xs font-bold mt-2 text-center p-2 bg-red-50 dark:bg-red-900/20 rounded border border-red-100 dark:border-red-800">
                  ⚠️ {formError}
                </p>
              )}
              {!rawInfo.trim() && !formError && (
                <p className="text-gray-500 text-[10px] mt-2 text-center">
                  * Provide your info or upload a PDF to enable generation.
                </p>
              )}
            </div>

            <button
              onClick={autoGenerate}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg disabled:opacity-50 transition transform hover:-translate-y-0.5"
            >
              {isGenerating ? "Generating your resume." : "✨ Auto-Generate Resume"}
            </button>
          </div>
          


          {/* Personal Info */}
          <div className="mb-8 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-bold mb-4 dark:text-white">Personal Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <input type="text" placeholder="Full Name" value={data.personal.name} onChange={e => updatePersonal("name", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
              <input type="text" placeholder="Job Title / Headline" value={data.personal.summary} onChange={e => updatePersonal("summary", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
              <input type="email" placeholder="Email" value={data.personal.email} onChange={e => updatePersonal("email", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
              <input type="tel" placeholder="Phone" value={data.personal.phone} onChange={e => updatePersonal("phone", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
              <input type="text" placeholder="Location" value={data.personal.location} onChange={e => updatePersonal("location", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
              <input type="url" placeholder="LinkedIn/Website URL" value={data.personal.linkedin} onChange={e => updatePersonal("linkedin", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
          </div>

          {/* Skills */}
          <div className="mb-8 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-bold mb-4 dark:text-white">Skills</h2>
            <textarea
              className="w-full border rounded-lg p-3 text-sm h-24 focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="e.g. React, Node.js, Python, AWS, Docker (comma separated)"
              value={data.skills}
              onChange={e => setData(prev => ({...prev, skills: e.target.value}))}
            />
          </div>

          {/* Experience */}
          <div className="mb-8 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold dark:text-white">Experience</h2>
              <button onClick={addExperience} className="text-blue-600 text-sm font-bold hover:underline">+ Add Role</button>
            </div>
            
            {data.experience.map((exp, idx) => (
              <div key={idx} className="mb-6 border-b border-gray-100 dark:border-gray-700 pb-6 last:border-0 last:pb-0">
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <input type="text" placeholder="Company Name" value={exp.company} onChange={e => updateExperience(idx, "company", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white font-bold" />
                  <input type="text" placeholder="Job Title" value={exp.title} onChange={e => updateExperience(idx, "title", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white font-bold text-blue-600" />
                  <input type="text" placeholder="Start Date (e.g. Jan 2021)" value={exp.startDate} onChange={e => updateExperience(idx, "startDate", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                  <input type="text" placeholder="End Date (e.g. Present)" value={exp.endDate} onChange={e => updateExperience(idx, "endDate", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                </div>
                
                <div className="space-y-3">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Bullet Points</p>
                  {exp.bullets.map((bullet, bIdx) => {
                    const scoreData = bulletScores[`exp-${idx}-${bIdx}`];
                    return (
                      <div key={bIdx} className="relative">
                        <textarea
                          placeholder="Accomplished [X] as measured by [Y], by doing [Z]..."
                          value={bullet}
                          onChange={e => updateExpBullet(idx, bIdx, e.target.value)}
                          className="w-full border rounded p-2 text-sm h-16 pr-24 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none"
                        />
                        {/* Live Score Badge */}
                        {scoreData && (
                          <div className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${scoreData.score >= 35 ? 'bg-green-100 text-green-700' : scoreData.score >= 10 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                            {scoreData.score >= 35 ? '🔥 Strong' : scoreData.score >= 10 ? '⚠️ Weak Verb' : '❌ Needs Metric'}
                          </div>
                        )}
                      </div>
                    )
                  })}
                  <button onClick={() => addExpBullet(idx)} className="text-gray-500 text-xs font-bold hover:text-blue-600">+ Add Bullet</button>
                </div>
              </div>
            ))}
          </div>

          {/* Education */}
          <div className="mb-8 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold dark:text-white">Education</h2>
              <button onClick={addEducation} className="text-blue-600 text-sm font-bold hover:underline">+ Add Education</button>
            </div>
            
            {data.education.map((edu, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0">
                <input type="text" placeholder="School / University" value={edu.school} onChange={e => updateEducation(idx, "school", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white font-bold" />
                <input type="text" placeholder="Degree (e.g. B.S.)" value={edu.degree} onChange={e => updateEducation(idx, "degree", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                <input type="text" placeholder="Field of Study" value={edu.field} onChange={e => updateEducation(idx, "field", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                <input type="text" placeholder="Graduation Year" value={edu.endDate} onChange={e => updateEducation(idx, "endDate", e.target.value)} className="border rounded p-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
              </div>
            ))}
          </div>

        </div>

        {/* Right Pane - Live Preview */}
        <div className="w-1/2 bg-gray-200 dark:bg-black p-8 overflow-y-auto flex justify-center custom-scrollbar">
          <div className="w-[793px] origin-top transform scale-[0.85] 2xl:scale-100 shadow-2xl transition-all">
            <SelectedTemplate data={data} />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Builder;
