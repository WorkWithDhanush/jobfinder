import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Mail, Lock, User, Briefcase, Eye, EyeOff, KeyRound, Sparkles } from 'lucide-react';

export default function Auth() {
  const { login, register, googleSignIn, error: authError } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('candidate'); // 'candidate' or 'employer'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  // Extract initial tab from URL params if present
  useEffect(() => {
    const tab = searchParams.get('tab');
    const roleParam = searchParams.get('role');
    if (tab === 'signup') setIsLogin(false);
    if (roleParam === 'employer') setRole('employer');
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    
    if (!email || !password || (!isLogin && !name)) {
      setValidationError('Please fill in all fields.');
      return;
    }
    
    if (!isLogin && password !== confirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isLogin) {
        const loggedInUser = await login(email, password);
        if (loggedInUser.role === 'employer') {
          navigate('/employer-dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        const registeredUser = await register(name, email, password, role);
        if (role === 'employer') {
          navigate('/employer-dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      console.error('Submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setValidationError('');
    setIsSubmitting(true);
    try {
      // Simulate Google Sign-in payload
      const mockGoogleId = `google_${Math.random().toString(36).substring(2, 11)}`;
      const mockEmail = `${role}_google_user@gmail.com`;
      const mockName = role === 'candidate' ? 'John Developer' : 'HR Manager';
      
      const loggedInUser = await googleSignIn(mockName, mockEmail, mockGoogleId, role);
      if (loggedInUser.role === 'employer') {
        navigate('/employer-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setValidationError(err.message || 'Google Sign-In failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setForgotSuccess('A password reset link has been dispatched to your email address.');
    setTimeout(() => {
      setShowForgotModal(false);
      setForgotSuccess('');
      setForgotEmail('');
    }, 3000);
  };

  return (
    <div className="flex-1 w-full max-w-7xl px-6 py-12 flex items-center justify-center relative">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-primary-400/10 blur-3xl" />
      <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-accent-400/10 blur-3xl" />

      <div className="w-full max-w-md p-8 rounded-3xl glass-panel relative z-10 border border-slate-200/50 dark:border-slate-800/80 shadow-2xl flex flex-col items-center">
        {/* Logo Icon */}
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 text-white font-bold text-2xl shadow-md mb-4 animate-float">
          C
        </div>
        <h2 className="font-heading text-2xl font-extrabold mb-1">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          {isLogin ? 'Log in to connect with AI matching jobs' : 'Register to start finding compatible job offers'}
        </p>

        {/* Tab selection */}
        <div className="w-full grid grid-cols-2 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl mb-6">
          <button 
            type="button"
            onClick={() => { setIsLogin(true); setValidationError(''); }}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${isLogin ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}
          >
            Log In
          </button>
          <button 
            type="button"
            onClick={() => { setIsLogin(false); setValidationError(''); }}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${!isLogin ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}
          >
            Register
          </button>
        </div>

        {/* Role Toggle (Register Only) */}
        {!isLogin && (
          <div className="w-full flex flex-col gap-2 mb-6 text-left">
            <label className="text-xs font-bold text-slate-500">I am registering as a:</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('candidate')}
                className={`py-2 px-3 border rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-all ${role === 'candidate' ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:text-primary-400 font-bold' : 'border-slate-200 dark:border-slate-800 text-slate-400'}`}
              >
                <User size={14} /> Job Seeker
              </button>
              <button
                type="button"
                onClick={() => setRole('employer')}
                className={`py-2 px-3 border rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-all ${role === 'employer' ? 'border-accent-500 bg-accent-500/10 text-accent-600 dark:text-accent-400 font-bold' : 'border-slate-200 dark:border-slate-800 text-slate-400'}`}
              >
                <Briefcase size={14} /> Employer
              </button>
            </div>
          </div>
        )}

        {/* Error message */}
        {(validationError || authError) && (
          <div className="w-full p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold rounded-xl mb-4 text-left animate-fadeIn">
            {validationError || authError}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          
          {/* Name Field (Register only) */}
          {!isLogin && (
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 pl-1">Full Name</label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Enter name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full input-premium pl-10 text-sm"
                  required
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-bold text-slate-500 pl-1">Email Address</label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 text-slate-400" size={16} />
              <input
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full input-premium pl-10 text-sm"
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="flex flex-col gap-1.5 text-left">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-bold text-slate-500">Password</label>
              {isLogin && (
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-[10px] font-bold text-primary-500 hover:text-primary-600 transition-colors"
                >
                  Forgot?
                </button>
              )}
            </div>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 text-slate-400" size={16} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full input-premium pl-10 pr-10 text-sm"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirm Password Field (Register only) */}
          {!isLogin && (
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-xs font-bold text-slate-500 pl-1">Confirm Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 text-slate-400" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full input-premium pl-10 text-sm"
                  required
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-gradient-to-tr from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white font-bold rounded-xl shadow-md disabled:opacity-50 hover:scale-102 transition-all mt-2"
          >
            {isSubmitting ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        {/* Divider */}
        <div className="w-full flex items-center gap-2 my-6">
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Or Continue With</span>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
        </div>

        {/* Google Mock OAuth */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting}
          className="w-full py-3 border border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
        >
          {/* Simple custom Google logo */}
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.6-4.53-4.82-4.53z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          Google Sign-In ({role === 'candidate' ? 'Seeker' : 'Employer'})
        </button>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-6 animate-fadeIn">
          <div className="w-full max-w-sm p-6 rounded-2xl glass-card border border-slate-200 dark:border-slate-800 flex flex-col gap-4 text-left shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-heading font-bold text-lg flex items-center gap-1.5">
                <KeyRound size={18} className="text-primary-500" /> Reset Password
              </h3>
              <button 
                onClick={() => { setShowForgotModal(false); setForgotSuccess(''); }} 
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            
            <p className="text-xs text-slate-500">
              Input your register email address and we will dispatch a reset link.
            </p>

            {forgotSuccess && (
              <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-semibold rounded-xl">
                {forgotSuccess}
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="name@email.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full input-premium text-xs rounded-xl"
                required
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl text-xs"
              >
                Send Reset Link
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
