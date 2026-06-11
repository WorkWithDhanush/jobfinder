import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Search, MapPin, Briefcase, DollarSign, Filter, Star, Heart, Sparkles, SlidersHorizontal } from 'lucide-react';
import api from '../services/api.js';

export default function JobSearch() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [keyword, setKeyword] = useState(searchParams.get('title') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [jobType, setJobType] = useState(searchParams.get('jobType') || '');
  const [expLevel, setExpLevel] = useState(searchParams.get('experienceLevel') || '');

  // Saved Jobs tracking (localStorage)
  const [savedJobIds, setSavedJobIds] = useState(() => {
    return JSON.parse(localStorage.getItem('savedJobs') || '[]');
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const query = {
        title: keyword,
        location: location,
        jobType: jobType,
        experienceLevel: expLevel
      };
      
      // If candidate is logged in and has profile skills, send candidateId to fetch AI fit scores
      if (user && user.role === 'candidate' && user.profile?.skills?.length > 0) {
        query.candidateId = user._id;
      }

      const data = await api.get('/jobs', query);
      setJobs(data);
    } catch (err) {
      console.error('Error fetching jobs:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [searchParams, user]); // Refetch if searchParams or auth user changes

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (keyword) params.title = keyword;
    if (location) params.location = location;
    if (jobType) params.jobType = jobType;
    if (expLevel) params.experienceLevel = expLevel;
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setKeyword('');
    setLocation('');
    setJobType('');
    setExpLevel('');
    setSearchParams({});
  };

  const toggleSaveJob = (e, jobId) => {
    e.stopPropagation();
    let updated;
    if (savedJobIds.includes(jobId)) {
      updated = savedJobIds.filter(id => id !== jobId);
    } else {
      updated = [...savedJobIds, jobId];
    }
    setSavedJobIds(updated);
    localStorage.setItem('savedJobs', JSON.stringify(updated));
  };

  return (
    <div className="flex-1 w-full max-w-7xl px-6 py-8 flex flex-col items-center">
      
      {/* Search Header banner */}
      <form onSubmit={handleSearchSubmit} className="w-full p-4 rounded-2xl glass-panel grid grid-cols-1 md:grid-cols-4 gap-3 shadow-md mb-8">
        <div className="flex items-center gap-2 px-3 py-2.5 bg-white/40 dark:bg-slate-800/40 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
          <Search size={18} className="text-slate-400 shrink-0" />
          <input 
            type="text" 
            placeholder="Job title or company..." 
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full bg-transparent outline-none text-xs text-slate-800 dark:text-slate-200"
          />
        </div>
        <div className="flex items-center gap-2 px-3 py-2.5 bg-white/40 dark:bg-slate-800/40 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
          <MapPin size={18} className="text-slate-400 shrink-0" />
          <input 
            type="text" 
            placeholder="City, State, or Remote..." 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-transparent outline-none text-xs text-slate-800 dark:text-slate-200"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select 
            value={jobType} 
            onChange={(e) => setJobType(e.target.value)}
            className="bg-white/40 dark:bg-slate-800/40 rounded-xl px-2 py-2.5 border border-slate-200/50 dark:border-slate-700/50 text-xs font-semibold outline-none"
          >
            <option value="">Job Type</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Remote">Remote</option>
            <option value="Internship">Internship</option>
          </select>
          <select 
            value={expLevel} 
            onChange={(e) => setExpLevel(e.target.value)}
            className="bg-white/40 dark:bg-slate-800/40 rounded-xl px-2 py-2.5 border border-slate-200/50 dark:border-slate-700/50 text-xs font-semibold outline-none"
          >
            <option value="">Experience</option>
            <option value="Entry-level">Entry-level</option>
            <option value="Mid-level">Mid-level</option>
            <option value="Senior-level">Senior-level</option>
            <option value="Director/Executive">Director/Exec</option>
          </select>
        </div>
        <button 
          type="submit" 
          className="py-2.5 bg-gradient-to-tr from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white font-bold rounded-xl text-xs"
        >
          Search Jobs
        </button>
      </form>

      <div className="w-full grid grid-cols-1 lg:grid-cols-4 gap-8 items-start text-left">
        
        {/* Filters Sidebar */}
        <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-slate-200/40 dark:border-slate-800/50 pb-2">
            <h3 className="font-heading font-bold text-sm flex items-center gap-1.5">
              <SlidersHorizontal size={16} /> Filters
            </h3>
            <button 
              type="button"
              onClick={handleClearFilters}
              className="text-[10px] font-bold text-primary-500 hover:underline"
            >
              Clear All
            </button>
          </div>

          {/* Job Type Selector */}
          <div className="flex flex-col gap-2.5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Job Type</h4>
            {['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'].map((type) => (
              <label key={type} className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input 
                  type="radio" 
                  name="jobType" 
                  checked={jobType === type}
                  onChange={() => { setJobType(type); setSearchParams({ ...Object.fromEntries(searchParams), jobType: type }); }}
                  className="rounded border-slate-300 dark:border-slate-800 text-primary-600 focus:ring-primary-500"
                />
                <span>{type}</span>
              </label>
            ))}
          </div>

          {/* Experience Level Selector */}
          <div className="flex flex-col gap-2.5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Experience Level</h4>
            {['Entry-level', 'Mid-level', 'Senior-level', 'Director/Executive'].map((level) => (
              <label key={level} className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input 
                  type="radio" 
                  name="expLevel" 
                  checked={expLevel === level}
                  onChange={() => { setExpLevel(level); setSearchParams({ ...Object.fromEntries(searchParams), experienceLevel: level }); }}
                  className="rounded border-slate-300 dark:border-slate-800 text-primary-600 focus:ring-primary-500"
                />
                <span>{level}</span>
              </label>
            ))}
          </div>

          {/* AI Banner Help */}
          {user?.role === 'candidate' && (!user.profile?.skills || user.profile.skills.length === 0) && (
            <div className="p-4 rounded-2xl bg-accent-500/10 border border-accent-500/20 flex flex-col gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-bold text-accent-600 dark:text-accent-400 flex items-center gap-1">
                <Sparkles size={14} /> Resume parsing idle
              </span>
              <p className="text-[11px] leading-relaxed">
                Upload your resume to instantly see an <b>AI Fit Score</b> next to each job.
              </p>
              <button 
                onClick={() => navigate('/upload')}
                className="text-[10px] font-bold text-accent-500 hover:underline text-left"
              >
                Go to Resume upload →
              </button>
            </div>
          )}
        </div>

        {/* Jobs Listings Area */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          
          {loading ? (
            <div className="flex flex-col gap-4 w-full">
              {[1, 2, 3].map(i => (
                <div key={i} className="glass-card p-6 rounded-3xl h-36 shimmer-placeholder animate-pulse-slow" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-10 text-center glass-card rounded-3xl w-full flex flex-col items-center justify-center gap-2">
              <Briefcase size={40} className="text-slate-300" />
              <h3 className="font-heading font-bold text-base mt-2">No Matching Jobs Found</h3>
              <p className="text-xs text-slate-500 max-w-sm">
                Try widening your search terms, modifying filter parameters, or resetting keywords.
              </p>
            </div>
          ) : (
            jobs.map((job) => (
              <div 
                key={job._id}
                onClick={() => navigate(`/jobs/${job._id}`)}
                className="glass-card p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 cursor-pointer relative overflow-hidden group"
              >
                {/* AI Score Glow Accent */}
                {job.matchScore >= 80 && (
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-primary-500 to-accent-500" />
                )}

                {/* Job Metadata details */}
                <div className="flex gap-4">
                  <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0 flex items-center justify-center font-bold text-primary-600 text-lg border border-slate-200/50 dark:border-slate-700/50">
                    {job.companyName.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-500">{job.companyName}</span>
                      <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                      <span className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                    </div>
                    <h3 className="font-heading font-extrabold text-base text-slate-800 dark:text-white group-hover:text-primary-500 transition-colors">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-primary-50 dark:bg-slate-800 text-[10px] text-primary-600 dark:text-primary-400 font-bold">{job.jobType}</span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-accent-50 dark:bg-slate-800 text-[10px] text-accent-600 dark:text-accent-400 font-bold">{job.experienceLevel}</span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-[10px] text-slate-500 dark:text-slate-400 font-bold flex items-center gap-0.5"><DollarSign size={10} /> {job.salary}</span>
                    </div>
                  </div>
                </div>

                {/* Right side: Save button and AI Match Percentage score */}
                <div className="flex items-center gap-4 border-t md:border-t-0 border-slate-100 dark:border-slate-800/60 pt-4 md:pt-0 w-full md:w-auto shrink-0 justify-between md:justify-end">
                  
                  {/* AI Fit Match rating */}
                  {job.matchScore !== undefined && (
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">AI Recommendation</span>
                        <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                          {job.matchScore >= 80 ? 'Highly Compatible' : job.matchScore >= 60 ? 'Good Match' : 'Fair Match'}
                        </span>
                      </div>
                      
                      <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-heading font-black text-sm text-white ${job.matchScore >= 85 ? 'bg-gradient-to-tr from-accent-600 to-green-500' : job.matchScore >= 60 ? 'bg-primary-500' : 'bg-slate-400'}`}>
                        {job.matchScore}%
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => toggleSaveJob(e, job._id)}
                      className={`p-2.5 rounded-xl border transition-colors ${savedJobIds.includes(job._id) ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400'}`}
                      title={savedJobIds.includes(job._id) ? 'Saved' : 'Save Job'}
                    >
                      <Heart size={16} className={savedJobIds.includes(job._id) ? 'fill-current' : ''} />
                    </button>
                    
                    <button 
                      onClick={(e) => { e.stopPropagation(); navigate(`/jobs/${job._id}`); }}
                      className="px-4 py-2.5 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-colors shrink-0"
                    >
                      Apply
                    </button>
                  </div>

                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
