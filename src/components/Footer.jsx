import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800/80 px-6 py-10 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 text-white font-bold text-lg">
              C
            </div>
            <span className="font-heading text-lg font-bold tracking-tight text-white">
              CareerConnect <span className="text-accent-500">AI</span>
            </span>
          </div>
          <p className="text-sm text-slate-400">
            Empowering careers and streamlining candidate matching with advanced heuristics and intelligent parser engines.
          </p>
          <div className="flex items-center gap-3">
            <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-primary-500 hover:text-white transition-colors">
              <Twitter size={16} />
            </a>
            <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-primary-500 hover:text-white transition-colors">
              <Linkedin size={16} />
            </a>
            <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-primary-500 hover:text-white transition-colors">
              <Github size={16} />
            </a>
          </div>
        </div>

        {/* Column 2 */}
        <div>
          <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-4">For Candidates</h4>
          <ul className="flex flex-col gap-2.5 text-sm text-slate-400">
            <li><Link to="/jobs" className="hover:text-primary-400 transition-colors">Browse Jobs</Link></li>
            <li><Link to="/upload" className="hover:text-primary-400 transition-colors">Upload Resume</Link></li>
            <li><Link to="/dashboard" className="hover:text-primary-400 transition-colors">AI Job Matches</Link></li>
            <li><a href="#" className="hover:text-primary-400 transition-colors">ATS Optimization</a></li>
          </ul>
        </div>

        {/* Column 3 */}
        <div>
          <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-4">For Employers</h4>
          <ul className="flex flex-col gap-2.5 text-sm text-slate-400">
            <li><Link to="/auth?tab=signup&role=employer" className="hover:text-accent-400 transition-colors">Post a Job</Link></li>
            <li><Link to="/employer-dashboard" className="hover:text-accent-400 transition-colors">Talent Dashboard</Link></li>
            <li><a href="#" className="hover:text-accent-400 transition-colors">AI Applicant Screening</a></li>
            <li><a href="#" className="hover:text-accent-400 transition-colors">Enterprise Portal</a></li>
          </ul>
        </div>

        {/* Column 4 */}
        <div>
          <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-4">Resources</h4>
          <ul className="flex flex-col gap-2.5 text-sm text-slate-400">
            <li><a href="#" className="hover:text-primary-400 transition-colors">Help & Support</a></li>
            <li><a href="#" className="hover:text-primary-400 transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-primary-400 transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-primary-400 transition-colors">AI Processing Rules</a></li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl border-t border-slate-800/80 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
        <p>© 2026 CareerConnect AI. All rights reserved.</p>
        <p className="flex items-center gap-1">
          Made with <Heart size={12} className="text-red-500 fill-current" /> by Advanced Agentic Coding
        </p>
      </div>
    </footer>
  );
}
