import React, { useState, useEffect } from 'react';
import { 
  Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, ArrowLeft, 
  CheckSquare, Sparkles, Loader2, KeyRound, ShieldCheck, AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthScreenProps {
  onLoginSuccess: (user: { email: string; name: string }) => void;
  addToast: (message: string, type: 'success' | 'info' | 'error' | 'delete') => void;
}

export interface UserAccount {
  email: string;
  name: string;
  passwordHash: string;
  avatarColor: string;
}

export default function AuthScreen({ onLoginSuccess, addToast }: AuthScreenProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Form errors
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [generalError, setGeneralError] = useState('');

  // Password strength checker helper
  const [pwdStrength, setPwdStrength] = useState({ score: 0, text: 'No Password', color: 'bg-slate-200' });

  // Security questions / mock state
  const [securityCodeSent, setSecurityCodeSent] = useState(false);
  const [enteredResetCode, setEnteredResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Fetch registered users database from localStorage
  const getRegisteredUsers = (): UserAccount[] => {
    try {
      const stored = localStorage.getItem('todo_registered_users');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const saveRegisteredUsers = (users: UserAccount[]) => {
    localStorage.setItem('todo_registered_users', JSON.stringify(users));
  };

  // Helper validation scripts
  const validateEmail = (val: string) => {
    setEmail(val);
    if (!val) {
      setEmailError('Email address is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val)) {
      setEmailError('Please enter a valid email format');
      return false;
    }
    setEmailError('');
    return true;
  };

  // Calculate password strength dynamically as you type
  useEffect(() => {
    if (!password) {
      setPwdStrength({ score: 0, text: 'No Password', color: 'bg-slate-200 text-slate-500' });
      return;
    }

    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    let text = 'Weak';
    let color = 'bg-rose-500';
    if (score === 2) {
      text = 'Fair';
      color = 'bg-amber-500';
    } else if (score === 3) {
      text = 'Good';
      color = 'bg-sage-400';
    } else if (score >= 4) {
      text = 'Excellent Strength';
      color = 'bg-sage-600';
    }

    setPwdStrength({ score, text, color });
  }, [password]);

  // Auth Submit Handlers
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateEmail(email)) {
      addToast('Please correct form errors before logging in.', 'error');
      return;
    }

    if (!password) {
      setPasswordError('Password can not be blank.');
      return;
    }

    setIsLoading(true);

    // Simulate database lookup latency for awesome loading experiences
    setTimeout(() => {
      const users = getRegisteredUsers();
      const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (!matched || matched.passwordHash !== password) {
        setIsLoading(false);
        setGeneralError('Incorrect email or password credential.');
        addToast('Login unsuccessful. Invalid accounts combination.', 'error');
        return;
      }

      // Store logged-in session in localStorage
      localStorage.setItem('todo_current_user_email', matched.email);
      localStorage.setItem('todo_current_user_name', matched.name);
      localStorage.setItem('todo_remember_session', rememberMe ? 'true' : 'false');

      setIsLoading(false);
      addToast(`Welcome back, ${matched.name}! ✨`, 'success');
      onLoginSuccess({ email: matched.email, name: matched.name });
    }, 1200);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!name.trim()) {
      setGeneralError('Please enter your full name identifier.');
      return;
    }

    if (!validateEmail(email)) {
      addToast('Please input a valid email.', 'error');
      return;
    }

    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      addToast('Password too short.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      setGeneralError('Passwords do not match.');
      addToast('Passwords do not match.', 'error');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const users = getRegisteredUsers();
      const alreadyExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());

      if (alreadyExists) {
        setIsLoading(false);
        setGeneralError('This email is already registered.');
        addToast('Registration error: Email already registered.', 'error');
        return;
      }

      // Random elegant avatar color choice
      const colors = ['bg-sage-600', 'bg-forest-600', 'bg-emerald-600', 'bg-teal-600', 'bg-slate-600'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      const newUser: UserAccount = {
        email: email.toLowerCase(),
        name: name.trim(),
        passwordHash: password,
        avatarColor: randomColor
      };

      users.push(newUser);
      saveRegisteredUsers(users);

      // Log in automatically by writing session markers
      localStorage.setItem('todo_current_user_email', newUser.email);
      localStorage.setItem('todo_current_user_name', newUser.name);
      localStorage.setItem('todo_remember_session', rememberMe ? 'true' : 'false');

      setIsLoading(false);
      addToast(`Account created for ${newUser.name}! Happy task planning.`, 'success');
      onLoginSuccess({ email: newUser.email, name: newUser.name });
    }, 1300);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateEmail(email)) {
      return;
    }

    const users = getRegisteredUsers();
    const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!matched) {
      setGeneralError('No account is registered under that email.');
      addToast('Recovery error: Email not found.', 'error');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setSecurityCodeSent(true);
      addToast('Verification code dispatched to your simulated inbox! Check code.', 'success');
    }, 1200);
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (enteredResetCode !== '1234') {
      setGeneralError('Incorrect verification security code. (Enter sandbox code: 1234)');
      addToast('Invalid verification code.', 'error');
      return;
    }

    if (newPassword.length < 6) {
      setGeneralError('New password must contain at least 6 characters.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const users = getRegisteredUsers();
      const updated = users.map(u => {
        if (u.email.toLowerCase() === email.toLowerCase()) {
          return { ...u, passwordHash: newPassword };
        }
        return u;
      });

      saveRegisteredUsers(updated);
      setIsLoading(false);
      addToast('Password matched and updated successfully! Log in now.', 'success');
      
      // Auto transition to login page
      setAuthMode('login');
      setPassword(newPassword);
      setSecurityCodeSent(false);
      setEnteredResetCode('');
      setNewPassword('');
    }, 1200);
  };

  // Seed default demo user account so it's ready out of the box!
  useEffect(() => {
    const users = getRegisteredUsers();
    if (users.length === 0) {
      const demoUsers: UserAccount[] = [
        {
          email: 'admin@demo.com',
          name: 'Productive Planner',
          passwordHash: 'admin123',
          avatarColor: 'bg-sage-600'
        },
        {
          email: 'demo@example.com',
          name: 'Sage Manager',
          passwordHash: 'planner123',
          avatarColor: 'bg-forest-600'
        }
      ];
      saveRegisteredUsers(demoUsers);
    }
  }, []);

  return (
    <div id="auth-root" className="min-h-screen w-full flex items-center justify-center bg-cream-50 py-10 px-4 md:px-8 transition-colors duration-500">
      
      {/* Decorative backdrop blobs fitting the sage palette */}
      <div className="absolute inset-0 -z-10 overflow-hidden" id="auth-ambient-blobs">
        <div className="absolute top-10 left-10 w-[45%] h-[40%] rounded-full bg-sage-100/45 blur-[100px]" />
        <div className="absolute bottom-10 right-10 w-[35%] h-[35%] rounded-full bg-forest-100/40 blur-[110px]" />
      </div>

      <div id="auth-super-container" className="max-w-5xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl border border-cream-200 flex flex-col md:flex-row min-h-[580px]">
        
        {/* Left Side Panel: Gorgeous illustration & SaaS Presentation (Sage Green Palette) */}
        <div id="auth-brand-pane" className="w-full md:w-1/2 bg-gradient-to-br from-sage-600 via-sage-700 to-forest-850 p-8 md:p-12 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Subtle line background layout */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e4ebe4_1px,transparent_1px)] [background-size:16px_16px]" />
          
          <div className="z-10 text-left">
            <div className="flex items-center gap-2.5 mb-6" id="auth-brand-logo">
              <div className="p-2.5 bg-white/20 backdrop-blur-md rounded-xl text-white">
                <CheckSquare className="w-6 h-6" />
              </div>
              <span className="text-lg font-black tracking-widest font-display">ORGANIZER SAAS</span>
            </div>

            <h2 className="text-2xl md:text-3.5xl font-black font-display tracking-tight leading-tight mb-4 text-cream-50">
              Transform Your Creative Chaos Into Structured Progress
            </h2>
            <p className="text-cream-105/90 text-sm md:text-base font-light max-w-sm">
              Your comprehensive scheduling hub, metrics monitor, and calendar mapping tool styled for modern clarity.
            </p>
          </div>

          {/* Interactive Visual Element replicating the image layout inside the visual banner */}
          <div className="z-10 my-8 hidden md:block bg-white/10 backdrop-blur-md border border-white/15 p-5 rounded-2xl relative shadow-md" id="auth-mini-card-preview">
            <div className="flex items-center justify-between mb-3.5 border-b border-white/10 pb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sage-200 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-sage-305 animate-pulse" />
                Active Milestone Goals
              </span>
              <span className="text-[10px] bg-white/20 text-cream-50 font-bold px-2 py-0.5 rounded-full">
                SaaS Level
              </span>
            </div>
            
            <div className="space-y-2 text-xs font-semibold">
              <div className="flex justify-between items-center text-cream-100 bg-white/5 p-2 rounded-lg border border-white/5">
                <span>Design glassmorphic system</span>
                <span className="text-emerald-300 flex items-center gap-1">✔ High</span>
              </div>
              <div className="flex justify-between items-center text-cream-105/85 bg-white/5 p-2 rounded-lg">
                <span>Synchronize remote client state</span>
                <span className="text-amber-200">Medium</span>
              </div>
              <div className="flex justify-between items-center text-cream-105/85 bg-white/5 p-2 rounded-lg">
                <span>Maintain offline cache keys</span>
                <span className="text-sage-100">Low</span>
              </div>
            </div>

            {/* Quick Stats mock */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t border-white/10 text-center">
              <div>
                <div className="text-md font-bold text-emerald-350">6</div>
                <div className="text-[8px] text-sage-200 uppercase tracking-widest">Total</div>
              </div>
              <div>
                <div className="text-md font-bold text-cream-50">1</div>
                <div className="text-[8px] text-sage-200 uppercase tracking-widest">Done</div>
              </div>
              <div>
                <div className="text-md font-bold text-amber-300">50%</div>
                <div className="text-[8px] text-sage-200 uppercase tracking-widest">Progress</div>
              </div>
            </div>
          </div>

          <div className="z-10 text-left pt-6 border-t border-white/10" id="auth-footer-disclaimer">
            <span className="text-[11px] text-sage-200 font-bold">
              Secure client-side storage vault processing. 
              <br/>Demo creds: <strong className="text-white">admin@demo.com</strong> / <strong className="text-white">admin123</strong>
            </span>
          </div>
        </div>

        {/* Right Side Panel: Interactive Multi-mode Form (Login, Register, Forgot) */}
        <div id="auth-form-pane" className="w-full md:w-1/2 bg-cream-50/50 p-8 md:p-12 flex flex-col justify-center relative">
          
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading-auth"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center text-center space-y-4 py-8"
                id="auth-loading-screen"
              >
                <div className="p-4 bg-sage-50 rounded-2xl border border-sage-100 shadow-md flex items-center justify-center relative" id="spinner-outer">
                  <Loader2 className="w-10 h-10 text-sage-600 animate-spin" />
                  <div className="absolute inset-0 m-auto w-3 h-3 bg-forest-650 rounded-full animate-ping" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Establishing Session</h3>
                  <p className="text-xs text-slate-450 mt-1">Decrypting credential caches and mounting planner...</p>
                </div>
              </motion.div>
            ) : authMode === 'login' ? (
              /* Beautiful Login Page Form */
              <motion.div
                key="login-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                id="login-form-wrapper"
              >
                <div className="text-left mb-6">
                  <h3 className="text-2xl font-black text-forest-900 tracking-tight font-display">
                    Welcome Back Planner
                  </h3>
                  <p className="text-slate-450 text-xs font-semibold mt-1">
                    Enter your client credentials to authorize workspace access.
                  </p>
                </div>

                {generalError && (
                  <div className="mb-4 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold p-3 rounded-xl flex items-center gap-2" id="login-general-error">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{generalError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  
                  {/* Email Input */}
                  <div className="text-left">
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        id="login-email-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => validateEmail(e.target.value)}
                        placeholder="e.g. name@company.com"
                        className={`w-full pl-10 pr-4 py-2.5 text-xs text-slate-800 font-medium bg-white border rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 transition-all ${
                          emailError ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-sage-500'
                        }`}
                      />
                    </div>
                    {emailError && (
                      <p className="text-[10px] text-rose-500 font-bold mt-1.5 flex items-center gap-1" id="login-email-error-text">
                        <AlertCircle className="w-3 h-3" />
                        {emailError}
                      </p>
                    )}
                  </div>

                  {/* Password Input */}
                  <div className="text-left">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                        Password
                      </label>
                      <button
                        type="button"
                        id="forgot-password-trigger"
                        onClick={() => {
                          setAuthMode('forgot');
                          setGeneralError('');
                        }}
                        className="text-[10px] text-sage-600 font-extrabold hover:text-sage-800 hover:underline cursor-pointer"
                      >
                        Forgot credentials?
                      </button>
                    </div>
                    
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="login-password-input"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (e.target.value) setPasswordError('');
                        }}
                        placeholder="••••••••••••"
                        className={`w-full pl-10 pr-10 py-2.5 text-xs text-slate-800 font-medium bg-white border rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 transition-all ${
                          passwordError ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-sage-500'
                        }`}
                      />
                      <button
                        type="button"
                        id="toggle-pass-login"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {passwordError && (
                      <p className="text-[10px] text-rose-500 font-bold mt-1.5" id="login-password-error-text">{passwordError}</p>
                    )}
                  </div>

                  {/* Remember Me Option */}
                  <div className="flex items-center justify-between pt-1" id="remember-me-container">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-700">
                      <input
                        id="remember-me-chk"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 text-sage-600 border-slate-200 rounded-sm focus:ring-sage-500 accent-sage-600"
                      />
                      <span>Remember identity on this machine</span>
                    </label>
                  </div>

                  {/* Sign In Trigger button */}
                  <button
                    id="login-submit-btn"
                    type="submit"
                    className="w-full bg-sage-600 hover:bg-sage-700 text-white py-2.5 px-4 rounded-xl text-xs font-black shadow-lg shadow-sage-600/10 hover:shadow-sage-600/20 active:scale-98 cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Log in Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Switch to Register tab */}
                <div className="mt-6 pt-5 border-t border-slate-100 text-center" id="switch-to-register-tray">
                  <p className="text-xs text-slate-450 font-semibold">
                    New to Organizer SaaS?{' '}
                    <button
                      id="display-register-view-btn"
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setGeneralError('');
                      }}
                      className="text-sage-600 font-extrabold hover:text-sage-800 hover:underline cursor-pointer"
                    >
                      Create professional account
                    </button>
                  </p>
                </div>
              </motion.div>
            ) : authMode === 'register' ? (
              /* Modern Registration Page Form */
              <motion.div
                key="register-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                id="register-form-wrapper"
              >
                <div className="text-left mb-5">
                  <h3 className="text-2xl font-black text-forest-900 tracking-tight font-display">
                    Establish Access Credentials
                  </h3>
                  <p className="text-slate-450 text-xs font-semibold mt-1">
                    Fill the form elements to create your local isolated user profile.
                  </p>
                </div>

                {generalError && (
                  <div className="mb-4 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold p-3 rounded-xl flex items-center gap-2" id="register-general-error">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{generalError}</span>
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  
                  {/* Name Input */}
                  <div className="text-left">
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <UserIcon className="w-4 h-4" />
                      </div>
                      <input
                        id="register-name-input"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Alexander Vance"
                        className="w-full pl-10 pr-4 py-2 text-xs text-slate-800 font-medium bg-white border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 focus:border-sage-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div className="text-left">
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        id="register-email-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => validateEmail(e.target.value)}
                        placeholder="e.g. alex@vance-media.com"
                        className={`w-full pl-10 pr-4 py-2 text-xs text-slate-800 font-medium bg-white border rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 transition-all ${
                          emailError ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-sage-500'
                        }`}
                      />
                    </div>
                    {emailError && (
                      <p className="text-[10px] text-rose-500 font-bold mt-1" id="register-email-error-text">{emailError}</p>
                    )}
                  </div>

                  {/* Password Input with Dynamic Strength Indicator Bar */}
                  <div className="text-left">
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                      Choose Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="register-password-input"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (e.target.value) setPasswordError('');
                        }}
                        placeholder="Choose code (min 6 characters)"
                        className="w-full pl-10 pr-10 py-2 text-xs text-slate-800 font-medium bg-white border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 focus:border-sage-500 transition-all"
                      />
                      <button
                        type="button"
                        id="toggle-pass-register"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Dynamic Password Strength Bar Indicators */}
                    {password && (
                      <div className="mt-2 space-y-1.5" id="pwd-strength-container">
                        <div className="flex justify-between items-center text-[9px] font-extrabold text-slate-400">
                          <span>PASSWORD SECURITY:</span>
                          <span className={`${pwdStrength.color.replace('bg-', 'text-')} tracking-wider uppercase`}>
                            {pwdStrength.text}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-0.5">
                          <div className={`h-full flex-1 transition-all ${pwdStrength.score >= 1 ? pwdStrength.color : 'bg-slate-100'}`} />
                          <div className={`h-full flex-1 transition-all ${pwdStrength.score >= 2 ? pwdStrength.color : 'bg-slate-100'}`} />
                          <div className={`h-full flex-1 transition-all ${pwdStrength.score >= 3 ? pwdStrength.color : 'bg-slate-100'}`} />
                          <div className={`h-full flex-1 transition-all ${pwdStrength.score >= 4 ? pwdStrength.color : 'bg-slate-100'}`} />
                        </div>
                        <p className="text-[9px] text-slate-400 leading-normal">
                          Tips: Include uppercase & lowercase characters, numbers, and symbols.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password Input */}
                  <div className="text-left">
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="register-confirm-password-input"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Type password again"
                        className="w-full pl-10 pr-4 py-2 text-xs text-slate-800 font-medium bg-white border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 focus:border-sage-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Submit Action Key */}
                  <button
                    id="register-submit-btn"
                    type="submit"
                    className="w-full bg-sage-500 hover:bg-sage-600 text-white py-2.5 px-4 rounded-xl text-xs font-black shadow-lg shadow-sage-500/10 active:scale-98 cursor-pointer transition-all flex items-center justify-center gap-1.5 mt-2"
                  >
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Back to Login */}
                <div className="mt-5 pt-4 border-t border-slate-100 text-center" id="switch-to-login-tray">
                  <p className="text-xs text-slate-450 font-semibold">
                    Already registered?{' '}
                    <button
                      id="display-login-view-btn"
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setGeneralError('');
                      }}
                      className="text-sage-600 font-extrabold hover:text-sage-800 hover:underline cursor-pointer"
                    >
                      Authenticate credentials
                    </button>
                  </p>
                </div>
              </motion.div>
            ) : (
              /* Forgot Password UI & Recovery code Wizard */
              <motion.div
                key="forgot-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                id="forgot-form-wrapper"
              >
                <div className="text-left mb-6">
                  <button
                    id="back-to-login-header-btn"
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setGeneralError('');
                      setSecurityCodeSent(false);
                    }}
                    className="text-slate-400 hover:text-sage-600 font-bold text-xs inline-flex items-center gap-1 mb-4 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to login</span>
                  </button>

                  <h3 className="text-2xl font-black text-forest-900 tracking-tight font-display">
                    Restore Access Vault
                  </h3>
                  <p className="text-slate-450 text-xs font-semibold mt-1">
                    {!securityCodeSent 
                      ? "Search your registered address to locate credentials files."
                      : "We've simulated dispatching a recovery secure key to your client handler."}
                  </p>
                </div>

                {generalError && (
                  <div className="mb-4 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold p-3 rounded-xl flex items-center gap-2" id="forgot-general-error">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{generalError}</span>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {!securityCodeSent ? (
                    <motion.form
                      key="forgot-step-1"
                      onSubmit={handleForgotSubmit}
                      className="space-y-4"
                      id="forgot-step-1-form"
                    >
                      <div className="text-left">
                        <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                          Account Email Address
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Mail className="w-4 h-4" />
                          </div>
                          <input
                            id="forgot-email-input"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => validateEmail(e.target.value)}
                            placeholder="e.g. name@company.com"
                            className="w-full pl-10 pr-4 py-2.5 text-xs text-slate-800 font-medium bg-white border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 focus:border-sage-500 transition-all"
                          />
                        </div>
                        {emailError && (
                          <p className="text-[10px] text-rose-500 font-bold mt-1.5" id="forgot-email-error-text">{emailError}</p>
                        )}
                      </div>

                      <button
                        id="forgot-submit-btn"
                        type="submit"
                        className="w-full bg-sage-600 hover:bg-sage-700 text-white py-2.5 px-4 rounded-xl text-xs font-black shadow-lg shadow-sage-650/10 active:scale-98 cursor-pointer transition-all flex items-center justify-center gap-1"
                      >
                        Locate & Dispatched Key
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </motion.form>
                  ) : (
                    <motion.form
                      key="forgot-step-2"
                      onSubmit={handleResetPasswordSubmit}
                      className="space-y-4"
                      id="forgot-step-2-form"
                    >
                      <div className="bg-sage-50 border border-sage-100 text-sage-800 text-xs font-bold p-3.5 rounded-xl text-left flex items-start gap-2.5" id="forgot-info-badge">
                        <ShieldCheck className="w-5 h-5 text-sage-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sage-700">Sandbox Code is Sent!</p>
                          <p className="text-[10px] text-sage-600 font-medium leading-relaxed mt-0.5">
                            For simulation, enter code: <strong className="text-forest-900 bg-white px-1.5 py-0.5 rounded border border-sage-200">1234</strong> to bypass and submit a new passwords key.
                          </p>
                        </div>
                      </div>

                      {/* Verification Code */}
                      <div className="text-left">
                        <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                          Sandbox Code (1234)
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <KeyRound className="w-4 h-4" />
                          </div>
                          <input
                            id="forgot-code-input"
                            type="text"
                            required
                            maxLength={4}
                            value={enteredResetCode}
                            onChange={(e) => setEnteredResetCode(e.target.value)}
                            placeholder="Type 1234"
                            className="w-full pl-10 pr-4 py-2.5 text-xs text-slate-800 font-bold tracking-widest bg-white border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 focus:border-sage-500 transition-all text-center"
                          />
                        </div>
                      </div>

                      {/* New Password */}
                      <div className="text-left">
                        <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                          Configure New Password
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Lock className="w-4 h-4" />
                          </div>
                          <input
                            id="forgot-new-password-input"
                            type={showNewPassword ? 'text' : 'password'}
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="At least 6 characters"
                            className="w-full pl-10 pr-10 py-2.5 text-xs text-slate-800 font-medium bg-white border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 focus:border-sage-500 transition-all"
                          />
                          <button
                            type="button"
                            id="toggle-pass-forgot"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        id="forgot-save-btn"
                        type="submit"
                        className="w-full bg-sage-700 hover:bg-sage-800 text-white py-2.5 px-4 rounded-xl text-xs font-black shadow-lg shadow-sage-700/15 active:scale-98 cursor-pointer transition-all flex items-center justify-center gap-1.5"
                      >
                        Reset Password Client Cache
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
