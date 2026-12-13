import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import AnalyzePage from './pages/AnalyzePage';
import AnalysisResultsPage from './pages/AnalysisResultsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AuthChoicePage from './pages/AuthChoicePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ResumeBuilderPage from './pages/ResumeBuilderPage';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { Loader2 } from 'lucide-react';
import Logo from './components/Logo';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#F0F9FF] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Logo size="lg" showTagline={false} />
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <Loader2 className="h-4 w-4 text-[#0284C7] animate-spin" />
            <span>Loading RoleFit AI workspace...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  // If already authenticated, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // If auth status is being actively checked AND a local token exists (verifying previous session),
  // display a brief loading state. If there is no stored token, unauthenticated users see the auth form immediately.
  const hasStoredToken = Boolean(localStorage.getItem('token'));
  if (loading && hasStoredToken) {
    return (
      <div className="flex min-h-screen bg-[#F0F9FF] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Logo size="lg" showTagline={false} />
          <Loader2 className="h-5 w-5 text-[#0284C7] animate-spin" />
        </div>
      </div>
    );
  }

  return children;
};

function AppContent() {
  return (
    <div className="min-h-screen bg-[#F0F9FF] text-[#0F172A] font-sans flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route 
            path="/auth" 
            element={
              <PublicOnlyRoute>
                <AuthChoicePage />
              </PublicOnlyRoute>
            } 
          />
          <Route path="/get-started" element={<Navigate to="/auth" replace />} />
          <Route 
            path="/login" 
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            } 
          />
          <Route 
            path="/signup" 
            element={
              <PublicOnlyRoute>
                <SignupPage />
              </PublicOnlyRoute>
            } 
          />
          <Route 
            path="/forgot-password" 
            element={
              <PublicOnlyRoute>
                <ForgotPasswordPage />
              </PublicOnlyRoute>
            } 
          />
          <Route 
            path="/reset-password/:token" 
            element={
              <PublicOnlyRoute>
                <ResetPasswordPage />
              </PublicOnlyRoute>
            } 
          />

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/analyze" 
            element={
              <ProtectedRoute>
                <AnalyzePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/analysis/:id" 
            element={
              <ProtectedRoute>
                <AnalysisResultsPage />
              </ProtectedRoute>
            } 
          />

          {/* Preserved Resume Builder */}
          <Route 
            path="/resume-builder" 
            element={
              <ProtectedRoute>
                <ResumeBuilderPage />
              </ProtectedRoute>
            } 
          />

          {/* Legacy route redirects */}
          <Route path="/workspace" element={<Navigate to="/dashboard" replace />} />
          <Route path="/upload" element={<Navigate to="/analyze" replace />} />
          <Route path="/results" element={<Navigate to="/dashboard" replace />} />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
