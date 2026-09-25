import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Task, TaskStatus, Employee, Department } from './types';
import Board from './components/Board';
import TaskForm from './components/TaskForm';
import TaskAnalytics from './components/TaskAnalytics';
import AIAgentsPanel from './components/AIAgentsPanel';
import AIChatbot from './components/AIChatbot';
import AIDashboard from './components/AIDashboard';
import UserSettings from './components/UserSettings';
import LoginScreen from './components/LoginScreen';
import { 
  KanbanSquare, 
  Plus, 
  Sparkles, 
  Sliders,
  CheckSquare,
  Bot,
  MessageSquare,
  LayoutDashboard,
  Users,
  Sun,
  Moon,
  FileText
} from 'lucide-react';

// Preset departments to populate workspace
const PRESET_DEPARTMENTS: Department[] = [
  { id: 'dept-eng', name: 'Engineering', budget: 150000 },
  { id: 'dept-des', name: 'Design', budget: 75000 },
  { id: 'dept-mkt', name: 'Marketing', budget: 60000 },
  { id: 'dept-prd', name: 'Product Management', budget: 90000 }
];

// Preset employees with robust profiles
const PRESET_EMPLOYEES: Employee[] = [
  { 
    id: 'emp-1', 
    name: 'Alex Rivera', 
    email: 'alex.r@taskflow.net', 
    role: 'admin', 
    departmentId: 'dept-prd', 
    skills: ['Product Strategy', 'Roadmap', 'UI/UX Research', 'Agile Planning'], 
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex',
    password: 'password'
  },
  { 
    id: 'emp-2', 
    name: 'Sarah Chen', 
    email: 'sarah.c@taskflow.net', 
    role: 'manager', 
    departmentId: 'dept-eng', 
    skills: ['React', 'Node.js', 'Express', 'System Design', 'AI Engineering'], 
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah',
    password: 'password'
  },
  { 
    id: 'emp-3', 
    name: 'Marcus Johnson', 
    email: 'marcus.j@taskflow.net', 
    role: 'employee', 
    departmentId: 'dept-eng', 
    skills: ['Node.js', 'PostgreSQL', 'API Design', 'Security Protocols'], 
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Marcus',
    password: 'password'
  },
  { 
    id: 'emp-4', 
    name: 'Elena Rostova', 
    email: 'elena.r@taskflow.net', 
    role: 'employee', 
    departmentId: 'dept-eng', 
    skills: ['React', 'Tailwind CSS', 'Motion', 'UI Animation', 'Figma'], 
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Elena',
    password: 'password'
  },
  { 
    id: 'emp-5', 
    name: 'David Kim', 
    email: 'david.k@taskflow.net', 
    role: 'employee', 
    departmentId: 'dept-des', 
    skills: ['Figma', 'Design Systems', 'Typography', 'Illustrations', 'Color Theory'], 
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=David',
    password: 'password'
  },
  { 
    id: 'emp-6', 
    name: 'Emma Watson', 
    email: 'emma.w@taskflow.net', 
    role: 'employee', 
    departmentId: 'dept-mkt', 
    skills: ['Growth Marketing', 'SEO Audit', 'Copywriting', 'Web Analytics'], 
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Emma',
    password: 'password'
  }
];

// Preset tasks mapping assignees correctly
const PRESET_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Architect Secure API Integration',
    description: 'Design the server-side API proxy layer to securely inject API secrets without exposing client credentials in the browser.',
    status: 'in_progress',
    priority: 'critical',
    category: 'Feature',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now
    assigneeId: 'emp-2', // Sarah Chen
    subtasks: [
      { id: 'sub-1-1', title: 'Implement Express API endpoints', completed: true },
      { id: 'sub-1-2', title: 'Verify credentials injection flow', completed: false }
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'task-2',
    title: 'Brand Assets & High Contrast Tokens',
    description: 'Establish design system token files aligning the off-white light theme aesthetic guidelines.',
    status: 'todo',
    priority: 'high',
    category: 'Design',
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0], // 4 days from now
    assigneeId: 'emp-5', // David Kim
    subtasks: [
      { id: 'sub-2-1', title: 'Export vector logos', completed: false },
      { id: 'sub-2-2', title: 'Draft visual tokens spectrum', completed: false }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-3',
    title: 'Review Workspace Documentation',
    description: 'Finalize developer guidelines on single-screen bounds, preventing navigation rails clutter.',
    status: 'backlog',
    priority: 'low',
    category: 'Research',
    dueDate: new Date(Date.now() + 86400000 * 6).toISOString().split('T')[0], // 6 days from now
    assigneeId: 'emp-1', // Alex Rivera
    subtasks: [],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'task-4',
    title: 'Address Iframe Resize Observers',
    description: 'Debounce fluid dimensions calculations inside the application preview stage to resolve minor layout jumping.',
    status: 'done',
    priority: 'medium',
    category: 'Bug',
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // yesterday
    assigneeId: 'emp-4', // Elena Rostova
    subtasks: [
      { id: 'sub-4-1', title: 'Introduce window resize debouncer', completed: true },
      { id: 'sub-4-2', title: 'Test boundaries with sandbox controls', completed: true }
    ],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  }
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [activeTab, setActiveTab] = useState<'board' | 'agents' | 'assistant' | 'dashboard' | 'settings'>('board');
  
  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('taskflow_theme');
    return (saved === 'dark' || saved === 'light') ? saved : 'light';
  });

  // Apply Theme class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('taskflow_theme', theme);
  }, [theme]);

  // Current authenticated user state
  const [currentUser, setCurrentUser] = useState<Omit<Employee, 'password'> | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [defaultStatusForNew, setDefaultStatusForNew] = useState<TaskStatus>('todo');
  const [showWelcomeTip, setShowWelcomeTip] = useState(true);

  // Load from LocalStorage
  useEffect(() => {
    // Check if URL contains 'login' or 'logout' to force starting from the login page
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.has('login') || searchParams.has('logout') || !localStorage.getItem('taskflow_current_user')) {
      localStorage.removeItem('taskflow_current_user');
      setCurrentUser(null);
      // Clean up the URL query parameter gracefully without refreshing the page
      if (searchParams.has('login') || searchParams.has('logout')) {
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
      }
    } else {
      // Load Authenticated User Session
      const savedUser = localStorage.getItem('taskflow_current_user');
      if (savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
        } catch (e) {
          console.error("Failed loading user session", e);
        }
      }
    }

    // 1. Load Tasks
    const savedTasks = localStorage.getItem('taskflow_workspace_tasks');
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (e) {
        console.error("Failed loading tasks from local storage", e);
        setTasks(PRESET_TASKS);
      }
    } else {
      setTasks(PRESET_TASKS);
    }

    // 2. Load Employees
    const savedEmployees = localStorage.getItem('taskflow_workspace_employees');
    if (savedEmployees) {
      try {
        setEmployees(JSON.parse(savedEmployees));
      } catch (e) {
        console.error("Failed loading employees", e);
        setEmployees(PRESET_EMPLOYEES);
      }
    } else {
      setEmployees(PRESET_EMPLOYEES);
    }

    // 3. Load Departments
    const savedDepts = localStorage.getItem('taskflow_workspace_departments');
    if (savedDepts) {
      try {
        setDepartments(JSON.parse(savedDepts));
      } catch (e) {
        console.error("Failed loading departments", e);
        setDepartments(PRESET_DEPARTMENTS);
      }
    } else {
      setDepartments(PRESET_DEPARTMENTS);
    }
  }, []);

  // Save to LocalStorage helpers
  const saveTasks = (updated: Task[]) => {
    setTasks(updated);
    localStorage.setItem('taskflow_workspace_tasks', JSON.stringify(updated));
  };

  const saveEmployees = (updated: Employee[]) => {
    setEmployees(updated);
    localStorage.setItem('taskflow_workspace_employees', JSON.stringify(updated));
  };

  const saveDepartments = (updated: Department[]) => {
    setDepartments(updated);
    localStorage.setItem('taskflow_workspace_departments', JSON.stringify(updated));
  };

  const handleLoginSuccess = (user: Omit<Employee, 'password'>) => {
    setCurrentUser(user);
    localStorage.setItem('taskflow_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('taskflow_current_user');
  };

  const handleAddTaskClick = (status: TaskStatus) => {
    setDefaultStatusForNew(status);
    setTaskToEdit(null);
    setIsFormOpen(true);
  };

  const handleEditTaskClick = (task: Task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const handleMoveTask = (id: string, newStatus: TaskStatus) => {
    const updated = tasks.map(task => {
      if (task.id === id) {
        return { ...task, status: newStatus };
      }
      return task;
    });
    saveTasks(updated);
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter(task => task.id !== id);
    saveTasks(updated);
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const updated = tasks.map(task => {
      if (task.id === taskId) {
        const updatedSubtasks = task.subtasks.map(sub => {
          if (sub.id === subtaskId) {
            return { ...sub, completed: !sub.completed };
          }
          return sub;
        });
        return { ...task, subtasks: updatedSubtasks };
      }
      return task;
    });
    saveTasks(updated);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'createdAt'> & { id?: string }) => {
    if (taskData.id) {
      // Editing
      const updated = tasks.map(task => {
        if (task.id === taskData.id) {
          return {
            ...task,
            title: taskData.title,
            description: taskData.description,
            status: taskData.status,
            priority: taskData.priority,
            category: taskData.category,
            dueDate: taskData.dueDate,
            subtasks: taskData.subtasks,
            assigneeId: taskData.assigneeId
          };
        }
        return task;
      });
      saveTasks(updated);
    } else {
      // Creating
      const newTask: Task = {
        id: `task-${crypto.randomUUID()}`,
        title: taskData.title,
        description: taskData.description,
        status: taskData.status,
        priority: taskData.priority,
        category: taskData.category,
        dueDate: taskData.dueDate,
        subtasks: taskData.subtasks,
        assigneeId: taskData.assigneeId,
        createdAt: new Date().toISOString()
      };
      saveTasks([...tasks, newTask]);
    }
    setIsFormOpen(false);
    setTaskToEdit(null);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    const updated = tasks.map(task => task.id === updatedTask.id ? updatedTask : task);
    saveTasks(updated);
  };

  const handleAddEmployee = (empData: Omit<Employee, 'id'>) => {
    const newEmp: Employee = {
      ...empData,
      id: `emp-${crypto.randomUUID()}`
    };
    saveEmployees([...employees, newEmp]);
  };

  const handleDeleteEmployee = (id: string) => {
    saveEmployees(employees.filter(e => e.id !== id));
  };

  const handleAddDepartment = (deptData: Omit<Department, 'id'>) => {
    const newDept: Department = {
      ...deptData,
      id: `dept-${crypto.randomUUID()}`
    };
    saveDepartments([...departments, newDept]);
  };

  const handleDeleteDepartment = (id: string) => {
    saveDepartments(departments.filter(d => d.id !== id));
  };

  // Reset workspace
  const handleResetWorkspace = () => {
    if (window.confirm("This will restore the workspace to preset sample tasks, employees and departments. Proceed?")) {
      saveTasks(PRESET_TASKS);
      saveEmployees(PRESET_EMPLOYEES);
      saveDepartments(PRESET_DEPARTMENTS);
      setActiveTab('board');
    }
  };

  if (!currentUser) {
    return (
      <LoginScreen 
        employees={employees} 
        departments={departments}
        onLoginSuccess={handleLoginSuccess} 
        onRegisterSuccess={(newEmp) => {
          saveEmployees([...employees, newEmp]);
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-neutral-50/60 flex flex-col overflow-hidden" id="taskflow-root">
      
      {/* 🌌 Premium Ambient Dynamic Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
        {/* Soft Violet Sphere (Drifting Top Left) */}
        <motion.div
          animate={{
            x: [0, 40, -20, 0],
            y: [0, -30, 40, 0],
            scale: [1, 1.15, 0.9, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[-15%] left-[-15%] w-[55vw] h-[55vw] bg-indigo-500/10 rounded-full blur-3xl"
        />

        {/* Soft Blue Sphere (Drifting Right Center) */}
        <motion.div
          animate={{
            x: [0, -50, 30, 0],
            y: [0, 60, -30, 0],
            scale: [1, 0.9, 1.1, 1],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[20%] right-[-15%] w-[45vw] h-[45vw] bg-sky-400/8 rounded-full blur-3xl"
        />

        {/* Warm Rose Sphere (Drifting Bottom Left) */}
        <motion.div
          animate={{
            x: [0, 30, -30, 0],
            y: [0, -40, 50, 0],
            scale: [0.9, 1.1, 0.95, 0.9],
          }}
          transition={{
            duration: 28,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-[-15%] left-[-10%] w-[50vw] h-[50vw] bg-rose-500/6 rounded-full blur-3xl"
        />

        {/* Minimal Grid overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-45" />
      </div>

      {/* Top Header Navigation */}
      <header className="relative z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/85 sticky top-0 shadow-xs" id="app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-0 md:h-16 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
          
          {/* Logo & Workspace Title */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="p-2.5 bg-neutral-900 rounded-xl text-white flex items-center justify-center shadow-xs">
              <KanbanSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-lg tracking-tight text-neutral-950">TaskFlow AI</span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-mono border border-indigo-150">AGENT SYSTEM</span>
              </div>
              <p className="text-[10px] font-bold text-neutral-400 font-mono tracking-wide">Workspace • Academic Defense Suite</p>
            </div>
          </div>

          {/* Quick Stats Summary & Top Call To Action & User Session */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto justify-between md:justify-end">
            <button
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="px-2.5 py-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 border border-neutral-200 hover:border-neutral-300 rounded-lg hover:bg-neutral-50 transition-all flex items-center gap-1.5 cursor-pointer"
              title="Toggle application theme (Light / High-Contrast Dark)"
              id="btn-theme-toggle"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-neutral-600" />
                  <span className="hidden sm:inline">Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Light Mode</span>
                </>
              )}
            </button>

            <a
              href="/interview-guide.html"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
              title="Open and Save the complete Full-Stack Architecture & Interview Guide in PDF format"
              id="btn-interview-guide"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Interview Guide (PDF)</span>
              <span className="sm:hidden">PDF</span>
            </a>

            <button
              onClick={handleResetWorkspace}
              className="px-2.5 py-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 border border-neutral-200 hover:border-neutral-300 rounded-lg hover:bg-neutral-50 transition-all flex items-center gap-1 cursor-pointer"
              title="Reset workspace back to initial template data"
              id="btn-reset-workspace"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Reset Suite</span>
            </button>

            <button
              onClick={() => handleAddTaskClick('todo')}
              className="px-3 py-1.5 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              id="btn-top-add-task"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Task</span>
            </button>

            <div className="h-6 w-[1px] bg-neutral-200 hidden md:block"></div>

            {/* Authenticated User Session Info */}
            <div className="flex items-center gap-1.5 bg-neutral-50 border border-neutral-200/80 p-1 px-2 rounded-xl">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-6.5 h-6.5 rounded-lg border border-neutral-200 bg-white"
                referrerPolicy="no-referrer"
              />
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-neutral-800 tracking-tight leading-none">{currentUser.name}</span>
                <span className="text-[9px] uppercase font-bold text-neutral-400 font-mono mt-1 leading-none">{currentUser.role}</span>
              </div>
              <button
                onClick={handleLogout}
                className="ml-1 text-neutral-400 hover:text-red-600 hover:bg-red-50 p-1 px-1.5 rounded-lg transition-all text-[11px] font-bold uppercase tracking-wider font-mono cursor-pointer"
                id="btn-sign-out"
                title="Sign out of your session"
              >
                Logout
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* Primary Navigation Tabs Subheader */}
      <div className="bg-white border-b border-neutral-200/70" id="tabs-subheader">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center overflow-x-auto gap-1 py-2.5">
          
          <button
            onClick={() => setActiveTab('board')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'board' 
                ? 'bg-neutral-900 text-white shadow-xs' 
                : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
            }`}
            id="tab-btn-board"
          >
            <KanbanSquare className="w-3.5 h-3.5" />
            <span>Kanban Workspace</span>
          </button>

          <button
            onClick={() => setActiveTab('agents')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'agents' 
                ? 'bg-neutral-900 text-white shadow-xs' 
                : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
            }`}
            id="tab-btn-agents"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Agents Command Center</span>
          </button>

          <button
            onClick={() => setActiveTab('assistant')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'assistant' 
                ? 'bg-neutral-900 text-white shadow-xs' 
                : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
            }`}
            id="tab-btn-assistant"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>PM Agent Chatbot</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'dashboard' 
                ? 'bg-neutral-900 text-white shadow-xs' 
                : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
            }`}
            id="tab-btn-dashboard"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Intelligent Cockpit</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'settings' 
                ? 'bg-neutral-900 text-white shadow-xs' 
                : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
            }`}
            id="tab-btn-settings"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Staff & Departments</span>
          </button>

        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6" id="app-main">
        
        {/* Dynamic Welcome Tip Alert Box */}
        {showWelcomeTip && (
          <div 
            className="bg-neutral-900 text-white rounded-2xl p-5 shadow-elegant flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-neutral-800 relative overflow-hidden"
            id="welcome-tip-banner"
          >
            {/* Background glowing visual cues */}
            <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-indigo-950/40 to-transparent pointer-events-none" />
            
            <div className="flex gap-3.5 items-start">
              <div className="p-2.5 bg-neutral-800 rounded-xl text-neutral-200 border border-neutral-700/60 shrink-0">
                <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-semibold tracking-tight font-display text-white">
                  Welcome to the Enhanced TaskFlow Agent system!
                </h3>
                <p className="text-xs text-neutral-300 leading-relaxed max-w-3xl">
                  We have integrated **9 distinct AI Agents** into our custom Kanban Workspace. Navigate using the top subheader tabs to run multi-agent assignments, query the PM chatbot, audit resource risk indices, or configure team rosters.
                </p>
              </div>
            </div>

            <button 
              onClick={() => setShowWelcomeTip(false)}
              className="px-3.5 py-1.5 text-[11px] font-semibold bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 hover:border-neutral-600 rounded-lg text-neutral-200 transition-all cursor-pointer self-start sm:self-auto shrink-0"
              id="btn-dismiss-welcome-tip"
            >
              Got it
            </button>
          </div>
        )}

        {/* ACTIVE TAB VIEWS */}
        {activeTab === 'board' && (
          <>
            {/* TaskAnalytics Overview summary block */}
            <TaskAnalytics 
              tasks={tasks} 
              employees={employees}
              onUpdateTask={handleUpdateTask}
            />

            {/* Kanban columns view */}
            <Board
              tasks={tasks}
              employees={employees}
              onMoveTask={handleMoveTask}
              onDeleteTask={handleDeleteTask}
              onEditTask={handleEditTaskClick}
              onAddTaskClick={handleAddTaskClick}
              onToggleSubtask={handleToggleSubtask}
            />
          </>
        )}

        {activeTab === 'agents' && (
          <AIAgentsPanel 
            tasks={tasks} 
            employees={employees} 
            departments={departments} 
            onUpdateTask={handleUpdateTask}
          />
        )}

        {activeTab === 'assistant' && (
          <AIChatbot 
            tasks={tasks} 
            employees={employees} 
            departments={departments} 
          />
        )}

        {activeTab === 'dashboard' && (
          <AIDashboard 
            tasks={tasks} 
            employees={employees} 
            departments={departments} 
          />
        )}

        {activeTab === 'settings' && (
          <UserSettings 
            employees={employees} 
            departments={departments} 
            onAddEmployee={handleAddEmployee}
            onDeleteEmployee={handleDeleteEmployee}
            onAddDepartment={handleAddDepartment}
            onDeleteDepartment={handleDeleteDepartment}
          />
        )}

      </main>

      {/* Task Creation & Editing Overlay Modal */}
      {isFormOpen && (
        <TaskForm
          taskToEdit={taskToEdit}
          defaultStatus={defaultStatusForNew}
          employees={employees}
          tasks={tasks}
          onSave={handleSaveTask}
          onClose={() => setIsFormOpen(false)}
        />
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-neutral-200/80 py-6 mt-12 text-center text-xs text-neutral-400 font-mono" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>TaskFlow Enterprise Suite • Unified Workspace Agent System</span>
          <span className="flex items-center gap-1 text-neutral-400 font-medium">
            <CheckSquare className="w-3.5 h-3.5 text-neutral-500" />
            Durable Cloud & Client-Side Local State Persisted
          </span>
        </div>
      </footer>

    </div>
  );
}
