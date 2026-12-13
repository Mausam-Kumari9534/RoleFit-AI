import React, { useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  UserPlus, 
  LogIn, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  ShieldCheck, 
  FileCheck2, 
  Target, 
  History, 
  Lock 
} from 'lucide-react';
import Logo from '../components/Logo';

const AuthChoicePage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || '/dashboard';

  // If already authenticated, redirect directly to dashboard or target route
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-[#F0F9FF] flex flex-col justify-between items-center px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      
      {/* Top Header & Logo */}
      <div className="w-full max-w-4xl flex flex-col items-center text-center">
        <Link 
          to="/" 
          className="inline-flex hover:opacity-95 transition-opacity mb-6" 
          aria-label="RoleFit AI Home"
        >
          <Logo size="lg" tagline="Career Intelligence" />
        </Link>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-[#0284C7] border border-sky-200 mb-3">
          <Sparkles className="h-3.5 w-3.5" />
          <span>RoleFit AI Authentication Gateway</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
          Choose How You Would Like to Continue
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#475569] max-w-xl leading-relaxed">
          Select an option below to analyze your resume, unlock AI-driven ATS insights, or access your saved career reports.
        </p>
      </div>

      {/* Main Choice Cards Grid */}
      <div className="w-full max-w-3xl my-8 sm:my-10 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        
        {/* OPTION 1: Sign Up (New User) */}
        <div className="bg-white rounded-2xl border-2 border-[#BAE6FD] hover:border-[#0284C7] shadow-sm hover:shadow-md transition-all duration-200 p-6 sm:p-8 flex flex-col justify-between text-left relative group">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="h-12 w-12 rounded-xl bg-sky-100 text-[#0284C7] flex items-center justify-center shadow-xs">
                <UserPlus className="h-6 w-6" />
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-sky-50 text-[#0284C7] border border-sky-200">
                New Candidate
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
              Sign Up
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
              Create a new account in under 30 seconds with just your name, email, and password.
            </p>

            {/* Feature Bullets */}
            <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
              <div className="flex items-start gap-2.5 text-xs text-[#0F172A]">
                <FileCheck2 className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
                <span>Instant Compatibility Score & ATS scan</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[#0F172A]">
                <Target className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
                <span>Skill gap diagnosis & keyword suggestions</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[#0F172A]">
                <Lock className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
                <span>Secure password storage with bcryptjs</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-2">
            <Link
              to="/signup"
              state={{ from }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369a1] text-white text-sm font-semibold shadow-xs hover:shadow-md transition-all active:scale-[0.99]"
            >
              <span>Create New Account</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* OPTION 2: Login (Existing User) */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 hover:border-[#0284C7] shadow-sm hover:shadow-md transition-all duration-200 p-6 sm:p-8 flex flex-col justify-between text-left relative group">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="h-12 w-12 rounded-xl bg-slate-100 text-[#0F172A] flex items-center justify-center shadow-xs">
                <LogIn className="h-6 w-6" />
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                Existing User
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
              Log In
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
              Already have an account? Sign in with your registered email and password.
            </p>

            {/* Feature Bullets */}
            <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
              <div className="flex items-start gap-2.5 text-xs text-[#0F172A]">
                <History className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Access all past resume analysis reports</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[#0F172A]">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Instant session resumption via secure JWT</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[#0F172A]">
                <Target className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Resume Builder & customized interview questions</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-2">
            <Link
              to="/login"
              state={{ from }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 border-[#0284C7] text-[#0284C7] hover:bg-sky-50 text-sm font-semibold transition-all active:scale-[0.99]"
            >
              <span>Sign In with Password</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

      </div>

      {/* Footer & Back Link */}
      <div className="w-full max-w-3xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#475569] pt-4 border-t border-[#E2E8F0]">
        <Link 
          to="/" 
          className="inline-flex items-center gap-1.5 font-medium text-[#475569] hover:text-[#0284C7] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Homepage</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/#terms" className="hover:underline hover:text-[#0F172A]">Terms of Service</Link>
          <span>•</span>
          <Link to="/#privacy" className="hover:underline hover:text-[#0F172A]">Privacy Policy</Link>
        </div>
      </div>

    </div>
  );
};

export default AuthChoicePage;
