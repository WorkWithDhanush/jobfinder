import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LayoutDashboard, PlusCircle, Users, BarChart3, CheckCircle, XCircle, FileText, ArrowRight, Download, Calendar, Briefcase } from 'lucide-react';
import api from '../services/api.js';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('applicants'); // 'applicants' | 'post-job' | 'my-jobs' | 'analytics'
  const [postedJobs, setPostedJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Job Poster Form States
  const [jobTitle, setJobTitle] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [jobLoc, setJobLoc] = useState('');
  const [jobSal, setJobSal] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [jobExp, setJobExp] = useState('Mid-level');
  const [jobReqs, setJobReqs] = useState('');
  
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  const loadEmployerData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Get jobs posted by this employer
      const allJobs = await api.get('/jobs');
      const filteredJobs = allJobs.filter(j => j.postedBy?.toString() === user._id.toString() || j.postedBy === user._id);
      setPostedJobs(filteredJobs);

      // 2. Get applicants for these jobs
      const apps = await api.get('/candidates/employer/applicants');
      setApplicants(apps);
    } catch (err) {
      console.error('Error loading employer workspace:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadEmployerData();
  }, [user]);

  const handlePostJob = async (e) => {
    e.preventDefault();
    setFormSuccess('');
    setFormError('');

    if (!jobTitle || !jobDesc || !jobLoc || !jobSal || !jobReqs) {
      setFormError('Please fill in all fields.');
      return;
    }

    try {
      await api.post('/jobs', {
        title: jobTitle,
        description: jobDesc,
        location: jobLoc,
        salary: jobSal,
        jobType: jobType,
        experienceLevel: jobExp,
        requirements: jobReqs,
        companyName: user.company?.name || 'Company LLC'
      });

      setFormSuccess('Job posting published successfully!');
      
      // Clear fields
      setJobTitle('');
      setJobDesc('');
      setJobLoc('');
      setJobSal('');
      setJobReqs('');
      
      await loadEmployerData();
      
      setTimeout(() => {
        setFormSuccess('');
        setActiveTab('my-jobs');
      }, 2000);

    } catch (err) {
      setFormError(err.message || 'Failed to post job listing.');
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await api.put('/candidates/employer/change-status', { applicationId, status: newStatus });
      await loadEmployerData();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to remove this job posting? This action is irreversible.')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      await loadEmployerData();
    } catch (err) {
      console.error('Error deleting job:', err);
    }
  };

  // Helper to fetch matching color tags
  const getMatchScoreColor = (score) => {
    if (score >= 80) return 'text-green-500 bg-green-500/10 border-green-500/20';
    if (score >= 60) return 'text-primary-500 bg-primary-500/10 border-primary-500/20';
    return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
  };

  if (!user || user.role !== 'employer') {
    return (
      <div className="flex-1 w-full max-w-md px-6 py-20 text-center flex flex-col items-center gap-4">
        <XCircle size={48} className="text-red-500" />
        <h3 className="font-heading font-bold text-lg">Access Denied</h3>
        <p className="text-xs text-slate-500">Please sign in with an Employer profile to view this dashboard portal.</p>
        <Link to="/auth?role=employer" className="px-5 py-2.5 bg-primary-600 text-white font-bold rounded-xl text-xs">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-7xl px-6 py-8 flex flex-col items-start gap-8">
      
      {/* Header Section */}
      <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/50 dark:border-slate-800/80 pb-6">
        <div className="text-left flex flex-col gap-1">
          <span className="text-xs font-bold text-accent-500 uppercase tracking-widest">Employer Portal</span>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight m-0">
            Welcome, {user.name} 👋
          </h1>
          <p className="text-xs text-slate-500">Manage candidate match analytics, publish vacancies, and review resumes.</p>
        </div>

        <button 
          onClick={() => setActiveTab('post-job')}
          className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white font-bold rounded-xl text-xs shadow-md transition-all hover:scale-102 flex items-center gap-1.5"
        >
          <PlusCircle size={16} /> Post a Job
        </button>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-4 gap-8 items-start text-left">
        
        {/* Navigation Sidebar */}
        <div className="p-4 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-1">
          <button
            onClick={() => setActiveTab('applicants')}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'applicants' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <Users size={16} /> Review Applicants ({applicants.length})
          </button>
          <button
            onClick={() => setActiveTab('my-jobs')}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'my-jobs' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <Briefcase size={16} /> Published Jobs ({postedJobs.length})
          </button>
          <button
            onClick={() => setActiveTab('post-job')}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'post-job' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <PlusCircle size={16} /> Publish Vacancy
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'analytics' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <BarChart3 size={16} /> Match Analytics
          </button>
        </div>

        {/* Workspace Tab Views */}
        <div className="lg:col-span-3 w-full">
          
          {loading ? (
            <div className="w-full p-8 rounded-3xl glass-card h-48 shimmer-placeholder animate-pulse-slow" />
          ) : (
            <>
              {/* Applicants Space */}
              {activeTab === 'applicants' && (
                <div className="flex flex-col gap-4">
                  <h3 className="font-heading font-extrabold text-base mb-2">Applicants & AI Scoring Matrix</h3>
                  
                  {applicants.length === 0 ? (
                    <div className="p-8 text-center glass-card rounded-3xl flex flex-col items-center gap-2">
                      <Users size={32} className="text-slate-300" />
                      <p className="text-xs text-slate-500">No candidates have applied to your job postings yet.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {applicants.map((app) => (
                        <div key={app._id} className="glass-card p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 flex flex-col gap-4">
                          
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Candidate Profile</span>
                              <h4 className="font-bold text-base text-slate-800 dark:text-white">{app.applicant?.name || 'Applicant'}</h4>
                              <p className="text-xs text-slate-500 font-semibold">{app.applicant?.email}</p>
                            </div>

                            {/* Scoring indicators */}
                            <div className="flex items-center gap-2">
                              <div className="text-right">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">AI Recommendation</span>
                                <span className="text-[11px] font-bold text-slate-500">Score Rating Match</span>
                              </div>
                              <span className={`px-3 py-1.5 rounded-xl border text-sm font-black ${getMatchScoreColor(app.matchScore)}`}>
                                {app.matchScore}% Fit
                              </span>
                            </div>
                          </div>

                          {/* App core facts */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-y border-slate-100 dark:border-slate-800/60 py-3 text-xs text-slate-500 leading-relaxed">
                            <div>
                              <p>Applied to: <span className="font-bold text-slate-700 dark:text-slate-300">{app.job?.title || 'Job Posting'}</span></p>
                              <p className="mt-1">Date: <span className="font-semibold">{new Date(app.appliedAt).toLocaleDateString()}</span></p>
                            </div>
                            <div>
                              <p>Matched skills: <span className="font-semibold text-green-500">{app.skillsAnalyzed?.matchedSkills?.join(', ') || 'None'}</span></p>
                              {app.skillsAnalyzed?.missingSkills?.length > 0 && (
                                <p className="mt-1">Missing skills: <span className="font-semibold text-slate-400">{app.skillsAnalyzed.missingSkills.join(', ')}</span></p>
                              )}
                            </div>
                          </div>

                          {/* Action controls */}
                          <div className="flex justify-between items-center flex-wrap gap-3">
                            <div>
                              {app.resumeUrl ? (
                                <a 
                                  href={`http://localhost:5000${app.resumeUrl}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 text-xs font-bold text-primary-500 hover:underline"
                                >
                                  <Download size={14} /> Download CV / Resume
                                </a>
                              ) : (
                                <span className="text-xs text-slate-400 italic">No resume file uploaded.</span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {app.status === 'Applied' ? (
                                <>
                                  <button
                                    onClick={() => handleStatusChange(app._id, 'Rejected')}
                                    className="px-3.5 py-1.5 text-xs font-bold text-red-500 border border-red-500/20 hover:bg-red-500/5 rounded-xl transition-all"
                                  >
                                    Decline
                                  </button>
                                  <button
                                    onClick={() => handleStatusChange(app._id, 'Shortlisted')}
                                    className="px-4 py-1.5 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-all"
                                  >
                                    Shortlist Seeker
                                  </button>
                                </>
                              ) : (
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="text-slate-400 font-semibold">Status:</span>
                                  <span className="px-2.5 py-0.5 rounded-lg font-bold border border-primary-500/20 bg-primary-500/10 text-primary-600 dark:text-primary-400">
                                    {app.status}
                                  </span>
                                  <button 
                                    onClick={() => handleStatusChange(app._id, 'Applied')}
                                    className="text-[10px] text-slate-400 hover:text-slate-600 hover:underline pl-1"
                                  >
                                    Reset
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Published Jobs list */}
              {activeTab === 'my-jobs' && (
                <div className="flex flex-col gap-4">
                  <h3 className="font-heading font-extrabold text-base mb-2">My Published Vacancies</h3>
                  
                  {postedJobs.length === 0 ? (
                    <div className="p-8 text-center glass-card rounded-3xl flex flex-col items-center gap-2">
                      <Briefcase size={32} className="text-slate-300" />
                      <p className="text-xs text-slate-500 mt-1">You haven't posted any jobs yet.</p>
                      <button onClick={() => setActiveTab('post-job')} className="px-4 py-2 bg-primary-600 text-white rounded-xl font-bold text-xs mt-2">Publish Job</button>
                    </div>
                  ) : (
                    postedJobs.map((job) => (
                      <div key={job._id} className="glass-card p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="text-left flex flex-col gap-1">
                          <h4 className="font-bold text-base text-slate-800 dark:text-white">{job.title}</h4>
                          <span className="text-xs text-slate-400 font-semibold">{job.location} • {job.jobType} • {job.salary}</span>
                          <span className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-wide">
                            {job.requirements?.slice(0, 4).join(', ')}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3 shrink-0 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 border-slate-100 dark:border-slate-800/40 pt-4 md:pt-0">
                          <button 
                            onClick={() => navigate(`/jobs/${job._id}`)}
                            className="px-3.5 py-2 text-xs font-bold border border-slate-200 dark:border-slate-700/60 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            View details
                          </button>
                          <button 
                            onClick={() => handleDeleteJob(job._id)}
                            className="px-3.5 py-2 text-xs font-bold text-red-500 border border-red-500/25 hover:bg-red-500/10 rounded-xl"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Publish Vacancy form */}
              {activeTab === 'post-job' && (
                <div className="flex flex-col gap-6">
                  <div className="text-left">
                    <h3 className="font-heading font-extrabold text-base">Post a New Job Vacancy</h3>
                    <p className="text-xs text-slate-500">Provide job characteristics to let the AI matching engine map compatible candidates.</p>
                  </div>

                  {formSuccess && (
                    <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-semibold rounded-xl">
                      {formSuccess}
                    </div>
                  )}

                  {formError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold rounded-xl">
                      {formError}
                    </div>
                  )}

                  <form onSubmit={handlePostJob} className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Job Title</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Senior Frontend Developer"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          className="input-premium text-xs rounded-xl"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Location</label>
                        <input 
                          type="text" 
                          placeholder="e.g. San Francisco, CA or 'Remote'"
                          value={jobLoc}
                          onChange={(e) => setJobLoc(e.target.value)}
                          className="input-premium text-xs rounded-xl"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-500">Salary Range</label>
                        <input 
                          type="text" 
                          placeholder="e.g. $100k - $120k"
                          value={jobSal}
                          onChange={(e) => setJobSal(e.target.value)}
                          className="input-premium text-xs rounded-xl"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Job Type</label>
                          <select 
                            value={jobType} 
                            onChange={(e) => setJobType(e.target.value)}
                            className="input-premium text-xs rounded-xl outline-none"
                          >
                            <option>Full-time</option>
                            <option>Part-time</option>
                            <option>Contract</option>
                            <option>Remote</option>
                            <option>Internship</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Experience Level</label>
                          <select 
                            value={jobExp} 
                            onChange={(e) => setJobExp(e.target.value)}
                            className="input-premium text-xs rounded-xl outline-none"
                          >
                            <option>Entry-level</option>
                            <option>Mid-level</option>
                            <option>Senior-level</option>
                            <option>Director/Executive</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500">Required Skills (Comma-separated)</label>
                      <input 
                        type="text" 
                        placeholder="react, javascript, tailwind css, node.js, aws"
                        value={jobReqs}
                        onChange={(e) => setJobReqs(e.target.value)}
                        className="input-premium text-xs rounded-xl"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500">Detailed Job Description</label>
                      <textarea 
                        rows={4}
                        placeholder="Detail the duties, product tech stacks, and team workflows..."
                        value={jobDesc}
                        onChange={(e) => setJobDesc(e.target.value)}
                        className="input-premium text-xs rounded-xl resize-none"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-gradient-to-tr from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white font-bold rounded-xl text-xs mt-2"
                    >
                      Publish Job Posting
                    </button>
                  </form>
                </div>
              )}

              {/* Match Analytics View */}
              {activeTab === 'analytics' && (
                <div className="flex flex-col gap-6">
                  <h3 className="font-heading font-extrabold text-base mb-2">Talent Analytics Matrix</h3>
                  
                  {/* Grid card stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-center">
                    <div className="p-6 rounded-2xl glass-card border border-slate-200/40 dark:border-slate-800/40">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Active Postings</span>
                      <span className="font-heading font-black text-2xl mt-1 block">{postedJobs.length}</span>
                    </div>
                    <div className="p-6 rounded-2xl glass-card border border-slate-200/40 dark:border-slate-800/40">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total Applications</span>
                      <span className="font-heading font-black text-2xl mt-1 block">{applicants.length}</span>
                    </div>
                    <div className="p-6 rounded-2xl glass-card border border-slate-200/40 dark:border-slate-800/40">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Average Candidate Match</span>
                      <span className="font-heading font-black text-2xl mt-1 block text-accent-500">
                        {applicants.length > 0 ? `${Math.round(applicants.reduce((tot, ap) => tot + ap.matchScore, 0) / applicants.length)}%` : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Hand-coded interactive SVG Chart */}
                  <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-4">
                    <h4 className="font-heading font-bold text-sm text-slate-800 dark:text-white border-b border-slate-200/40 pb-2">
                      Applications Velocity Chart
                    </h4>
                    
                    <div className="w-full h-48 flex items-end justify-between px-6 pt-4 relative">
                      {/* Grid lines */}
                      <div className="absolute inset-0 flex flex-col justify-between py-4 pointer-events-none opacity-20 dark:opacity-10">
                        <div className="w-full border-t border-slate-400" />
                        <div className="w-full border-t border-slate-400" />
                        <div className="w-full border-t border-slate-400" />
                        <div className="w-full border-t border-slate-400" />
                      </div>

                      {/* Custom SVG line representing application flows */}
                      <svg viewBox="0 0 400 120" className="absolute inset-x-0 bottom-10 w-full h-24 overflow-visible">
                        <path 
                          d="M 0 100 Q 80 50 160 80 T 320 20 T 400 30" 
                          fill="none" 
                          stroke="url(#chartGrad)" 
                          strokeWidth="3.5" 
                          strokeLinecap="round"
                          className="animate-shimmer"
                        />
                        <defs>
                          <linearGradient id="chartGrad" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#0ea5e9" />
                            <stop offset="100%" stopColor="#22c55e" />
                          </linearGradient>
                        </defs>
                      </svg>

                      {/* Months labels */}
                      <div className="absolute bottom-2 inset-x-0 flex justify-between px-6 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        <span>Jan</span>
                        <span>Feb</span>
                        <span>Mar</span>
                        <span>Apr</span>
                        <span>May</span>
                        <span>Jun</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
