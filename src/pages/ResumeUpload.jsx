import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Upload, FileText, CheckCircle, AlertCircle, RefreshCw, ChevronRight, Award, GraduationCap, Briefcase, FileSignature } from 'lucide-react';
import api from '../services/api.js';

export default function ResumeUpload() {
  const { user, reloadProfile } = useAuth();
  const navigate = useNavigate();
  
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'uploading' | 'parsing' | 'success' | 'error'
  const [progressText, setProgressText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [parsedReport, setParsedReport] = useState(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) validateAndSetFile(droppedFile);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    setErrorMsg('');
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith('.docx')) {
      setErrorMsg('Invalid file format. Please upload PDF, DOCX, or TXT documents.');
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setErrorMsg('File too large. Maximum allowed size is 5MB.');
      return;
    }

    setFile(selectedFile);
    uploadResume(selectedFile);
  };

  const uploadResume = async (fileToUpload) => {
    if (!user) {
      setErrorMsg('Please sign in first to parse your resume.');
      navigate('/auth');
      return;
    }

    setStatus('uploading');
    setProgressText('Uploading file to parser database...');
    
    try {
      const formData = new FormData();
      formData.append('resume', fileToUpload);

      // Simulate loading messages
      setTimeout(() => setProgressText('Scanning document structure...'), 800);
      setTimeout(() => setProgressText('AI heuristic model: extracting professional skills...'), 1600);
      setTimeout(() => setProgressText('Calculating ATS compatibility score...'), 2400);

      const response = await api.post('/candidates/upload-resume', formData, true);
      
      // Update local profile
      await reloadProfile();

      setTimeout(() => {
        setParsedReport(response.parsedData);
        setStatus('success');
      }, 3000);
      
    } catch (err) {
      setErrorMsg(err.message || 'Error occurred while uploading resume');
      setStatus('error');
    }
  };

  // One-click simulation profiles
  const triggerSimulation = async (profileType) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    setStatus('uploading');
    setProgressText('Initializing AI template builder...');
    setErrorMsg('');

    try {
      // Create a dummy text file to send to backend to trigger simulation parser
      const dummyFileName = `Simulated_${profileType}_CV.pdf`;
      const blob = new Blob(['Simulated Resume Text'], { type: 'text/plain' });
      const dummyFile = new File([blob], dummyFileName, { type: 'text/plain' });

      setTimeout(() => setProgressText('Extracting skills dictionary mapping...'), 800);
      setTimeout(() => setProgressText('Fitting educational history blocks...'), 1600);
      setTimeout(() => setProgressText('Compiling ATS score report...'), 2400);

      const formData = new FormData();
      formData.append('resume', dummyFile);
      
      const response = await api.post('/candidates/upload-resume', formData, true);
      await reloadProfile();

      setTimeout(() => {
        setParsedReport(response.parsedData);
        setStatus('success');
      }, 3000);

    } catch (err) {
      setErrorMsg(err.message || 'Simulation upload failed');
      setStatus('error');
    }
  };

  return (
    <div className="flex-1 w-full max-w-6xl px-6 py-12 flex flex-col items-center">
      <div className="text-center flex flex-col gap-2 mb-10">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">AI Resume Parser & Optimizer</h1>
        <p className="text-sm text-slate-500 max-w-lg">
          Submit your resume to benchmark your ATS compatibility, parse skills, and receive custom matching recommendations.
        </p>
      </div>

      {status === 'idle' && (
        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left panel - File upload */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`w-full p-10 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[300px] ${isDragging ? 'border-primary-500 bg-primary-500/5 scale-102' : 'border-slate-300 dark:border-slate-800 hover:border-primary-400 dark:hover:border-primary-800'}`}
            >
              <input 
                type="file" 
                id="resume-file" 
                className="hidden" 
                onChange={handleFileChange}
                accept=".pdf,.docx,.txt"
              />
              <label htmlFor="resume-file" className="cursor-pointer flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-primary-500 to-accent-500 text-white flex items-center justify-center shadow-lg">
                  <Upload size={28} />
                </div>
                <div>
                  <p className="font-heading font-bold text-base">Drag & drop your resume file</p>
                  <p className="text-xs text-slate-400 mt-1">Accepts PDF, DOCX, and TXT files up to 5MB</p>
                </div>
                <span className="px-4 py-2 text-xs font-bold text-primary-500 bg-primary-50 dark:bg-slate-800/80 rounded-xl hover:bg-primary-100 transition-colors mt-2">
                  Browse Files
                </span>
              </label>
            </div>

            {errorMsg && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold rounded-2xl flex items-center gap-2 text-left">
                <AlertCircle size={16} className="shrink-0" /> {errorMsg}
              </div>
            )}
          </div>

          {/* Right panel - Simulated Resume test */}
          <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4 text-left">
            <h3 className="font-heading font-bold text-base flex items-center gap-2">
              <FileSignature size={18} className="text-accent-500" /> One-Click CV Sandbox
            </h3>
            <p className="text-xs text-slate-500">
              No resume file handy? Select a sample developer, designer, or analyst profile below to test parsing and job recommendations.
            </p>
            <div className="flex flex-col gap-2.5 mt-2">
              <button
                onClick={() => triggerSimulation('developer')}
                className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl text-xs font-bold hover:border-primary-500 text-left transition-all hover:translate-x-1"
              >
                💻 React Full Stack Dev CV
              </button>
              <button
                onClick={() => triggerSimulation('designer')}
                className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl text-xs font-bold hover:border-primary-500 text-left transition-all hover:translate-x-1"
              >
                🎨 Figma UI/UX Designer CV
              </button>
              <button
                onClick={() => triggerSimulation('data_scientist')}
                className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl text-xs font-bold hover:border-primary-500 text-left transition-all hover:translate-x-1"
              >
                📊 Python Machine Learning Eng CV
              </button>
              <button
                onClick={() => triggerSimulation('product_manager')}
                className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl text-xs font-bold hover:border-primary-500 text-left transition-all hover:translate-x-1"
              >
                🚀 Technology Product Manager CV
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Scanning Screen */}
      {(status === 'uploading' || status === 'parsing') && (
        <div className="w-full max-w-md p-10 rounded-3xl glass-card flex flex-col items-center justify-center text-center gap-6 shadow-xl py-14">
          <div className="relative h-20 w-20 flex items-center justify-center">
            {/* Pulsing ring */}
            <div className="absolute inset-0 rounded-full border-4 border-primary-500/10 animate-pulse-slow" />
            {/* Spinning loader */}
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 border-r-accent-500 animate-spin" />
            <FileText size={32} className="text-primary-500 animate-float" />
          </div>
          
          <div className="space-y-1">
            <h3 className="font-heading font-extrabold text-lg">AI Parser Processing</h3>
            <p className="text-xs text-primary-500 font-semibold animate-pulse">{progressText}</p>
          </div>
          
          <p className="text-[11px] text-slate-400">
            Evaluating keywords and formats. This typically takes up to 3 seconds...
          </p>
        </div>
      )}

      {/* Success Report Screen */}
      {status === 'success' && parsedReport && (
        <div className="w-full flex flex-col gap-8 animate-fadeIn">
          {/* Top Score summary card */}
          <div className="w-full p-8 rounded-3xl glass-card border border-slate-200/50 dark:border-slate-800/80 flex flex-col md:flex-row items-center gap-8 justify-between">
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              {/* Circular Gauge */}
              <div className="relative h-28 w-28 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="48" fill="transparent" stroke="rgba(15,23,42,0.05)" strokeWidth="8" className="dark:stroke-white/5" />
                  <circle 
                    cx="56" 
                    cy="56" 
                    r="48" 
                    fill="transparent" 
                    stroke="url(#atsScoreGrad)" 
                    strokeWidth="8" 
                    strokeDasharray={2 * Math.PI * 48}
                    strokeDashoffset={2 * Math.PI * 48 * (1 - parsedReport.atsScore / 100)}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                  <defs>
                    <linearGradient id="atsScoreGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#0ea5e9" />
                      <stop offset="100%" stopColor="#22c55e" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-black font-heading text-slate-800 dark:text-white">{parsedReport.atsScore}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">ATS Score</span>
                </div>
              </div>

              <div>
                <h3 className="font-heading font-extrabold text-xl text-slate-800 dark:text-white flex items-center gap-2 justify-center md:justify-start">
                  <CheckCircle size={20} className="text-accent-500" /> Resume Parsed Successfully!
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md">
                  Your details have been successfully mapped to your candidate profile. See the AI parsing breakdown below.
                </p>
                <div className="flex gap-2 mt-4 justify-center md:justify-start">
                  <button 
                    onClick={() => setStatus('idle')}
                    className="px-3.5 py-1.5 text-xs font-bold border border-slate-200 dark:border-slate-700/60 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                  >
                    <RefreshCw size={12} /> Upload Again
                  </button>
                  <button 
                    onClick={() => navigate('/dashboard')}
                    className="px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-tr from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 rounded-xl transition-all shadow flex items-center gap-1"
                  >
                    View Recommended Jobs <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>

            <div className="h-full border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800/80 pt-6 md:pt-0 md:pl-8 flex flex-col gap-1.5 text-left md:max-w-xs w-full">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Resume File Name</span>
              <p className="font-bold text-sm text-slate-700 dark:text-slate-200 truncate">{user?.profile?.resumeName || 'Resume.pdf'}</p>
              <p className="text-xs text-slate-500 mt-1">The system has flagged {parsedReport.skills.length} skills and {parsedReport.experience.length} work history records.</p>
            </div>
          </div>

          {/* Details breakdown */}
          <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
            
            {/* Left Column: Parsed fields */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Skills Card */}
              <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-3.5">
                <h4 className="font-heading font-bold text-base flex items-center gap-2 border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
                  💻 Extracted Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {parsedReport.skills.map((skill, idx) => (
                    <span 
                      key={idx} 
                      className="px-3 py-1 rounded-xl bg-primary-50 dark:bg-slate-800/80 border border-primary-100/60 dark:border-slate-700/60 text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wide"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Experience Card */}
              <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
                <h4 className="font-heading font-bold text-base flex items-center gap-2 border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
                  <Briefcase size={18} className="text-primary-500" /> Work History
                </h4>
                <div className="flex flex-col gap-6 pl-2">
                  {parsedReport.experience.map((exp, idx) => (
                    <div key={idx} className="relative flex gap-4 border-l border-slate-200 dark:border-slate-800/80 pl-6 pb-2 last:pb-0">
                      {/* Timeline dot */}
                      <span className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full bg-primary-500" />
                      <div className="flex flex-col gap-1 text-xs">
                        <span className="text-[10px] font-bold text-primary-500">{exp.startDate} – {exp.endDate}</span>
                        <h5 className="font-bold text-slate-800 dark:text-slate-100 text-sm capitalize">{exp.position}</h5>
                        <p className="font-semibold text-slate-400">{exp.company}</p>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 leading-relaxed text-xs">{exp.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education and Certifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Education */}
                <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
                  <h4 className="font-heading font-bold text-base flex items-center gap-2 border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
                    <GraduationCap size={18} className="text-primary-500" /> Education
                  </h4>
                  <div className="flex flex-col gap-4">
                    {parsedReport.education.map((edu, idx) => (
                      <div key={idx} className="flex flex-col gap-1 text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{edu.degree} in {edu.fieldOfStudy}</span>
                        <span className="text-slate-400 font-semibold">{edu.institution}</span>
                        <span className="text-[10px] text-slate-400">{edu.startYear} – {edu.endYear}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Certifications */}
                <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
                  <h4 className="font-heading font-bold text-base flex items-center gap-2 border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
                    <Award size={18} className="text-accent-500" /> Certifications
                  </h4>
                  <div className="flex flex-col gap-2.5">
                    {parsedReport.certifications.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No certifications parsed from resume.</p>
                    ) : (
                      parsedReport.certifications.map((cert, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs font-semibold">
                          <Award size={14} className="text-accent-500 shrink-0" />
                          <span className="text-slate-700 dark:text-slate-300">{cert}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Suggestions & ATS Feedback */}
            <div className="flex flex-col gap-6">
              
              {/* ATS Recommendations */}
              <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
                <h4 className="font-heading font-bold text-base flex items-center gap-2 text-primary-500 border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
                  <AlertCircle size={18} /> ATS Audit Notes
                </h4>
                <ul className="flex flex-col gap-3">
                  {parsedReport.atsSuggestions.map((sug, idx) => (
                    <li key={idx} className="flex gap-2 text-xs text-slate-600 dark:text-slate-400 items-start">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                      <span>{sug}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Missing Skills suggestions */}
              <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
                <h4 className="font-heading font-bold text-base flex items-center gap-2 text-accent-500 border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
                  💡 Gap Skill Suggestions
                </h4>
                <p className="text-xs text-slate-500">
                  Adding these terms to your profile might boost your compatibility score for developer/manager jobs by up to 25%:
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {parsedReport.missingSkills.map((mSkill, idx) => (
                    <span 
                      key={idx} 
                      className="px-2.5 py-1 rounded-lg bg-accent-50 dark:bg-slate-800 text-[10px] text-accent-600 dark:text-accent-400 font-bold uppercase tracking-wider"
                    >
                      +{mSkill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
