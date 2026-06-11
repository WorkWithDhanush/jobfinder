import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { Sun, Moon, Menu, X, Briefcase, FileUp, User, LogOut, LayoutDashboard, PlusCircle, Search } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  return (
    <nav className="glass-panel sticky top-0 z-50 w-full px-6 py-4 transition-all duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 text-white font-bold text-xl shadow-md transition-transform duration-300 group-hover:rotate-6">
            C
          </div>
          <span className="font-heading text-xl font-bold tracking-tight bg-gradient-to-r from-primary-500 to-accent-600 bg-clip-text text-transparent">
            CareerConnect <span className="text-accent-500 font-extrabold">AI</span>
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/jobs" className="flex items-center gap-1.5 text-sm font-semibold hover:text-primary-500 transition-colors">
            <Search size={16} /> Browse Jobs
          </Link>
          
          {user?.role === 'candidate' && (
            <>
              <Link to="/upload" className="flex items-center gap-1.5 text-sm font-semibold hover:text-primary-500 transition-colors">
                <FileUp size={16} /> Upload Resume
              </Link>
              <Link to="/dashboard" className="flex items-center gap-1.5 text-sm font-semibold hover:text-primary-500 transition-colors">
                <LayoutDashboard size={16} /> Candidate Space
              </Link>
            </>
          )}

          {user?.role === 'employer' && (
            <>
              <Link to="/employer-dashboard" className="flex items-center gap-1.5 text-sm font-semibold hover:text-primary-500 transition-colors">
                <LayoutDashboard size={16} /> Employer Portal
              </Link>
            </>
          )}

          {/* Dark Mode Toggle */}
          <button 
            onClick={toggleTheme} 
            className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-primary-50 dark:hover:bg-slate-800 transition-colors"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-primary-600" />}
          </button>

          {/* User Section */}
          {user ? (
            <div className="flex items-center gap-4 border-l border-slate-200 dark:border-slate-800 pl-4">
              <div className="flex flex-col items-end">
                <span className="text-sm font-bold">{user.name}</span>
                <span className="text-xs text-slate-500 capitalize">{user.role}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center justify-center gap-1 px-4 py-2 text-sm font-bold text-red-500 border border-red-500/20 hover:bg-red-500/10 rounded-xl transition-all"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link 
                to="/auth" 
                className="px-5 py-2.5 text-sm font-bold rounded-xl hover:bg-primary-50 dark:hover:bg-slate-800 transition-colors"
              >
                Sign In
              </Link>
              <Link 
                to="/auth?tab=signup" 
                className="px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 rounded-xl shadow-sm transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button onClick={toggleTheme} className="h-10 w-10 flex items-center justify-center rounded-xl">
            {theme === 'dark' ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-primary-600" />}
          </button>
          <button onClick={() => setIsOpen(!isOpen)} className="h-10 w-10 flex items-center justify-center rounded-xl">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-4 animate-fadeIn">
          <Link 
            to="/jobs" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 px-2 py-1.5 text-base font-semibold"
          >
            <Search size={18} /> Browse Jobs
          </Link>

          {user?.role === 'candidate' && (
            <>
              <Link 
                to="/upload" 
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-2 py-1.5 text-base font-semibold"
              >
                <FileUp size={18} /> Upload Resume
              </Link>
              <Link 
                to="/dashboard" 
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-2 py-1.5 text-base font-semibold"
              >
                <LayoutDashboard size={18} /> Candidate Space
              </Link>
            </>
          )}

          {user?.role === 'employer' && (
            <>
              <Link 
                to="/employer-dashboard" 
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-2 py-1.5 text-base font-semibold"
              >
                <LayoutDashboard size={18} /> Employer Portal
              </Link>
            </>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="px-2">
                  <p className="text-sm font-bold">{user.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 px-4 py-3 font-bold text-red-500 bg-red-500/10 rounded-xl"
                >
                  <LogOut size={18} /> Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link 
                  to="/auth" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center py-3 font-bold rounded-xl border border-slate-300 dark:border-slate-700"
                >
                  Sign In
                </Link>
                <Link 
                  to="/auth?tab=signup" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center py-3 font-bold text-white bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
