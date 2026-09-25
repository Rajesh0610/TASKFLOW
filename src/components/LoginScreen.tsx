import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Employee, Department } from '../types';
import { Lock, Mail, Sparkles, AlertCircle, Eye, EyeOff, User, Briefcase, Layers, FileText } from 'lucide-react';

interface LoginScreenProps {
  employees: Employee[];
  departments?: Department[];
  onLoginSuccess: (user: Omit<Employee, 'password'>) => void;
  onRegisterSuccess?: (newEmp: Employee) => void;
}

export default function LoginScreen({ employees, departments = [], onLoginSuccess, onRegisterSuccess }: LoginScreenProps) {
  // Mode selection: 'login' or 'register'
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Registration State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'employee' | 'manager' | 'admin'>('employee');
  const [regDept, setRegDept] = useState('dept-eng');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Common UI State
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCredentialsHelp, setShowCredentialsHelp] = useState(false);

  // Handle traditional Login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
          employees, // pass current directory to authenticate
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed. Please try again.');
      }

      if (data.success && data.user) {
        onLoginSuccess(data.user);
      } else {
        throw new Error('Invalid server response.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Registration
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setError('All fields are required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regEmail.trim())) {
      setError('Please provide a valid email address.');
      return;
    }

    setLoading(true);

    try {
      // Dynamic preset skills based on department selection
      let defaultSkills: string[] = ['Collaboration', 'Task Management'];
      if (regRole === 'admin') {
        defaultSkills = ['System Administration', 'Access Control', 'Enterprise Strategy', 'Team Coordination'];
      } else if (regRole === 'manager') {
        defaultSkills = ['Team Leadership', 'Project Planning', 'Resource Allocation', 'Milestone Tracking'];
      } else {
        if (regDept === 'dept-eng') {
          defaultSkills = ['React', 'TypeScript', 'Node.js', 'Vite', 'Tailwind CSS'];
        } else if (regDept === 'dept-des') {
          defaultSkills = ['Figma', 'UI/UX Design', 'Typography', 'Design Systems'];
        } else if (regDept === 'dept-mkt') {
          defaultSkills = ['Growth Marketing', 'SEO', 'Content Strategy', 'Web Analytics'];
        } else if (regDept === 'dept-prd') {
          defaultSkills = ['Product Roadmap', 'Agile', 'Requirements Analysis', 'Stakeholder Management'];
        }
      }

      const response = await fetch('/api/auth/register-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword.trim(),
          role: regRole,
          departmentId: regDept,
          skills: defaultSkills,
          employees
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed. Please try again.');
      }

      if (data.success && data.user) {
        if (onRegisterSuccess) {
          onRegisterSuccess(data.user);
        }
        onLoginSuccess(data.user);
      } else {
        throw new Error('Invalid server response.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to complete registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (presetEmail: string) => {
    setActiveTab('login');
    setEmail(presetEmail);
    setPassword('password');
    setError(null);
  };

  // Stagger variants for entry animations
  const containerVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        damping: 24,
        stiffness: 110,
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 20 } }
  };

  // Default departments fallback if list empty
  const availableDepts = departments.length > 0 ? departments : [
    { id: 'dept-eng', name: 'Engineering' },
    { id: 'dept-des', name: 'Design' },
    { id: 'dept-mkt', name: 'Marketing' },
    { id: 'dept-prd', name: 'Product Management' }
  ];

  return (
    <div className="relative min-h-screen bg-neutral-50 overflow-hidden flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans antialiased" id="login-screen-container">
      
      {/* 🌌 Premium Enhanced Dynamic Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
        {/* Soft Indigo Sphere */}
        <motion.div
          animate={{
            x: [0, 30, -15, 0],
            y: [0, -20, 30, 0],
            scale: [1, 1.12, 0.95, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[-10%] left-[-10%] w-[45vw] h-[45vw] bg-indigo-500/8 rounded-full blur-3xl"
        />

        {/* Soft Rose Sphere */}
        <motion.div
          animate={{
            x: [0, -30, 20, 0],
            y: [0, 40, -25, 0],
            scale: [1, 0.92, 1.08, 1],
          }}
          transition={{
            duration: 26,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-rose-500/6 rounded-full blur-3xl"
        />
        
        {/* Dot Pattern Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1.5px,transparent_1.5px)] [background-size:20px_20px] opacity-45" />
      </div>

      {/* Main Content Wrapper */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full flex flex-col items-center"
      >
        
        {/* Top Header Logo */}
        <motion.div variants={itemVariants} className="flex flex-col items-center mb-6">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 10 }}
            whileTap={{ scale: 0.95 }}
            className="w-14 h-14 bg-neutral-950 rounded-2xl flex items-center justify-center shadow-lg mb-4 cursor-pointer"
          >
            <Sparkles className="w-7 h-7 text-white" />
          </motion.div>
          <h2 className="text-center text-3xl font-extrabold text-neutral-950 tracking-tight font-display">
            Welcome to TaskFlow
          </h2>
          <p className="mt-2 text-center text-sm text-neutral-500 font-medium font-sans">
            Secure Workspace Management & AI Co-Pilot
          </p>
          <a
            href="/interview-guide.html"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-200/80 text-indigo-700 hover:text-indigo-900 hover:bg-indigo-100 text-xs font-semibold rounded-full transition-all shadow-xs"
            title="Read and Print / Download the Complete Technical Interview Preparation Guide"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-600" />
            <span>Architecture & Interview Prep Guide (PDF) ↗</span>
          </a>
        </motion.div>

        {/* Login/Register Card Panel */}
        <motion.div 
          variants={itemVariants} 
          className="w-full sm:mx-auto sm:max-w-md px-4 sm:px-0"
        >
          <div className="bg-white/95 backdrop-blur-md py-8 px-6 border border-neutral-200/70 shadow-elegant rounded-2xl sm:px-10 flex flex-col gap-6">
            
            {/* Form Mode Selector Tab Switcher */}
            <div className="flex bg-neutral-100 p-1 rounded-xl border border-neutral-200/55 gap-1" id="auth-mode-selector">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setError(null);
                }}
                className={`flex-1 py-2 text-xs font-bold tracking-tight rounded-lg transition-all cursor-pointer text-center ${
                  activeTab === 'login'
                    ? 'bg-white text-neutral-950 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
                id="btn-tab-login"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('register');
                  setError(null);
                }}
                className={`flex-1 py-2 text-xs font-bold tracking-tight rounded-lg transition-all cursor-pointer text-center ${
                  activeTab === 'register'
                    ? 'bg-white text-neutral-950 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
                id="btn-tab-register"
              >
                Create Account
              </button>
            </div>

            {/* Animated Alert Box */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.92, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -8 }}
                  className="bg-rose-50 border border-rose-100 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-rose-700 font-medium" 
                  id="login-error-message"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 text-rose-500 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Login Form */}
            {activeTab === 'login' && (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5" id="form-login">
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-neutral-400" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@taskflow.net"
                      className="block w-full pl-10 pr-3 py-2.5 border border-neutral-200/80 rounded-xl text-sm bg-neutral-50/40 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-950 transition-all font-sans"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-neutral-400" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full pl-10 pr-10 py-2.5 border border-neutral-200/80 rounded-xl text-sm bg-neutral-50/40 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-950 transition-all font-sans"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-neutral-900 hover:bg-black transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                  id="btn-login-submit"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </motion.button>
              </form>
            )}

            {/* Registration Form */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-4.5" id="form-register">
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-neutral-400" />
                    </div>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="John Doe"
                      className="block w-full pl-10 pr-3 py-2.5 border border-neutral-200/80 rounded-xl text-sm bg-neutral-50/40 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-950 transition-all font-sans"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-neutral-400" />
                    </div>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="john.doe@workspace.net"
                      className="block w-full pl-10 pr-3 py-2.5 border border-neutral-200/80 rounded-xl text-sm bg-neutral-50/40 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-950 transition-all font-sans"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                    Set Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-neutral-400" />
                    </div>
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full pl-10 pr-10 py-2.5 border border-neutral-200/80 rounded-xl text-sm bg-neutral-50/40 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-950 transition-all font-sans"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    >
                      {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Role selection dropdown */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                    Workspace Role
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Briefcase className="h-4 w-4 text-neutral-400" />
                    </div>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as any)}
                      className="block w-full pl-10 pr-3 py-2.5 border border-neutral-200/80 rounded-xl text-sm bg-neutral-50/40 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-950 transition-all font-sans"
                    >
                      <option value="employee">Standard Employee</option>
                      <option value="manager">Manager / Team Lead</option>
                      <option value="admin">Administrator / Board Manager</option>
                    </select>
                  </div>
                </div>

                {/* Department Selection dropdown */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                    Department
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Layers className="h-4 w-4 text-neutral-400" />
                    </div>
                    <select
                      value={regDept}
                      onChange={(e) => setRegDept(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2.5 border border-neutral-200/80 rounded-xl text-sm bg-neutral-50/40 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-950 transition-all font-sans"
                    >
                      {availableDepts.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-neutral-900 hover:bg-black transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                  id="btn-register-submit"
                >
                  {loading ? 'Creating Account...' : 'Create Account & Sign In'}
                </motion.button>
              </form>
            )}



          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
