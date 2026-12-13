import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ArrowLeft, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import Logo from '../components/Logo';

const SignupPage = () => {
  const { user, signup } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const from = location.state?.from?.pathname || location.state?.from || '/dashboard';

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanFullName = fullName.trim();
    const cleanEmail = email.trim();

    // 1. Validate all fields
    if (!cleanFullName || !cleanEmail || !password) {
      setError('Please fill in all fields (Full Name, Email Address, and Password).');
      return;
    }

    if (cleanFullName.length < 2) {
      setError('Full name must be at least 2 characters long.');
      return;
    }

    // 2. Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    // 3. Validate password length (min 8 characters)
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await signup(cleanFullName, cleanEmail, password);
      if (result && result.success) {
        setSuccessMsg('Account created successfully! Redirecting...');
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 300);
      } else {
        setError(result?.message || 'Failed to create account. Please try again.');
      }
    } catch (err) {
      console.error('[Signup Error]:', err);
      let msg = 'Failed to create account. Please try again.';
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        msg = 'Connection to the authentication server timed out. Please retry in a few moments.';
      } else if (!err.response) {
        msg = 'Unable to reach the server. Please check your internet connection.';
      } else if (err.response.status === 400) {
        msg = err.response.data?.message || 'An account with this email address already exists.';
      } else if (err.response.status === 503) {
        msg = 'RoleFit AI server is waking up. Please wait a moment and try again.';
      } else if (err.response.data?.message) {
        msg = err.response.data.message;
      }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F9FF] flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="w-full max-w-md">
        
        {/* Brand Logo Header */}
        <div className="flex justify-center mb-8">
          <Link to="/" className="inline-flex hover:opacity-95 transition-opacity" aria-label="RoleFit AI Home">
            <Logo size="lg" tagline="Career Intelligence" />
          </Link>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-8 sm:p-10 text-left">
          
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-[#0284C7] border border-sky-100">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Step 1: Create Account</span>
            </div>
            <Link 
              to="/auth" 
              className="text-xs font-medium text-slate-500 hover:text-[#0284C7] inline-flex items-center gap-1"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Options</span>
            </Link>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Create Your Account
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 mb-6 leading-relaxed">
            Enter your details below to get instant access to your AI resume analysis workspace.
          </p>

          {/* Success Notification */}
          {successMsg && (
            <div role="status" className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs sm:text-sm flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Error Notification */}
          {error && (
            <div role="alert" className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1 leading-normal">{error}</div>
            </div>
          )}

          {/* Signup Form: Only Full Name, Email Address, Password */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* 1. Full Name */}
            <div>
              <label 
                htmlFor="signup-name" 
                className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[#0F172A] text-sm shadow-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-[#0284C7] transition-all"
                />
              </div>
            </div>

            {/* 2. Email Address */}
            <div>
              <label 
                htmlFor="signup-email" 
                className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[#0F172A] text-sm shadow-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-[#0284C7] transition-all"
                />
              </div>
            </div>

            {/* 3. Password with Show/Hide toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label 
                  htmlFor="signup-password" 
                  className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider"
                >
                  Password
                </label>
                <span className="text-[11px] text-slate-400 font-medium">Min 8 characters</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 bg-white text-[#0F172A] text-sm shadow-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-[#0284C7] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Create Account Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full !mt-5 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369a1] text-white text-sm font-semibold shadow-xs hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Link: Already have an account? Login */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center text-sm text-[#475569]">
            Already have an account?{' '}
            <Link 
              to="/login" 
              state={{ from }}
              className="font-semibold text-[#0284C7] hover:underline"
            >
              Login
            </Link>
          </div>
        </div>

        {/* Footer legal links */}
        <div className="mt-8 text-center text-xs text-[#475569] space-x-4">
          <span>By creating an account, you agree to RoleFit AI's</span>
          <br className="sm:hidden" />
          <Link to="/#terms" className="underline hover:text-[#0F172A]">Terms of Service</Link>
          <span>•</span>
          <Link to="/#privacy" className="underline hover:text-[#0F172A]">Privacy Policy</Link>
        </div>

      </div>
    </div>
  );
};

export default SignupPage;
