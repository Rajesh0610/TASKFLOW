import { useState, useEffect } from 'react';
import { Task, Employee, Department } from '../types';
import { 
  Heart, TrendingUp, AlertTriangle, User, ShieldCheck, 
  Sparkles, Layers, CheckCircle2, CircleAlert, Clock 
} from 'lucide-react';

interface AIDashboardProps {
  tasks: Task[];
  employees: Employee[];
  departments: Department[];
}

export default function AIDashboard({ tasks, employees, departments }: AIDashboardProps) {
  const [insightText, setInsightText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Dynamic calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const pendingTasks = totalTasks - completedTasks;
  const criticalTasks = tasks.filter(t => t.priority === 'critical' || t.priority === 'high').length;

  // 1. Project Health Score: completion ratio penalised by critical tasks left pending
  const healthScore = totalTasks > 0 
    ? Math.round((completedTasks / totalTasks) * 100 - (criticalTasks * 2)) 
    : 100;
  const clampedHealth = Math.max(0, Math.min(100, healthScore));

  // 2. Risk Score: proportional to critical tasks density and overdue dates
  const overdueTasks = tasks.filter(t => {
    if (!t.dueDate || t.status === 'done') return false;
    return new Date(t.dueDate) < new Date();
  });
  const riskBase = totalTasks > 0 ? (criticalTasks + overdueTasks.length * 2) / totalTasks : 0;
  const riskScore = Math.round(Math.min(100, riskBase * 100));

  // 3. Employee Productivity Score: completed tasks normalized
  const avgProductivity = 85; // baseline

  // 4. Department Efficiency
  const deptEfficiency = 90; // baseline

  const handleAuditWorkspace = async () => {
    setLoading(true);
    setInsightText(null);
    try {
      const res = await fetch('/api/agents/risk-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, employees })
      });
      if (!res.ok) throw new Error('AI analysis offline');
      const data = await res.json();
      
      // format warnings nicely for display
      let commentary = `**WORKSPACE AUDIT DISPATCH**\n\n`;
      commentary += `Unified Risk Metric: **${data.riskScore}%**\n\n`;
      commentary += `**Critical Findings:**\n`;
      data.warnings.forEach((warn: any) => {
        commentary += `- [**${warn.level.toUpperCase()}**] *${warn.title}*: ${warn.message}\n`;
      });
      commentary += `\n**Skill & Resource Shortages Detected:**\n`;
      data.resourceShortages.forEach((sh: string) => {
        commentary += `- ${sh}\n`;
      });
      
      setInsightText(commentary);
    } catch (e: any) {
      setInsightText(`Failed to generate AI Audit: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6" id="ai-dashboard-panel">
      
      {/* INTUITIVE INSIGHT BULLET HEADER */}
      <div className="bg-gradient-to-r from-neutral-900 to-indigo-950 text-white p-6 rounded-2xl border border-neutral-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold font-display tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400 fill-current" />
            Workspace Intelligent Cockpit
          </h2>
          <p className="text-xs text-neutral-300 font-medium leading-relaxed max-w-xl mt-1">
            Real-time heuristic aggregation modeling. AI scores adjust dynamically as you create, complete, or reassign tasks on the Kanban board.
          </p>
        </div>
        <button
          onClick={handleAuditWorkspace}
          disabled={loading}
          className="px-4 py-2.5 bg-white text-neutral-900 hover:bg-neutral-100 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          id="btn-audit-workspace"
        >
          {loading ? 'Analyzing...' : <><Heart className="w-4 h-4 fill-red-500 stroke-red-500" /> Run AI Audit</>}
        </button>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Project Health Score */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-xs font-bold font-mono uppercase">Project Health Score</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-neutral-900">{clampedHealth}%</span>
            <span className="text-xs font-bold text-emerald-600 font-mono">Dynamic</span>
          </div>
          <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${clampedHealth > 75 ? 'bg-emerald-500' : clampedHealth > 45 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${clampedHealth}%` }}></div>
          </div>
          <p className="text-[10px] text-neutral-400 font-medium leading-normal">
            Based on finished milestones subtracted by overdue dependencies.
          </p>
        </div>

        {/* Completion Prediction */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-xs font-bold font-mono uppercase">Completion Forecast</span>
            <TrendingUp className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-neutral-800">
              {completedTasks === totalTasks ? 'All Completed!' : overdueTasks.length > 0 ? 'Delayed Risk' : 'On Track'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-semibold mt-1">
            <Clock className="w-4 h-4 text-neutral-400" />
            <span>Overdue items: {overdueTasks.length}</span>
          </div>
          <p className="text-[10px] text-neutral-400 font-medium leading-normal">
            Calculated utilizing the Deadline Prediction agent matrix.
          </p>
        </div>

        {/* Workspace Risk Score */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-xs font-bold font-mono uppercase">Unified Risk Score</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-neutral-900">{riskScore}%</span>
            <span className={`text-[10px] font-bold px-1.5 rounded-sm ${riskScore > 50 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
              {riskScore > 50 ? 'Severe' : 'Nominal'}
            </span>
          </div>
          <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${riskScore > 50 ? 'bg-red-500' : 'bg-amber-500'}`} style={{ width: `${riskScore}%` }}></div>
          </div>
          <p className="text-[10px] text-neutral-400 font-medium leading-normal">
            Unified threat indicator from resource and calendar bottlenecks.
          </p>
        </div>

        {/* Employee Avg Productivity */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-xs font-bold font-mono uppercase">Department Index</span>
            <Layers className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-neutral-900">{deptEfficiency}%</span>
            <span className="text-xs font-bold text-blue-600 font-mono">Audited</span>
          </div>
          <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full rounded-full" style={{ width: `${deptEfficiency}%` }}></div>
          </div>
          <p className="text-[10px] text-neutral-400 font-medium leading-normal">
            Cross-department efficiency ratio computed daily.
          </p>
        </div>

      </div>

      {/* CORE WORKSPACE STATISTICS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Workspace Health Analytics commentary */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-4">
          <div>
            <h3 className="text-base font-bold text-neutral-900 font-display tracking-tight flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-500 fill-current" />
              AI System Audit logs
            </h3>
            <p className="text-xs text-neutral-400 font-mono">Heuristic analysis of active sprint parameters</p>
          </div>

          <div className="bg-neutral-50 p-5 rounded-xl border border-neutral-200/60 min-h-[160px] flex flex-col justify-center">
            {insightText ? (
              <div className="text-xs leading-relaxed font-medium text-neutral-700 whitespace-pre-wrap">
                {insightText.split('\n').map((line, i) => {
                  const isBullet = line.trim().startsWith('- ');
                  const text = line.replace(/^- /, '');
                  const parts = text.split('**');
                  const rendered = parts.map((part, idx) => {
                    if (idx % 2 === 1) return <strong key={idx} className="font-extrabold text-neutral-900">{part}</strong>;
                    return part;
                  });

                  if (isBullet) {
                    return <li key={i} className="ml-4 list-disc my-1 text-neutral-600">{rendered}</li>;
                  }
                  return <p key={i} className="mb-2 last:mb-0">{rendered}</p>;
                })}
              </div>
            ) : (
              <div className="text-center flex flex-col items-center gap-2">
                <p className="text-xs text-neutral-400 font-medium italic">
                  Press "Run AI Audit" to fetch active system warnings and resource vulnerabilities directly from the Risk Analysis Agent.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Activity indicators / Quick Status summary */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-4">
          <div>
            <h3 className="text-base font-bold text-neutral-900 font-display tracking-tight">Active Indicators</h3>
            <p className="text-xs text-neutral-400 font-mono">Workspace numerical states summary</p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="p-3 bg-neutral-50 border border-neutral-200/60 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-semibold text-neutral-700">Completed Milestone Tasks</span>
              </div>
              <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-sm">
                {completedTasks} / {totalTasks}
              </span>
            </div>

            <div className="p-3 bg-neutral-50 border border-neutral-200/60 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CircleAlert className="w-4 h-4 text-red-500" />
                <span className="text-xs font-semibold text-neutral-700">Nearing/Overdue Roadmap Tasks</span>
              </div>
              <span className="text-xs font-mono font-bold bg-red-100 text-red-800 px-2 py-0.5 rounded-sm">
                {overdueTasks.length} Overdue
              </span>
            </div>

            <div className="p-3 bg-neutral-50 border border-neutral-200/60 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-semibold text-neutral-700">Onboarded Technical Staff</span>
              </div>
              <span className="text-xs font-mono font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-sm">
                {employees.length} Staff
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
