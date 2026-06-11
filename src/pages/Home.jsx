import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, Search, Briefcase, Users, Building, ShieldCheck, Star, ArrowRight, Sparkles } from 'lucide-react';
import api from '../services/api.js';

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentJobs = async () => {
      try {
        const data = await api.get('/jobs');
        // Get first 3 jobs
        setRecentJobs(data.slice(0, 3));
      } catch (err) {
        console.error('Error fetching jobs for Home:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?title=${searchQuery}&location=${locationQuery}`);
  };

  const categories = [
    { name: 'Software Development', openJobs: '450+', icon: '💻' },
    { name: 'UI/UX Design', openJobs: '180+', icon: '🎨' },
    { name: 'Data Science & AI', openJobs: '320+', icon: '📊' },
    { name: 'Product Management', openJobs: '140+', icon: '🚀' },
  ];

  const companies = [
    { name: 'Google', rating: '4.8', industry: 'Technology', vacancies: 12 },
    { name: 'Microsoft', rating: '4.7', industry: 'Enterprise Software', vacancies: 8 },
    { name: 'Amazon', rating: '4.5', industry: 'E-commerce', vacancies: 15 },
    { name: 'Meta', rating: '4.6', industry: 'Social Media', vacancies: 5 },
  ];

  return (
    <div className="flex-1 w-full flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full max-w-7xl px-6 py-12 md:py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-6 text-left">
          <div className="inline-flex max-w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-accent-100 dark:bg-accent-950 text-accent-700 dark:text-accent-400 text-xs font-extrabold tracking-wide uppercase animate-pulse">
            <Sparkles size={12} /> AI-Powered Recruiting
          </div>
          <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
            Find Your Dream Job <br />
            with <span className="gradient-text-blue-green font-black">AI Matching</span>
          </h1>
          <p className="text-base md:text-lg text-slate-600 dark:text-slate-400">
            Upload your resume and let our intelligent engine scan your skills, score your ATS compatibility, and connect you with highly compatible jobs instantly.
          </p>
          
          <div className="flex flex-wrap gap-4 mt-2">
            <Link 
              to="/upload" 
              className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white font-bold rounded-xl shadow-lg hover:shadow-primary-500/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Upload size={18} /> Upload Resume Now
            </Link>
            <Link 
              to="/jobs" 
              className="flex items-center gap-2 px-6 py-3.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold rounded-xl shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 hover:scale-105 active:scale-95 transition-all"
            >
              Browse Jobs <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* Hero Vector Illustration */}
        <div className="w-full flex items-center justify-center relative">
          {/* Neon background glows */}
          <div className="absolute top-1/4 left-1/4 w-48 h-48 rounded-full bg-primary-400/20 blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-accent-400/20 blur-3xl animate-pulse-slow" />
          
          <svg viewBox="0 0 500 500" className="w-full max-w-[420px] animate-float relative z-10" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Outer rings */}
            <circle cx="250" cy="250" r="180" stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.3" />
            <circle cx="250" cy="250" r="140" stroke="#22c55e" strokeWidth="2" strokeDasharray="12 4" opacity="0.4" />
            <circle cx="250" cy="250" r="90" stroke="#2563eb" strokeWidth="1" opacity="0.2" />

            {/* Central Node (AI) */}
            <rect x="210" y="210" width="80" height="80" rx="24" fill="url(#aiGlow)" className="shadow-lg" />
            <circle cx="250" cy="250" r="24" fill="#0f172a" />
            <path d="M242 242H258V258H242V242Z" fill="#22c55e" className="animate-spin" style={{ transformOrigin: '250px 250px', animationDuration: '6s' }} />

            {/* Floating nodes (Job Seekers / Employers) */}
            {/* Candidate 1 */}
            <g transform="translate(120, 150)">
              <circle cx="20" cy="20" r="20" fill="url(#candidateGrad)" />
              <path d="M14 24C14 20.7 16.7 18 20 18C23.3 18 26 20.7 26 24" stroke="white" strokeWidth="1.5" />
              <circle cx="20" cy="13" r="3" fill="white" />
              <path d="M-10 15L5 15" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="3 3" />
            </g>

            {/* Candidate 2 */}
            <g transform="translate(320, 310)">
              <circle cx="20" cy="20" r="20" fill="url(#candidateGrad)" />
              <path d="M14 24C14 20.7 16.7 18 20 18C23.3 18 26 20.7 26 24" stroke="white" strokeWidth="1.5" />
              <circle cx="20" cy="13" r="3" fill="white" />
            </g>

            {/* Employer 1 */}
            <g transform="translate(340, 130)">
              <circle cx="24" cy="24" r="24" fill="url(#employerGrad)" />
              <rect x="18" y="16" width="12" height="10" rx="1" fill="white" />
              <path d="M21 16V13H27V16" stroke="white" strokeWidth="1.5" />
              <circle cx="24" cy="31" r="2.5" fill="#0ea5e9" />
            </g>

            {/* Job Node */}
            <g transform="translate(100, 320)">
              <circle cx="16" cy="16" r="16" fill="#0f172a" stroke="#22c55e" strokeWidth="2" />
              <rect x="11" y="11" width="10" height="10" rx="1.5" fill="#22c55e" />
            </g>

            {/* Connecting Rays */}
            <line x1="160" y1="170" x2="210" y2="225" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            <line x1="320" y1="320" x2="280" y2="280" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            <line x1="340" y1="160" x2="290" y2="230" stroke="#3b82f6" strokeWidth="1.5" opacity="0.6" />
            <line x1="132" y1="330" x2="210" y2="270" stroke="#10b981" strokeWidth="1.5" opacity="0.6" />

            {/* Gradient Definitions */}
            <defs>
              <linearGradient id="aiGlow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
              <linearGradient id="candidateGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <linearGradient id="employerGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#059669" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </section>

      {/* Global Search Bar Section */}
      <section className="w-full max-w-5xl px-6 -mt-6 mb-16 relative z-20">
        <form onSubmit={handleSearch} className="w-full p-4 md:p-6 rounded-2xl glass-panel grid grid-cols-1 md:grid-cols-3 gap-4 shadow-xl">
          <div className="flex items-center gap-3 bg-white/40 dark:bg-slate-800/40 rounded-xl px-4 py-3 border border-slate-200/50 dark:border-slate-700/50">
            <Search className="text-slate-400 shrink-0" size={20} />
            <input 
              type="text" 
              placeholder="Job title, keywords, or company..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent outline-none text-sm text-slate-800 dark:text-slate-200"
            />
          </div>
          
          <div className="flex items-center gap-3 bg-white/40 dark:bg-slate-800/40 rounded-xl px-4 py-3 border border-slate-200/50 dark:border-slate-700/50">
            <Building className="text-slate-400 shrink-0" size={20} />
            <input 
              type="text" 
              placeholder="City, state, or 'Remote'..." 
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              className="w-full bg-transparent outline-none text-sm text-slate-800 dark:text-slate-200"
            />
          </div>

          <button 
            type="submit" 
            className="w-full py-3.5 bg-gradient-to-tr from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white font-bold rounded-xl shadow-md transition-all hover:scale-102 flex items-center justify-center gap-2"
          >
            <Search size={18} /> Find Match
          </button>
        </form>
      </section>

      {/* Categories Section */}
      <section className="w-full max-w-7xl px-6 py-12">
        <div className="text-center flex flex-col items-center gap-2 mb-10">
          <h2 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white">Explore Categories</h2>
          <p className="text-sm text-slate-500 max-w-md">Find open vacancies categorized by core industry profiles</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          {categories.map((cat, idx) => (
            <div 
              key={idx} 
              onClick={() => navigate(`/jobs?title=${cat.name}`)}
              className="glass-card p-6 rounded-2xl flex flex-col items-start gap-4 cursor-pointer hover:border-primary-500/30"
            >
              <div className="text-3xl p-3 bg-primary-50 dark:bg-slate-800 rounded-2xl">{cat.icon}</div>
              <div className="text-left">
                <h3 className="font-heading font-bold text-base text-slate-800 dark:text-slate-200">{cat.name}</h3>
                <p className="text-xs text-primary-500 font-semibold mt-1">{cat.openJobs} Active Jobs</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="w-full max-w-7xl px-6 py-12 bg-slate-50/50 dark:bg-slate-900/10 border-y border-slate-100 dark:border-slate-800/40">
        <div className="flex flex-col md:flex-row items-center justify-between mb-10 w-full">
          <div className="text-left flex flex-col gap-1.5">
            <h2 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white">Featured Jobs</h2>
            <p className="text-sm text-slate-500">Discover recent job postings waiting for your application</p>
          </div>
          <Link to="/jobs" className="mt-4 md:mt-0 text-sm font-bold text-primary-500 flex items-center gap-1 hover:gap-2 transition-all">
            See all jobs <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {[1, 2, 3].map(i => (
              <div key={i} className="glass-card p-6 rounded-2xl h-48 shimmer-placeholder" />
            ))}
          </div>
        ) : recentJobs.length === 0 ? (
          <div className="p-8 text-center glass-card rounded-2xl w-full">
            <p className="text-slate-500 text-sm">No job postings found. Register as Employer to post the first job!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {recentJobs.map((job) => (
              <div key={job._id} className="glass-card p-6 rounded-2xl flex flex-col justify-between text-left h-full">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-primary-600 border border-slate-200/50 dark:border-slate-700/50">
                      {job.companyName.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-500">{job.companyName}</h4>
                      <p className="text-xs text-slate-400">{job.location}</p>
                    </div>
                  </div>
                  <h3 className="font-heading font-bold text-base mb-2 text-slate-800 dark:text-slate-100">{job.title}</h3>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    <span className="px-2 py-0.5 rounded bg-primary-50 dark:bg-slate-800 text-[10px] text-primary-600 dark:text-primary-400 font-semibold">{job.jobType}</span>
                    <span className="px-2 py-0.5 rounded bg-accent-50 dark:bg-slate-800 text-[10px] text-accent-600 dark:text-accent-400 font-semibold">{job.experienceLevel}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{job.salary}</span>
                  <button 
                    onClick={() => navigate(`/jobs/${job._id}`)}
                    className="px-3.5 py-1.5 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Top Companies Section */}
      <section className="w-full max-w-7xl px-6 py-16 text-center">
        <div className="flex flex-col items-center gap-2 mb-10">
          <h2 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white">Top Companies</h2>
          <p className="text-sm text-slate-500 max-w-md">Leading organizations partnering with us to recruit AI-selected profiles</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          {companies.map((comp, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center text-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-slate-950 text-white font-black text-sm flex items-center justify-center">
                {comp.name}
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">{comp.name}</h3>
                <span className="inline-flex items-center gap-0.5 text-xs text-yellow-500 font-semibold mt-1">
                  <Star size={12} className="fill-current" /> {comp.rating}
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">{comp.industry}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-primary-50 dark:bg-slate-800 text-[10px] text-primary-600 dark:text-primary-400 font-bold">
                {comp.vacancies} Job Roles
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="w-full max-w-5xl px-6 py-12 mb-12">
        <div className="glass-panel p-8 md:p-12 rounded-3xl relative overflow-hidden text-left shadow-lg">
          <div className="absolute top-0 right-0 p-8 text-7xl font-serif text-primary-500/10 select-none">“</div>
          
          <div className="max-w-2xl relative z-10">
            <span className="text-xs font-bold text-accent-500 uppercase tracking-widest">Success Story</span>
            <h3 className="font-heading text-xl md:text-2xl font-bold mt-2 text-slate-800 dark:text-white">
              "CareerConnect AI completely overhauled my job hunt. The ATS scoring gave me missing skill suggestions, and the very first AI-recommended developer listing I applied to offered me a position!"
            </h3>
            
            <div className="flex items-center gap-3 mt-6">
              <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-800">
                JD
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">Jane Doe</h4>
                <p className="text-xs text-slate-500">React Full Stack Developer at NexusTech</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
