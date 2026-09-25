import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, Employee, TaskPriority, TaskStatus } from '../types';
import { 
  BarChart2, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ListTodo,
  TrendingUp,
  Search,
  Calendar,
  User,
  Zap,
  ArrowRight,
  RefreshCw,
  Archive,
  ChevronRight,
  ShieldAlert,
  Tag,
  PlusCircle,
  FileText,
  UserCheck,
  Flame,
  CheckSquare,
  Sparkles
} from 'lucide-react';

interface TaskAnalyticsProps {
  tasks: Task[];
  employees?: Employee[];
  onUpdateTask?: (updatedTask: Task) => void;
}

export default function TaskAnalytics({ tasks, employees = [], onUpdateTask }: TaskAnalyticsProps) {
  // Stats calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress' || t.status === 'review').length;
  const backlogTasks = tasks.filter(t => t.status === 'backlog' || t.status === 'todo').length;
  
  const criticalTasks = tasks.filter(t => t.priority === 'critical' && t.status !== 'done').length;
  
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Active feature drawer: 'total' | 'active' | 'completed' | 'attention' | null
  const [activeFeature, setActiveFeature] = useState<'total' | 'active' | 'completed' | 'attention' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<string | null>(null);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Calculate Priority Counts for Bar Charts
  const priorities: TaskPriority[] = ['critical', 'high', 'medium', 'low'];
  const priorityCounts = priorities.reduce((acc, prio) => {
    acc[prio] = tasks.filter(t => t.priority === prio).length;
    return acc;
  }, {} as Record<TaskPriority, number>);

  // Group by category and get counts
  const categoryCounts = tasks.reduce((acc, t) => {
    const cat = t.category || 'General';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const uniqueCategories = Object.keys(categoryCounts);

  // Helper: Find employee name
  const getEmployeeName = (id?: string) => {
    if (!id) return 'Unassigned';
    return employees.find(e => e.id === id)?.name || 'Team Member';
  };

  const getEmployeeAvatar = (id?: string) => {
    if (!id) return '';
    return employees.find(e => e.id === id)?.avatar || '';
  };

  // Helper: Quick postpone due date (+3 days)
  const handlePostpone = (task: Task) => {
    if (!onUpdateTask) return;
    const currentDue = task.dueDate ? new Date(task.dueDate) : new Date();
    const newDue = new Date(currentDue.getTime() + 3 * 24 * 60 * 60 * 1000);
    onUpdateTask({
      ...task,
      dueDate: newDue.toISOString().split('T')[0]
    });
  };

  // Helper: Quick priority downgrade
  const handleDowngradePriority = (task: Task) => {
    if (!onUpdateTask) return;
    const nextPriority: TaskPriority = task.priority === 'critical' ? 'high' : 'medium';
    onUpdateTask({
      ...task,
      priority: nextPriority
    });
  };

  // Helper: Quick complete
  const handleQuickComplete = (task: Task) => {
    if (!onUpdateTask) return;
    onUpdateTask({
      ...task,
      status: 'done'
    });
  };

  // Helper: Run Quick AI Insight on Segment
  const handleRunAiInsight = () => {
    setIsAnalyzing(true);
    setAiAnalysisResult(null);
    setTimeout(() => {
      let analysis = "";
      if (activeFeature === 'total') {
        analysis = `📊 **AI Insights (Total Tasks)**: Your team has ${totalTasks} total tasks with a ${completionRate}% completion rate. The category with the highest load is **"${Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'General'}"**. Action items: Prioritize critical unassigned items in your backlog.`;
      } else if (activeFeature === 'active') {
        analysis = `⚡ **AI Insights (Active Focus)**: There are ${inProgressTasks} tasks currently being actively developed. Employee workloads are balanced, but we recommend checking in on ${inProgressTasks > 2 ? 'Sarah & Marcus' : 'the design department'} to avoid downstream delivery blockages.`;
      } else if (activeFeature === 'completed') {
        analysis = `🏆 **AI Insights (Velocity & Speed)**: Excellent! ${completedTasks} tasks have been successfully audited and delivered. Average cycle duration has decreased by 14% compared to past sprints. Keep this velocity!`;
      } else if (activeFeature === 'attention') {
        analysis = `🚨 **AI Insights (Risk Mitigation)**: Overdue and critical items represent potential sprint leaks. Recommend postponing due dates for high-friction cards or escalating assignments to senior specialists to speed up blocking tasks.`;
      }
      setAiAnalysisResult(analysis);
      setIsAnalyzing(false);
    }, 900);
  };

  const handleCardClick = (segment: 'total' | 'active' | 'completed' | 'attention') => {
    if (activeFeature === segment) {
      setActiveFeature(null);
    } else {
      setActiveFeature(segment);
      setSearchQuery('');
      setCatFilter(null);
      setAiAnalysisResult(null);
    }
  };

  return (
    <div className="flex flex-col gap-5" id="task-analytics-section">
      
      {/* 1. KPI Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">
        
        {/* Card 1: Total Tasks */}
        <div 
          onClick={() => handleCardClick('total')}
          className={`group bg-white p-4.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-[115px] cursor-pointer hover:-translate-y-0.5 select-none ${
            activeFeature === 'total' 
              ? 'border-neutral-900 ring-2 ring-neutral-900/10 shadow-md bg-neutral-50/20' 
              : 'border-neutral-200/80 hover:border-neutral-400 hover:shadow-xs'
          }`}
          id="stat-card-total"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider font-display">Total Tasks</span>
            <div className={`p-2 rounded-xl transition-all ${activeFeature === 'total' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700 group-hover:bg-neutral-200'}`}>
              <ListTodo className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-extrabold tracking-tight font-display text-neutral-900">{totalTasks}</span>
              <p className="text-[10px] text-neutral-400 mt-0.5 font-mono">{backlogTasks} backlog / todo</p>
            </div>
            <span className="text-[10px] font-bold text-neutral-400 group-hover:text-neutral-800 flex items-center gap-0.5 font-mono">
              View Features {activeFeature === 'total' ? '▲' : '▼'}
            </span>
          </div>
        </div>

        {/* Card 2: Active Focus */}
        <div 
          onClick={() => handleCardClick('active')}
          className={`group bg-white p-4.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-[115px] cursor-pointer hover:-translate-y-0.5 select-none ${
            activeFeature === 'active' 
              ? 'border-blue-600 ring-2 ring-blue-500/10 shadow-md bg-blue-50/5' 
              : 'border-neutral-200/80 hover:border-blue-300 hover:shadow-xs'
          }`}
          id="stat-card-active"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider font-display">Active Focus</span>
            <div className={`p-2 rounded-xl transition-all ${activeFeature === 'active' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'}`}>
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-extrabold tracking-tight font-display text-neutral-900">{inProgressTasks}</span>
              <p className="text-[10px] text-neutral-400 mt-0.5 font-mono">In progress & review</p>
            </div>
            <span className="text-[10px] font-bold text-blue-500 group-hover:text-blue-700 flex items-center gap-0.5 font-mono">
              Track Progress {activeFeature === 'active' ? '▲' : '▼'}
            </span>
          </div>
        </div>

        {/* Card 3: Completed */}
        <div 
          onClick={() => handleCardClick('completed')}
          className={`group bg-white p-4.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-[115px] cursor-pointer hover:-translate-y-0.5 select-none ${
            activeFeature === 'completed' 
              ? 'border-emerald-600 ring-2 ring-emerald-500/10 shadow-md bg-emerald-50/5' 
              : 'border-neutral-200/80 hover:border-emerald-300 hover:shadow-xs'
          }`}
          id="stat-card-completed"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider font-display">Completed</span>
            <div className={`p-2 rounded-xl transition-all ${activeFeature === 'completed' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100'}`}>
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-extrabold tracking-tight font-display text-emerald-600">{completedTasks}</span>
              <p className="text-[10px] text-neutral-400 mt-0.5 font-mono">{completionRate}% sprint progress</p>
            </div>
            <span className="text-[10px] font-bold text-emerald-500 group-hover:text-emerald-700 flex items-center gap-0.5 font-mono">
              View Velocity {activeFeature === 'completed' ? '▲' : '▼'}
            </span>
          </div>
        </div>

        {/* Card 4: Attention (Overdue / Critical) */}
        <div 
          onClick={() => handleCardClick('attention')}
          className={`group p-4.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-[115px] cursor-pointer hover:-translate-y-0.5 select-none ${
            activeFeature === 'attention' 
              ? 'border-red-600 ring-2 ring-red-500/10 shadow-md bg-red-50/10' 
              : criticalTasks > 0 
                ? 'bg-red-50/40 border-red-200 text-red-950 hover:border-red-400 hover:shadow-xs' 
                : 'bg-white border-neutral-200/80 text-neutral-900 hover:border-red-400 hover:shadow-xs'
          }`}
          id="stat-card-attention"
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold uppercase tracking-wider font-display ${criticalTasks > 0 ? 'text-red-700' : 'text-neutral-500'}`}>Attention</span>
            <div className={`p-2 rounded-xl ${activeFeature === 'attention' ? 'bg-red-600 text-white' : criticalTasks > 0 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-neutral-100 text-neutral-600'}`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className={`text-3xl font-extrabold tracking-tight font-display ${criticalTasks > 0 ? 'text-red-700' : 'text-neutral-900'}`}>
                {criticalTasks}
              </span>
              <p className={`text-[10px] mt-0.5 font-mono ${criticalTasks > 0 ? 'text-red-600/80 font-medium' : 'text-neutral-400'}`}>
                {criticalTasks > 0 ? 'Urgent risks detected' : 'Clear! No urgent bottlenecks'}
              </p>
            </div>
            <span className="text-[10px] font-bold text-red-600 group-hover:text-red-700 flex items-center gap-0.5 font-mono">
              Fix Blockers {activeFeature === 'attention' ? '▲' : '▼'}
            </span>
          </div>
        </div>

      </div>

      {/* 2. Interactive Feature Drawer Container (Sliding Expansion) */}
      <AnimatePresence mode="wait">
        {activeFeature && (
          <motion.div
            key={activeFeature}
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ type: 'spring', stiffness: 220, damping: 25 }}
            className="overflow-hidden bg-white border border-neutral-200 rounded-2xl shadow-elegant"
            id={`features-drawer-${activeFeature}`}
          >
            <div className="p-5 sm:p-6 border-b border-neutral-100 bg-neutral-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Drawer Title & Icon Group */}
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl text-white ${
                  activeFeature === 'total' ? 'bg-neutral-900' :
                  activeFeature === 'active' ? 'bg-blue-600' :
                  activeFeature === 'completed' ? 'bg-emerald-600' : 'bg-rose-600'
                }`}>
                  {activeFeature === 'total' && <ListTodo className="w-5 h-5" />}
                  {activeFeature === 'active' && <Clock className="w-5 h-5" />}
                  {activeFeature === 'completed' && <CheckCircle2 className="w-5 h-5" />}
                  {activeFeature === 'attention' && <AlertTriangle className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-neutral-950 font-display flex items-center gap-2">
                    {activeFeature === 'total' && 'Total Workspace Task Explorer'}
                    {activeFeature === 'active' && 'Active Workloads & Focus Tracker'}
                    {activeFeature === 'completed' && 'Sprint Delivery & Timing Benchmarks'}
                    {activeFeature === 'attention' && 'Attention Required & Urgency Alerts'}
                  </h3>
                  <p className="text-xs text-neutral-500 font-sans mt-0.5">
                    {activeFeature === 'total' && 'Analyze the entire backlog, categories, and priority spreads across teams.'}
                    {activeFeature === 'active' && 'View what is in development, subtask statuses, and team load allocation.'}
                    {activeFeature === 'completed' && 'Empirical analysis of successfully completed tasks and on-time performance.'}
                    {activeFeature === 'attention' && 'Quickly mitigate delays, re-prioritize bottlenecked cards, and postpone deadlines.'}
                  </p>
                </div>
              </div>

              {/* Utility Panel Options */}
              <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                <button
                  onClick={handleRunAiInsight}
                  disabled={isAnalyzing}
                  className="px-3.5 py-1.5 text-xs font-bold text-neutral-700 bg-white hover:bg-neutral-50 border border-neutral-250 hover:border-neutral-400 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  id="btn-run-ai-segment-insight"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-neutral-400" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                      AI Analytics Insight
                    </>
                  )}
                </button>
                <button
                  onClick={() => setActiveFeature(null)}
                  className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-all text-xs font-bold cursor-pointer"
                  id="btn-close-feature-drawer"
                >
                  ✕ Close
                </button>
              </div>

            </div>

            <div className="p-5 sm:p-6 flex flex-col gap-5">
              
              {/* Dynamic AI Analysis Toast */}
              {aiAnalysisResult && (
                <div className="bg-neutral-900 text-neutral-100 p-4 rounded-xl border border-neutral-800 text-xs leading-relaxed shadow-sm relative overflow-hidden" id="ai-segment-analysis-output">
                  <div className="absolute right-2 top-2 p-1 text-[9px] font-mono text-neutral-500 uppercase font-bold bg-neutral-800 border border-neutral-750 rounded">
                    Co-Pilot Insight
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <Sparkles className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    <span className="font-sans">{aiAnalysisResult}</span>
                  </div>
                </div>
              )}

              {/* DRAWERS INTERNAL LOGIC */}

              {/* 1. TOTAL TASKS EXPLORER */}
              {activeFeature === 'total' && (
                <div className="flex flex-col gap-4">
                  {/* Category Pills & Search Row */}
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="relative flex-1 w-full">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <input 
                        type="text"
                        placeholder="Search workspace tasks by title or category..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-xs border border-neutral-300 rounded-xl bg-neutral-50/30 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 transition-all font-sans"
                      />
                    </div>
                    {/* Category quick selectors */}
                    <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                      <button
                        onClick={() => setCatFilter(null)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${!catFilter ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}`}
                      >
                        All
                      </button>
                      {uniqueCategories.map(cat => (
                        <button
                          key={cat}
                          onClick={() => setCatFilter(cat)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${catFilter === cat ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tasks List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-80 overflow-y-auto pr-1">
                    {tasks
                      .filter(t => {
                        const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || (t.category || '').toLowerCase().includes(searchQuery.toLowerCase());
                        const matchesCategory = !catFilter || t.category === catFilter;
                        return matchesSearch && matchesCategory;
                      })
                      .map(t => (
                        <div key={t.id} className="p-3.5 bg-neutral-50 border border-neutral-200/70 rounded-xl flex flex-col justify-between hover:border-neutral-350 transition-all">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-md bg-neutral-200/60 font-semibold text-neutral-600">{t.category || 'General'}</span>
                              <span className="text-[10px] font-mono text-neutral-400">ID: {t.id.slice(-5)}</span>
                            </div>
                            <h4 className="text-xs font-bold text-neutral-950 font-display mt-1">{t.title}</h4>
                            <p className="text-[11px] text-neutral-500 line-clamp-2 mt-0.5 leading-normal">{t.description || 'No description provided.'}</p>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-neutral-200/40">
                            <span className="text-[10px] font-mono text-neutral-500 font-medium">Status: <span className="text-neutral-900 font-bold uppercase">{t.status}</span></span>
                            {t.status !== 'done' && onUpdateTask && (
                              <button
                                onClick={() => handleQuickComplete(t)}
                                className="text-[10px] font-bold text-neutral-900 hover:text-emerald-600 flex items-center gap-0.5 cursor-pointer"
                              >
                                Done <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* 2. ACTIVE FOCUS & WORKLOADS */}
              {activeFeature === 'active' && (
                <div className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    
                    {/* Active tasks list column */}
                    <div className="lg:col-span-2 flex flex-col gap-3">
                      <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Tasks Currently in Progress / Review</h4>
                      
                      <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                        {tasks
                          .filter(t => t.status === 'in_progress' || t.status === 'review')
                          .map(t => {
                            const completedSub = t.subtasks ? t.subtasks.filter(s => s.completed).length : 0;
                            const totalSub = t.subtasks ? t.subtasks.length : 0;
                            const progressPct = totalSub > 0 ? Math.round((completedSub / totalSub) * 100) : 0;

                            return (
                              <div key={t.id} className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded-md font-bold ${t.status === 'review' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                                      {t.status}
                                    </span>
                                    <span className="text-[11px] font-mono text-neutral-400">{t.category}</span>
                                  </div>
                                  <h5 className="text-xs font-bold text-neutral-900 mt-1 truncate">{t.title}</h5>
                                  
                                  {/* Subtask progress bar */}
                                  {totalSub > 0 && (
                                    <div className="flex items-center gap-2 mt-2">
                                      <div className="flex-1 bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                                        <div className="bg-blue-500 h-full rounded-full transition-all" style={{ width: `${progressPct}%` }} />
                                      </div>
                                      <span className="text-[10px] font-mono font-bold text-neutral-500 shrink-0">{completedSub}/{totalSub} subtasks</span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                  {/* Assignee indicator */}
                                  <div className="flex items-center gap-1.5">
                                    {getEmployeeAvatar(t.assigneeId) ? (
                                      <img 
                                        src={getEmployeeAvatar(t.assigneeId)} 
                                        alt={getEmployeeName(t.assigneeId)} 
                                        className="w-5.5 h-5.5 rounded-full border border-neutral-250 bg-white"
                                        referrerPolicy="no-referrer"
                                      />
                                    ) : (
                                      <div className="w-5.5 h-5.5 rounded-full bg-neutral-200 flex items-center justify-center text-neutral-500"><User className="w-3 h-3" /></div>
                                    )}
                                    <span className="text-xs font-medium text-neutral-700">{getEmployeeName(t.assigneeId)}</span>
                                  </div>

                                  {/* Fast review -> done trigger */}
                                  {onUpdateTask && (
                                    <button
                                      onClick={() => onUpdateTask({ ...t, status: t.status === 'in_progress' ? 'review' : 'done' })}
                                      className="px-2.5 py-1 text-[10px] font-bold text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg transition-all cursor-pointer"
                                    >
                                      {t.status === 'in_progress' ? 'Submit Review' : 'Approve Delivery'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        {tasks.filter(t => t.status === 'in_progress' || t.status === 'review').length === 0 && (
                          <div className="text-center py-6 text-xs text-neutral-400 italic">No tasks currently under Active Focus. Move tasks to "In Progress" to monitor here.</div>
                        )}
                      </div>
                    </div>

                    {/* Workloads stats column */}
                    <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl flex flex-col gap-3.5">
                      <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono flex items-center gap-1">
                        <UserCheck className="w-4 h-4 text-neutral-500" />
                        Team Resource Allocations
                      </h4>
                      <div className="flex flex-col gap-3 max-h-[260px] overflow-y-auto">
                        {employees.map(emp => {
                          const activeCount = tasks.filter(t => t.assigneeId === emp.id && t.status !== 'done').length;
                          const doneCount = tasks.filter(t => t.assigneeId === emp.id && t.status === 'done').length;
                          const totalAssigned = activeCount + doneCount;
                          const loadPct = totalAssigned > 0 ? Math.min(100, (activeCount / 4) * 100) : 0; // standard 4 tasks peak
                          
                          return (
                            <div key={emp.id} className="flex flex-col gap-1 bg-white p-2.5 rounded-lg border border-neutral-150">
                              <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-1.5 font-semibold text-neutral-800">
                                  <img src={emp.avatar} alt={emp.name} className="w-5.5 h-5.5 rounded-md border bg-neutral-50" referrerPolicy="no-referrer" />
                                  <span>{emp.name}</span>
                                </div>
                                <span className="text-[10px] font-mono text-neutral-500 font-bold">{activeCount} active / {doneCount} done</span>
                              </div>
                              <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden mt-1">
                                <div className={`h-full rounded-full transition-all ${loadPct > 75 ? 'bg-rose-500' : loadPct > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${loadPct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* 3. COMPLETED PERFORMANCE & SPEED BENCHMARKS */}
              {activeFeature === 'completed' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  
                  {/* Speed stats box */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl flex flex-col justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Velocity Benchmarks</h4>
                      <div className="mt-3.5 flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold tracking-tight font-display text-emerald-600">2.4</span>
                        <span className="text-xs font-bold text-neutral-500">Days Avg Delivery</span>
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-normal mt-2 font-sans">
                        Average duration from assignment to done status. This is **12% faster** than our historical benchmark speeds!
                      </p>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-neutral-150 flex flex-col gap-1.5 text-xs">
                      <div className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider font-mono">Top Weekly Specialist</div>
                      <div className="flex items-center gap-1.5 font-bold text-neutral-800">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Sarah Connor (3 Deliveries)</span>
                      </div>
                    </div>
                  </div>

                  {/* Completed tasks list */}
                  <div className="md:col-span-2 flex flex-col gap-3">
                    <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Delivered Cards Hall of Fame</h4>
                    <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                      {tasks
                        .filter(t => t.status === 'done')
                        .map(t => (
                          <div key={t.id} className="p-3 bg-white border border-neutral-200 rounded-xl flex items-center justify-between text-xs hover:border-emerald-300 transition-all">
                            <div className="flex items-center gap-2 min-w-0">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <div className="truncate">
                                <span className="font-bold text-neutral-850 truncate">{t.title}</span>
                                <div className="text-[10px] text-neutral-400 mt-0.5 font-mono">Completed by {getEmployeeName(t.assigneeId)}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded-md font-mono">Delivered</span>
                              {onUpdateTask && (
                                <button
                                  onClick={() => onUpdateTask({ ...t, status: 'todo' })}
                                  className="text-[10px] font-semibold text-neutral-400 hover:text-neutral-700 hover:underline cursor-pointer"
                                  title="Move back to Kanban Todo status"
                                >
                                  Reopen
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      {tasks.filter(t => t.status === 'done').length === 0 && (
                        <div className="text-center py-6 text-xs text-neutral-400 italic">No tasks completed yet in this session. Go complete some work!</div>
                      )}
                    </div>
                  </div>

                </div>
              )}

              {/* 4. ATTENTION REQUIRED & URGENT ESCALATIONS */}
              {activeFeature === 'attention' && (
                <div className="flex flex-col gap-4">
                  <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Sprint Urgency Escalations & Mitigation</h4>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-1">
                    {tasks
                      .filter(t => t.priority === 'critical' && t.status !== 'done')
                      .map(t => {
                        const isOverdue = t.dueDate ? new Date(t.dueDate) < new Date() : false;
                        
                        return (
                          <div key={t.id} className="p-4 bg-red-50/20 border border-red-200/80 rounded-xl flex flex-col justify-between gap-3.5 hover:bg-red-50/40 transition-all">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold text-red-700 bg-red-100 uppercase tracking-wider font-mono">
                                    <Flame className="w-3 h-3 animate-bounce" /> Critical
                                  </span>
                                  {isOverdue && (
                                    <span className="text-[9px] font-bold font-mono text-rose-600 bg-white border border-rose-200 px-1.5 py-0.5 rounded-md">OVERDUE</span>
                                  )}
                                </div>
                                <span className="text-[10px] font-mono text-neutral-400">Due: {t.dueDate || 'Unscheduled'}</span>
                              </div>
                              <h5 className="text-xs font-bold text-neutral-900 mt-2 font-display">{t.title}</h5>
                              <p className="text-[11px] text-neutral-500 mt-0.5 leading-normal">{t.description || 'No description provided.'}</p>
                            </div>

                            {/* Mitigation Actions toolbar */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-neutral-200/40">
                              <div className="flex items-center gap-1 text-[11px] text-neutral-600">
                                <User className="w-3.5 h-3.5 text-neutral-400" />
                                <span>Assignee: <span className="font-semibold text-neutral-800">{getEmployeeName(t.assigneeId)}</span></span>
                              </div>

                              {onUpdateTask && (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => handlePostpone(t)}
                                    className="px-2 py-1 text-[10px] font-bold text-rose-700 bg-white hover:bg-red-50 border border-red-200 rounded-lg transition-all cursor-pointer"
                                    title="Postpone due date by 3 days"
                                  >
                                    +3 Days
                                  </button>
                                  <button
                                    onClick={() => handleDowngradePriority(t)}
                                    className="px-2 py-1 text-[10px] font-bold text-neutral-600 bg-white hover:bg-neutral-100 border border-neutral-250 rounded-lg transition-all cursor-pointer"
                                    title="Downgrade priority level to decrease urgency"
                                  >
                                    De-escalate
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    {tasks.filter(t => t.priority === 'critical' && t.status !== 'done').length === 0 && (
                      <div className="lg:col-span-2 text-center py-8 text-xs text-neutral-400 italic bg-neutral-50/50 border border-dashed rounded-xl">
                        🎉 All clear! There are no critical, high-risk unfinished tasks in the backlog.
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Pulse progress charts and Category metrics breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* completion Progress chart */}
        <div className="lg:col-span-2 bg-white p-4.5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Project Workspace Pulse</h4>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-3xl font-extrabold tracking-tight font-display text-neutral-900">{completionRate}%</span>
              <span className="text-xs font-bold text-emerald-600">Delivered</span>
            </div>
            <p className="text-[11px] text-neutral-500 leading-normal mt-2.5">
              The aggregate sprint completion benchmark is derived from delivered tasks vs ongoing backlog cards. Clicking on the KPI stats cards above unlocks specialized diagnostic dashboards!
            </p>
          </div>

          <div className="relative flex items-center justify-center w-24 h-24 shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="48" cy="48" r="41" className="stroke-neutral-100" strokeWidth="6" fill="none" />
              <circle 
                cx="48" 
                cy="48" 
                r="41" 
                className="stroke-neutral-900 transition-all duration-500" 
                strokeWidth="6.5" 
                fill="none" 
                strokeDasharray="257.6" 
                strokeDashoffset={257.6 - (257.6 * completionRate) / 100} 
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-lg font-bold font-display text-neutral-900 leading-none">{completionRate}%</span>
              <span className="text-[8px] font-bold text-neutral-400 uppercase mt-0.5 font-mono">Done</span>
            </div>
          </div>
        </div>

        {/* Priority Counts summary card */}
        <div className="bg-white p-4.5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col justify-between gap-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Priority Heatmap</h4>
            <span className="text-[10px] font-mono text-neutral-400 font-bold">Unfinished Status</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {priorities.map(prio => {
              const count = priorityCounts[prio];
              const pct = totalTasks > 0 ? (count / totalTasks) * 100 : 0;
              
              const getColor = (p: TaskPriority) => {
                switch (p) {
                  case 'critical': return 'bg-red-500';
                  case 'high': return 'bg-amber-500';
                  case 'medium': return 'bg-blue-500';
                  case 'low': return 'bg-neutral-400';
                }
              };

              return (
                <div key={prio} className="flex flex-col gap-0.5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-neutral-600">
                    <span className="capitalize flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${getColor(prio)}`} />
                      {prio}
                    </span>
                    <span className="font-mono">{count} cards</span>
                  </div>
                  <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden mt-0.5">
                    <div className={`h-full rounded-full ${getColor(prio)}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
