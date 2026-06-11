import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ArrowLeft, MapPin, Briefcase, DollarSign, Sparkles, Building, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../services/api.js';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [applyStatus, setApplyStatus] = useState('idle'); // 'idle' | 'applying' | 'success' | 'already_applied'
  const [matchReport, setMatchReport] = useState(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      setLoading(true);
      try {
        const queryParams = {};
        if (user && user.role === 'candidate') {
          queryParams.candidateId = user._id;
        }

        const data = await api.get(`/jobs/${id}`, queryParams);
        setJob(data);
        
        if (data.aiAnalysis) {
          setMatchReport(data.aiAnalysis);
        }

        // Check if user has already applied
        if (user && user.role === 'candidate') {
          const appliedList = await api.get('/candidates/applications');
          const alreadyApplied = appliedList.some(app => {
            const jobRefId = app.job?._id ? app.job._id.toString() : (app.job ? app.job.toString() : '');
            return jobRefId === id;
          });
          if (alreadyApplied) setApplyStatus('already_applied');
        }

      } catch (err) {
        setError(err.message || 'Error loading job details');
      } finally {
        setLoading(false);
      }
    };
    fetchJobDetails();
  }, [id, user]);

  const handleApply = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (user.role !== 'candidate') {
      setError('Only Job Seeker accounts can submit applications.');
      return;
    }

    setApplyStatus('applying');
    setError('');

    try {
      await api.post('/candidates/apply', { jobId: id });
      setApplyStatus('success');
    } catch (err) {
      setError(err.message || 'Application failed to submit.');
      setApplyStatus('idle');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 w-full max-w-4xl px-6 py-12 flex flex-col gap-6 animate-pulse text-left">
        <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-32 w-full bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        <div className="h-48 w-full bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="flex-1 w-full max-w-xl px-6 py-20 text-center flex flex-col items-center gap-4">
        <AlertCircle size={48} className="text-red-500" />
        <h3 className="font-heading font-bold text-lg">Error Loading Job</h3>
        <p className="text-xs text-slate-500">{error}</p>
        <Link to="/jobs" className="px-4 py-2 bg-primary-600 text-white rounded-xl font-bold text-xs">
          Back to Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-5xl px-6 py-8 flex flex-col items-start gap-6 text-left">
      
      {/* Back button */}
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary-500 transition-colors"
      >
        <ArrowLeft size={16} /> Back to Search
      </button>

      {/* Main card Header */}
      <div className="w-full p-8 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex gap-4">
          <div className="h-16 w-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-primary-600 text-2xl border border-slate-200/50 dark:border-slate-700/50 shrink-0">
            {job.companyName.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-slate-500">{job.companyName}</span>
            <h1 className="font-heading text-xl md:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight m-0">
              {job.title}
            </h1>
            <div className="flex flex-wrap gap-2.5 mt-1">
              <span className="px-2.5 py-0.5 rounded-lg bg-primary-50 dark:bg-slate-800 text-xs font-bold text-primary-600 dark:text-primary-400">{job.jobType}</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-accent-50 dark:bg-slate-800 text-xs font-bold text-accent-600 dark:text-accent-400">{job.experienceLevel}</span>
              <span className="text-xs text-slate-500 flex items-center gap-0.5"><MapPin size={14} /> {job.location}</span>
            </div>
          </div>
        </div>

        {/* Apply controls */}
        <div className="shrink-0 w-full md:w-auto">
          {user?.role === 'employer' ? (
            <span className="inline-block px-4 py-2.5 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl">
              Employer Mode View
            </span>
          ) : applyStatus === 'already_applied' ? (
            <div className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-green-500 bg-green-500/10 rounded-xl border border-green-500/20 w-full justify-center">
              <CheckCircle size={18} /> Application Submitted
            </div>
          ) : applyStatus === 'success' ? (
            <div className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-accent-600 rounded-xl animate-bounce w-full justify-center">
              <CheckCircle size={18} /> Applied Successfully!
            </div>
          ) : (
            <button
              onClick={handleApply}
              disabled={applyStatus === 'applying'}
              className="px-8 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 rounded-xl shadow-lg hover:scale-102 transition-all w-full md:w-auto"
            >
              {applyStatus === 'applying' ? 'Submitting...' : 'Apply Now'}
            </button>
          )}
          
          {error && <p className="text-xs text-red-500 font-bold mt-2 text-center">{error}</p>}
        </div>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: Job Description and requirements */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Job description */}
          <div className="p-8 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
            <h3 className="font-heading font-extrabold text-base border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
              Job Description
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>

          {/* Job requirements list */}
          <div className="p-8 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
            <h3 className="font-heading font-extrabold text-base border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
              Key Requirements & Technologies
            </h3>
            <div className="flex flex-wrap gap-2">
              {job.requirements.map((req, idx) => (
                <span 
                  key={idx} 
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide border border-slate-200/30 dark:border-slate-700/30"
                >
                  {req}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Match score analysis & Company details */}
        <div className="flex flex-col gap-6">
          
          {/* AI Compatibility Score Card */}
          {user?.role === 'candidate' && (
            <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
              <h3 className="font-heading font-bold text-sm flex items-center gap-1.5 text-primary-500 border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
                <Sparkles size={16} /> AI Match Fit Evaluation
              </h3>
              
              {matchReport ? (
                <div className="flex flex-col gap-4 text-xs">
                  <div className="flex items-center gap-4">
                    {/* Ring gauge */}
                    <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="32" cy="32" r="26" fill="transparent" stroke="rgba(15,23,42,0.05)" strokeWidth="5" className="dark:stroke-white/5" />
                        <circle 
                          cx="32" 
                          cy="32" 
                          r="26" 
                          fill="transparent" 
                          stroke="#22c55e" 
                          strokeWidth="5" 
                          strokeDasharray={2 * Math.PI * 26}
                          strokeDashoffset={2 * Math.PI * 26 * (1 - matchReport.score / 100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute font-heading font-black text-sm text-slate-800 dark:text-white">{matchReport.score}%</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white">Compatibility Score</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Calculated by scanning matching resume skills against requirements.</p>
                    </div>
                  </div>

                  {/* Matched skills list */}
                  <div className="flex flex-col gap-1.5 mt-2">
                    <h5 className="font-bold text-slate-500">Matched Skills ({matchReport.matchedSkills.length})</h5>
                    {matchReport.matchedSkills.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">No direct skills matched.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {matchReport.matchedSkills.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-green-500/10 text-green-500 text-[9px] font-bold uppercase">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Missing skills list */}
                  <div className="flex flex-col gap-1.5">
                    <h5 className="font-bold text-slate-500">Missing Skills ({matchReport.missingSkills.length})</h5>
                    {matchReport.missingSkills.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">Excellent! You possess all required skills.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {matchReport.missingSkills.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 text-[9px] font-bold uppercase">+{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex flex-col gap-2 text-xs">
                  <p className="text-[11px] text-slate-500">
                    No resume found on profile. Go to the Resume Builder or Upload space to compute score matches.
                  </p>
                  <Link to="/upload" className="font-bold text-primary-500 hover:underline">
                    Upload Resume →
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Quick job facts */}
          <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
            <h3 className="font-heading font-bold text-sm border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
              Job Summary
            </h3>
            <div className="flex flex-col gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Briefcase size={14} className="text-slate-400" />
                <div>
                  <span className="block text-slate-400 text-[10px]">Job Type</span>
                  <span className="font-bold">{job.jobType}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign size={14} className="text-slate-400" />
                <div>
                  <span className="block text-slate-400 text-[10px]">Salary Range</span>
                  <span className="font-bold">{job.salary}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-slate-400" />
                <div>
                  <span className="block text-slate-400 text-[10px]">Location</span>
                  <span className="font-bold">{job.location}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Company details card */}
          <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-3 text-xs">
            <h3 className="font-heading font-bold text-sm border-b border-slate-200/40 dark:border-slate-800/50 pb-2 flex items-center gap-1.5">
              <Building size={16} /> Company Details
            </h3>
            <span className="font-bold text-slate-800 dark:text-slate-200">{job.companyName}</span>
            <p className="text-slate-500 leading-relaxed">
              Leading developer teams creating state of the art software applications. Working in agile setups.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
