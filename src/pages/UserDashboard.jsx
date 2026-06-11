import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LayoutDashboard, FileText, Briefcase, Heart, Settings, Sparkles, PlusCircle, CheckCircle, Clock, CheckCircle2, Star, UserPlus } from 'lucide-react';
import api from '../services/api.js';

export default function UserDashboard() {
  const { user, updateProfile, reloadProfile } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('applications'); // 'applications' | 'recommendations' | 'builder' | 'saved'
  const [applications, setApplications] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Resume Builder States
  const [builderSkills, setBuilderSkills] = useState('');
  const [builderCerts, setBuilderCerts] = useState('');
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduDegree, setEduDegree] = useState('');
  const [eduField, setEduField] = useState('');
  const [eduStart, setEduStart] = useState('');
  const [eduEnd, setEduEnd] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expPosition, setExpPosition] = useState('');
  const [expStart, setExpStart] = useState('');
  const [expEnd, setExpEnd] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [builderSuccess, setBuilderSuccess] = useState('');

  const loadDashboardData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Load Applications
      const apps = await api.get('/candidates/applications');
      setApplications(apps);

      // 2. Load AI Recommendations
      const recs = await api.get('/candidates/recommendations');
      setRecommendations(recs);

      // 3. Load Saved Jobs (from localStorage + API verification)
      const savedIds = JSON.parse(localStorage.getItem('savedJobs') || '[]');
      if (savedIds.length > 0) {
        const allJobs = await api.get('/jobs');
        // Filter jobs in local storage
        const filtered = allJobs.filter(j => savedIds.includes(j._id));
        
        // Add matchScore if skills are present
        const processedSaved = filtered.map(job => {
          if (user.profile?.skills?.length > 0) {
            // Recalculate match locally
            const candidateReqs = user.profile.skills;
            const jobReqs = job.requirements || [];
            const matches = jobReqs.filter(r => candidateReqs.includes(r.toLowerCase()));
            const score = jobReqs.length > 0 ? Math.round((matches.length / jobReqs.length) * 100) : 0;
            return { ...job, matchScore: score };
          }
          return job;
        });
        setSavedJobs(processedSaved);
      } else {
        setSavedJobs([]);
      }

      // Initialize Resume Builder fields with current user profile if available
      if (user.profile) {
        setBuilderSkills(user.profile.skills?.join(', ') || '');
        setBuilderCerts(user.profile.certifications?.join(', ') || '');
        if (user.profile.education?.[0]) {
          const edu = user.profile.education[0];
          setEduInstitution(edu.institution || '');
          setEduDegree(edu.degree || '');
          setEduField(edu.fieldOfStudy || '');
          setEduStart(edu.startYear || '');
          setEduEnd(edu.endYear || '');
        }
        if (user.profile.experience?.[0]) {
          const exp = user.profile.experience[0];
          setExpCompany(exp.company || '');
          setExpPosition(exp.position || '');
          setExpStart(exp.startDate || '');
          setExpEnd(exp.endDate || '');
          setExpDesc(exp.description || '');
        }
      }
    } catch (err) {
      console.error('Error loading candidate dashboard:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadDashboardData();
  }, [user]);

  const handleBuilderSubmit = async (e) => {
    e.preventDefault();
    setBuilderSuccess('');
    
    const skillsArray = builderSkills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const certsArray = builderCerts.split(',').map(c => c.trim()).filter(Boolean);
    
    const profileData = {
      skills: skillsArray,
      certifications: certsArray,
      education: [{
        institution: eduInstitution,
        degree: eduDegree,
        fieldOfStudy: eduField,
        startYear: eduStart,
        endYear: eduEnd
      }],
      experience: [{
        company: expCompany,
        position: expPosition,
        startDate: expStart,
        endDate: expEnd,
        description: expDesc
      }],
      atsScore: Math.min(65 + Math.round(skillsArray.length * 3), 95), // Heuristic score simulation
      atsSuggestions: ['ATS score updated via builder. Add certifications to improve.'],
      missingSkills: ['kubernetes', 'aws'].filter(s => !skillsArray.includes(s))
    };

    try {
      await updateProfile(profileData);
      setBuilderSuccess('Your AI profile was compiled and saved successfully!');
      setTimeout(() => setBuilderSuccess(''), 4000);
      await loadDashboardData();
    } catch (err) {
      console.error('Error saving profile builder:', err);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Applied': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      'Shortlisted': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
      'Interviewing': 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
      'Offered': 'bg-green-500/10 text-green-500 border-green-500/20',
      'Rejected': 'bg-red-500/10 text-red-500 border-red-500/20',
    };
    return (
      <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider ${styles[status] || styles.Applied}`}>
        {status}
      </span>
    );
  };

  if (!user) {
    return (
      <div className="flex-1 w-full max-w-md px-6 py-20 text-center flex flex-col items-center gap-4">
        <Clock size={48} className="text-primary-500 animate-float" />
        <h3 className="font-heading font-bold text-lg">Unauthorized Access</h3>
        <p className="text-xs text-slate-500">Please sign in as a Candidate to access this dashboard workspace.</p>
        <Link to="/auth" className="px-5 py-2.5 bg-primary-600 text-white font-bold rounded-xl text-xs">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-7xl px-6 py-8 flex flex-col items-start gap-8">
      
      {/* Welcome metadata Header */}
      <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/50 dark:border-slate-800/80 pb-6">
        <div className="text-left flex flex-col gap-1">
          <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">Candidate Space</span>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight m-0">
            Welcome, {user.name} 👋
          </h1>
          <p className="text-xs text-slate-500">Manage resumes, tracking dashboards, and AI recommendations here.</p>
        </div>

        {/* ATS Score quick tag */}
        {user.profile?.atsScore > 0 && (
          <div className="flex items-center gap-3 bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 p-3 rounded-2xl">
            <div className="text-right">
              <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">ATS Score</span>
              <span className="text-xs font-extrabold">{user.profile.atsScore >= 80 ? 'ATS Compatible' : 'Needs Optimization'}</span>
            </div>
            <div className={`h-10 w-10 rounded-xl font-heading font-black text-sm flex items-center justify-center text-white ${user.profile.atsScore >= 80 ? 'bg-accent-500' : 'bg-yellow-500'}`}>
              {user.profile.atsScore}%
            </div>
          </div>
        )}
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-4 gap-8 items-start text-left">
        
        {/* Navigation Sidebar */}
        <div className="p-4 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/80 flex flex-col gap-1">
          <button
            onClick={() => setActiveTab('applications')}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'applications' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <Briefcase size={16} /> Applied Jobs ({applications.length})
          </button>
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'recommendations' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <Sparkles size={16} /> AI Matches ({recommendations.length})
          </button>
          <button
            onClick={() => setActiveTab('builder')}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'builder' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <FileText size={16} /> AI Resume Builder
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${activeTab === 'saved' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <Heart size={16} /> Saved Positions ({savedJobs.length})
          </button>
        </div>

        {/* Dashboard Panels */}
        <div className="lg:col-span-3 w-full">
          
          {loading ? (
            <div className="w-full p-8 rounded-3xl glass-card h-48 shimmer-placeholder animate-pulse-slow" />
          ) : (
            <>
              {/* Applications tab panel */}
              {activeTab === 'applications' && (
                <div className="flex flex-col gap-4">
                  <h3 className="font-heading font-extrabold text-base mb-2">Submitted Applications Tracking</h3>
                  
                  {applications.length === 0 ? (
                    <div className="p-8 text-center glass-card rounded-3xl flex flex-col items-center gap-2">
                      <Briefcase size={32} className="text-slate-300" />
                      <p className="text-xs text-slate-500 mt-2">You haven't submitted any job applications yet.</p>
                      <Link to="/jobs" className="text-xs font-bold text-primary-500 hover:underline">Browse active jobs →</Link>
                    </div>
                  ) : (
                    applications.map((app) => (
                      <div key={app._id} className="glass-card p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-slate-200/40 dark:border-slate-800/40">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-primary-600 border border-slate-200/50 dark:border-slate-700/50">
                            {app.job?.companyName?.substring(0, 2).toUpperCase() || 'JB'}
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-slate-800 dark:text-white">{app.job?.title || 'Job Posting'}</h4>
                            <p className="text-xs text-slate-400">{app.job?.companyName || 'Unknown Company'}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 border-slate-100 dark:border-slate-800/40 pt-4 md:pt-0">
                          <div className="flex flex-col items-end">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Match Rate</span>
                            <span className="text-xs font-extrabold text-accent-500">{app.matchScore || 0}% fit</span>
                          </div>
                          {getStatusBadge(app.status)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* AI Recommendations tab panel */}
              {activeTab === 'recommendations' && (
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-heading font-extrabold text-base">AI Job Matches Matching Your Resume</h3>
                    <span className="text-[10px] font-bold text-slate-400">Match score threshold &gt;= 40%</span>
                  </div>

                  {(!user.profile?.skills || user.profile.skills.length === 0) ? (
                    <div className="p-8 text-center glass-card rounded-3xl flex flex-col items-center gap-2">
                      <Sparkles size={32} className="text-slate-300" />
                      <p className="text-xs text-slate-500 mt-2">Please upload a resume or compile the Resume Builder to compute AI matching lists.</p>
                      <button onClick={() => setActiveTab('builder')} className="px-4 py-2 bg-primary-600 text-white rounded-xl font-bold text-xs mt-2">Go to builder</button>
                    </div>
                  ) : recommendations.length === 0 ? (
                    <div className="p-8 text-center glass-card rounded-3xl flex flex-col items-center gap-2">
                      <Sparkles size={32} className="text-slate-300" />
                      <p className="text-xs text-slate-500">No jobs matching your exact skills were located. Try adding more tech skills in the Resume Builder.</p>
                    </div>
                  ) : (
                    recommendations.map((job) => (
                      <div 
                        key={job._id}
                        onClick={() => navigate(`/jobs/${job._id}`)}
                        className="glass-card p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer hover:border-primary-500/20"
                      >
                        <div>
                          <h4 className="font-bold text-sm text-slate-800 dark:text-white">{job.title}</h4>
                          <span className="text-xs text-slate-400">{job.companyName} • {job.location}</span>
                          <div className="flex gap-1.5 mt-2">
                            {job.matchedSkills?.slice(0, 3).map((s, i) => (
                              <span key={i} className="px-2 py-0.5 rounded bg-green-500/10 text-green-500 text-[9px] font-bold uppercase">{s}</span>
                            ))}
                            {job.missingSkills?.length > 0 && (
                              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 text-[9px] font-bold">+{job.missingSkills.length} missing</span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 border-slate-100 dark:border-slate-800/40 pt-4 md:pt-0">
                          <div className="text-right">
                            <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">AI Score</span>
                            <span className="text-xs font-black text-slate-700 dark:text-slate-300">{job.matchScore}%</span>
                          </div>
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-heading font-black text-sm text-white ${job.matchScore >= 80 ? 'bg-accent-500' : 'bg-primary-500'}`}>
                            {job.matchScore}%
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* AI Resume Builder tab panel */}
              {activeTab === 'builder' && (
                <div className="w-full flex flex-col gap-6">
                  <div className="text-left">
                    <h3 className="font-heading font-extrabold text-base">Heuristic Resume Builder</h3>
                    <p className="text-xs text-slate-500 mt-1">Don't have a document handy? Fill this form to let the AI build your active candidate profile.</p>
                  </div>

                  {builderSuccess && (
                    <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-semibold rounded-xl flex items-center gap-2">
                      <CheckCircle2 size={16} /> {builderSuccess}
                    </div>
                  )}

                  <form onSubmit={handleBuilderSubmit} className="flex flex-col gap-6 w-full">
                    
                    {/* Skills Inputs */}
                    <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-200/40 dark:border-slate-800/50 flex flex-col gap-4">
                      <h4 className="font-heading font-bold text-sm text-primary-500 pl-1 border-b border-slate-200/30 pb-1">💻 Core Skills & Certifications</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Skills (Comma-separated)</label>
                          <input 
                            type="text" 
                            placeholder="react, node.js, python, figma, sql"
                            value={builderSkills}
                            onChange={(e) => setBuilderSkills(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Certifications (Comma-separated)</label>
                          <input 
                            type="text" 
                            placeholder="AWS Developer, Google UX Design, Scrum Master"
                            value={builderCerts}
                            onChange={(e) => setBuilderCerts(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Education Inputs */}
                    <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-200/40 dark:border-slate-800/50 flex flex-col gap-4">
                      <h4 className="font-heading font-bold text-sm text-primary-500 pl-1 border-b border-slate-200/30 pb-1">🎓 Highest Degree Block</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1.5 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500">School/Institution</label>
                          <input 
                            type="text" 
                            placeholder="Harvard University"
                            value={eduInstitution}
                            onChange={(e) => setEduInstitution(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Degree</label>
                          <input 
                            type="text" 
                            placeholder="B.S. / M.S. / B.A."
                            value={eduDegree}
                            onChange={(e) => setEduDegree(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500">Field of Study</label>
                          <input 
                            type="text" 
                            placeholder="Computer Science / Graphic Design"
                            value={eduField}
                            onChange={(e) => setEduField(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-slate-500">Start Year</label>
                            <input 
                              type="text" 
                              placeholder="2018"
                              value={eduStart}
                              onChange={(e) => setEduStart(e.target.value)}
                              className="input-premium text-xs rounded-xl"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-slate-500">End Year</label>
                            <input 
                              type="text" 
                              placeholder="2022"
                              value={eduEnd}
                              onChange={(e) => setEduEnd(e.target.value)}
                              className="input-premium text-xs rounded-xl"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Experience Inputs */}
                    <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-200/40 dark:border-slate-800/50 flex flex-col gap-4">
                      <h4 className="font-heading font-bold text-sm text-primary-500 pl-1 border-b border-slate-200/30 pb-1">💼 Professional Experience</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1.5 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500">Company Name</label>
                          <input 
                            type="text" 
                            placeholder="Tech Innovations LLC"
                            value={expCompany}
                            onChange={(e) => setExpCompany(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Position</label>
                          <input 
                            type="text" 
                            placeholder="Frontend Developer"
                            value={expPosition}
                            onChange={(e) => setExpPosition(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Start Date</label>
                          <input 
                            type="text" 
                            placeholder="2022-06"
                            value={expStart}
                            onChange={(e) => setExpStart(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">End Date</label>
                          <input 
                            type="text" 
                            placeholder="Present"
                            value={expEnd}
                            onChange={(e) => setExpEnd(e.target.value)}
                            className="input-premium text-xs rounded-xl"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 md:col-span-3">
                          <label className="text-xs font-bold text-slate-500">Roles & Duties</label>
                          <textarea 
                            rows={3}
                            placeholder="Built core component structures. Maintained git version trees. Designed layouts."
                            value={expDesc}
                            onChange={(e) => setExpDesc(e.target.value)}
                            className="input-premium text-xs rounded-xl resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-gradient-to-tr from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white font-bold rounded-xl text-xs"
                    >
                      Save Profile & Compile ATS Report
                    </button>
                  </form>
                </div>
              )}

              {/* Saved Positions Tab Panel */}
              {activeTab === 'saved' && (
                <div className="flex flex-col gap-4">
                  <h3 className="font-heading font-extrabold text-base mb-2">Bookmarked Jobs</h3>
                  
                  {savedJobs.length === 0 ? (
                    <div className="p-8 text-center glass-card rounded-3xl flex flex-col items-center gap-2">
                      <Heart size={32} className="text-slate-300 animate-pulse-slow" />
                      <p className="text-xs text-slate-500 mt-2">You haven't bookmarked any jobs yet.</p>
                      <Link to="/jobs" className="text-xs font-bold text-primary-500 hover:underline">Search jobs →</Link>
                    </div>
                  ) : (
                    savedJobs.map((job) => (
                      <div 
                        key={job._id}
                        onClick={() => navigate(`/jobs/${job._id}`)}
                        className="glass-card p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer"
                      >
                        <div>
                          <h4 className="font-bold text-sm text-slate-800 dark:text-white">{job.title}</h4>
                          <span className="text-xs text-slate-400">{job.companyName} • {job.location}</span>
                          <span className="block text-[10px] font-bold text-slate-500 mt-1">{job.salary}</span>
                        </div>
                        
                        <div className="flex items-center gap-4 shrink-0 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 border-slate-100 dark:border-slate-800/40 pt-4 md:pt-0">
                          {job.matchScore !== undefined && (
                            <span className="px-2.5 py-1 rounded-xl bg-accent-500/10 text-accent-500 border border-accent-500/20 text-[10px] font-bold">
                              AI {job.matchScore}% Match
                            </span>
                          )}
                          <button 
                            onClick={(e) => { e.stopPropagation(); navigate(`/jobs/${job._id}`); }}
                            className="px-4 py-2 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl"
                          >
                            View details
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
