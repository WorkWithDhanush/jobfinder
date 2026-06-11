import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ChatSupport from './components/ChatSupport.jsx';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import ResumeUpload from './pages/ResumeUpload.jsx';
import JobSearch from './pages/JobSearch.jsx';
import JobDetails from './pages/JobDetails.jsx';
import UserDashboard from './pages/UserDashboard.jsx';
import EmployerDashboard from './pages/EmployerDashboard.jsx';

// Protected Route Component for Candidates
const CandidateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-sm">Validating Session...</div>;
  if (!user || user.role !== 'candidate') {
    return <Navigate to="/auth" replace />;
  }
  return children;
};

// Protected Route Component for Employers
const EmployerRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-sm">Validating Session...</div>;
  if (!user || user.role !== 'employer') {
    return <Navigate to="/auth?role=employer" replace />;
  }
  return children;
};

function AppContent() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 flex flex-col items-center">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/jobs" element={<JobSearch />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          
          {/* Candidate Routes */}
          <Route path="/upload" element={
            <CandidateRoute>
              <ResumeUpload />
            </CandidateRoute>
          } />
          <Route path="/dashboard" element={
            <CandidateRoute>
              <UserDashboard />
            </CandidateRoute>
          } />

          {/* Employer Routes */}
          <Route path="/employer-dashboard" element={
            <EmployerRoute>
              <EmployerDashboard />
            </EmployerRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <ChatSupport />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
