import { useState } from 'react';
import { Task, Employee, Department } from '../types';
import { 
  Cpu, ArrowRight, CheckCircle2, Play, AlertCircle, Sparkles, 
  UserCheck, Calendar, Activity, ListOrdered, FileText, ShieldAlert, Zap 
} from 'lucide-react';

interface AIAgentsPanelProps {
  tasks: Task[];
  employees: Employee[];
  departments: Department[];
  onUpdateTask: (task: Task) => void;
}

export default function AIAgentsPanel({ tasks, employees, departments, onUpdateTask }: AIAgentsPanelProps) {
  const [selectedAgent, setSelectedAgent] = useState<'assignment' | 'deadline' | 'workload' | 'progress' | 'risk'>('assignment');
  
  // Loading & Results states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Agent response states
  const [assignmentResult, setAssignmentResult] = useState<any>(null);
  const [deadlineResult, setDeadlineResult] = useState<any>(null);
  const [workloadResult, setWorkloadResult] = useState<any>(null);
  const [progressResult, setProgressResult] = useState<any>(null);
  const [riskResult, setRiskResult] = useState<any>(null);

  // Dropdown selectors
  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0]?.id || '');

  const triggerAssignmentAgent = async (taskId: string) => {
    if (!taskId) return;
    setLoading(true);
    setError(null);
    try {
      const taskObj = tasks.find(t => t.id === taskId);
      const res = await fetch('/api/agents/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: taskObj, employees, tasks })
      });
      if (!res.ok) throw new Error('Failed to run AI agent analysis.');
      const data = await res.json();
      setAssignmentResult({
        taskId,
        ...data
      });
    } catch (err: any) {
      setError(err.message || 'AI agent error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const applyAssignment = () => {
    if (!assignmentResult) return;
    const taskObj = tasks.find(t => t.id === assignmentResult.taskId);
    if (taskObj) {
      const updated = { ...taskObj, assigneeId: assignmentResult.recommendedEmployeeId };
      onUpdateTask(updated);
      alert(`Successfully assigned task to ${employees.find(e => e.id === assignmentResult.recommendedEmployeeId)?.name}!`);
      setAssignmentResult(null);
    }
  };

  const triggerDeadlineAgent = async (taskId: string) => {
    if (!taskId) return;
    setLoading(true);
    setError(null);
    try {
      const taskObj = tasks.find(t => t.id === taskId);
      const res = await fetch('/api/agents/predict-deadline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: taskObj, tasks })
      });
      if (!res.ok) throw new Error('Failed to run deadline risk analysis.');
      const data = await res.json();
      setDeadlineResult(data);
    } catch (err: any) {
      setError(err.message || 'AI agent error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const triggerWorkloadAgent = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/agents/balance-workload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, employees })
      });
      if (!res.ok) throw new Error('Failed to calculate balance distribution.');
      const data = await res.json();
      setWorkloadResult(data);
    } catch (err: any) {
      setError(err.message || 'AI agent error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const applyWorkloadRedistribution = (rec: any) => {
    const taskObj = tasks.find(t => t.id === rec.taskId);
    if (taskObj) {
      const updated = { ...taskObj, assigneeId: rec.recommendedAssigneeId };
      onUpdateTask(updated);
      alert(`Redistribution applied: "${rec.taskTitle}" moved to ${employees.find(e => e.id === rec.recommendedAssigneeId)?.name}`);
      // Remove recommendation from state
      setWorkloadResult((prev: any) => ({
        ...prev,
        recommendations: prev.recommendations.filter((r: any) => r.taskId !== rec.taskId)
      }));
    }
  };

  const triggerProgressAgent = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/agents/progress-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, employees })
      });
      if (!res.ok) throw new Error('Failed to generate progress summary.');
      const data = await res.json();
      setProgressResult(data);
    } catch (err: any) {
      setError(err.message || 'AI agent error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const triggerRiskAgent = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/agents/risk-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, employees })
      });
      if (!res.ok) throw new Error('Failed to compute risk factors.');
      const data = await res.json();
      setRiskResult(data);
    } catch (err: any) {
      setError(err.message || 'AI agent error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const AGENT_META = {
    assignment: {
      title: 'Smart Task Assignment Agent',
      icon: UserCheck,
      color: 'indigo',
      objective: 'Analyze employee technical skills, current active workload, and deadlines to auto-assign tasks to the most suitable team member.',
      input: 'Task details (Title, category, description, deadline, priority), complete list of active employees (with skills and roles).',
      logic: 'Uses the xAI Grok / Multi-Model AI Gateway structured response capability to evaluate skills congruence, penalize overloaded assignees, and return a single recommended member ID along with a thorough written explanation.',
      prompt: `Analyze employee skills to see if they align with the task category... Pick the single best employee's ID. Provide a confidence score and a comprehensive explanation...`,
      architecture: 'Express REST Router -> xAI Grok Gateway (with Gemini fallback) -> JSON Schema Validation -> Client Response Event Trigger'
    },
    deadline: {
      title: 'Deadline Prediction Agent',
      icon: Calendar,
      color: 'amber',
      objective: 'Calculate structural delay risks based on historical categories, subtask density, and remaining time before due date.',
      input: 'Individual task data (due date, priority, subtask lists with individual completed statuses).',
      logic: 'Analyzes task features and provides a delay percentage, alternative optimal deadline, and bulleted preventive mitigation plans.',
      prompt: `Predict whether the task will be delayed. Calculate a delay risk percentage. Suggest a realistic alternative deadline... Recommend 3 concrete preventive actions.`,
      architecture: 'Static Schema Parser -> LLM Inference Loop -> Confidence Factor Calibration -> Warning Logs'
    },
    workload: {
      title: 'Workload Balancing Agent',
      icon: Activity,
      color: 'emerald',
      objective: 'Audit and detect team members who are bottlenecked / overloaded vs. those underutilized, recommending reassignments.',
      input: 'All active project tasks, complete list of available company employees.',
      logic: 'Scans assigned workloads, spots extreme tasks concentration (especially high/critical items), and dynamically plans transfers.',
      prompt: `Identify employees assigned to too many tasks - designate as overloaded. Identify employees with few or no tasks... Formulate redistribution recommendations...`,
      architecture: 'Workload Metrics Evaluator -> xAI Grok Optimizer -> Recommendation Array Generator -> State Updater'
    },
    progress: {
      title: 'Progress Summary Agent',
      icon: FileText,
      color: 'blue',
      objective: 'Produce comprehensive executive summaries of active achievements, delayed indicators, and department productivity.',
      input: 'Full catalog of workspace tasks grouped by column status, complete list of departments & employees.',
      logic: 'Rolls up completion percentages and performance metrics into a cohesive weekly progress dispatch.',
      prompt: `Provide a beautiful executive summary of current accomplishments. Analyze team members' performance... Evaluate productivity scores.`,
      architecture: 'Weekly Aggregation Dispatch -> Context Chunking -> Summarizer Model Pipeline -> JSON Exporter'
    },
    risk: {
      title: 'Risk Analysis Agent',
      icon: ShieldAlert,
      color: 'rose',
      objective: 'Proactively identify systemic delayed projects, organizational resource bottlenecks, and general project health compromises.',
      input: 'All task records, priority distributions, employee workload logs.',
      logic: 'Performs a deep-learning style analysis on general timeline health to generate real-time categorized logs.',
      prompt: `Evaluate general workspace risk and assign a unified Risk Score. Produce warning logs with level 'info', 'warning', or 'danger'...`,
      architecture: 'Workspace Health Vector Matrix -> LLM Risk Estimator -> Alert Buffer Dispatch'
    }
  };

  const currentMeta = AGENT_META[selectedAgent];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="ai-agents-workspace">
      
      {/* LEFT SIDE: AGENTS SELECTOR LIST */}
      <div className="lg:col-span-1 flex flex-col gap-3">
        <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono mb-1">Intelligent Agent Fleet</h3>
        
        <div className="flex flex-row lg:flex-col gap-2.5 overflow-x-auto pb-2.5 lg:pb-0 scrollbar-none" id="agent-selector-carousel">
          {Object.entries(AGENT_META).map(([key, meta]) => {
            const Icon = meta.icon;
            const isSelected = selectedAgent === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setSelectedAgent(key as any);
                  setError(null);
                }}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer shrink-0 w-[240px] lg:w-full ${
                  isSelected 
                    ? 'bg-neutral-900 border-neutral-900 text-white shadow-md' 
                    : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300'
                }`}
                id={`btn-select-agent-${key}`}
              >
                <div className={`p-2 rounded-lg ${isSelected ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-500'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <h4 className="text-xs font-bold truncate">{meta.title}</h4>
                  <p className="text-[10px] text-neutral-400 truncate mt-0.5">Category: Enterprise PM</p>
                </div>
                <ArrowRight className={`w-3.5 h-3.5 opacity-60 hidden lg:block ${isSelected ? 'translate-x-0.5' : ''} transition-all`} />
              </button>
            );
          })}
        </div>

        {/* Future Improvements Widget */}
        <div className="bg-gradient-to-br from-indigo-50 to-neutral-50 p-4 rounded-xl border border-indigo-100 mt-4 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-indigo-800 font-bold text-xs">
            <Sparkles className="w-4 h-4" />
            <span>Future AI Agents Roadmap</span>
          </div>
          <p className="text-[11px] text-indigo-700 leading-relaxed">
            Easily expand your system by onboarding these agents:
          </p>
          <ul className="text-[10px] text-neutral-600 list-disc pl-4 space-y-1 font-medium">
            <li><strong>QA Automated Code Review Agent</strong> (Scans pull requests)</li>
            <li><strong>Financial Budget Forecasting Agent</strong> (Predicts burn rates)</li>
            <li><strong>Conflict Resolution Agent</strong> (Mediates overlapping schedules)</li>
          </ul>
        </div>
      </div>

      {/* RIGHT SIDE: AGENT DETAILS & INTERACTIVE WORKSPACE */}
      <div className="lg:col-span-3 flex flex-col gap-6">
        
        {/* INTERACTIVE WORKSPACE (PLAYGROUND) */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-neutral-100 text-neutral-800 rounded-xl">
                <currentMeta.icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-neutral-900 font-display tracking-tight">{currentMeta.title}</h2>
                <p className="text-[10px] text-neutral-400 font-mono flex items-center gap-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Agent status: operational
                </p>
              </div>
            </div>
          </div>

          {/* PLAYGROUND ACTIONS */}
          <div className="bg-neutral-50/50 p-5 rounded-xl border border-neutral-200/50">
            <div className="flex items-center gap-2 mb-4 text-xs font-bold text-neutral-800">
              <Zap className="w-4 h-4 text-neutral-600" />
              <span>Interactive Agent Console</span>
            </div>

            {selectedAgent === 'assignment' && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-xs font-semibold text-neutral-600">Select Workspace Task for Smart Assignment</label>
                    <select
                      value={selectedTaskId}
                      onChange={(e) => setSelectedTaskId(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-white"
                    >
                      <option value="">-- Choose a task --</option>
                      {tasks.map(t => (
                        <option key={t.id} value={t.id}>{t.title} ({t.category})</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => triggerAssignmentAgent(selectedTaskId)}
                    disabled={loading || !selectedTaskId}
                    className="w-full py-2 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                    id="btn-trigger-assignment"
                  >
                    {loading ? 'Analyzing...' : <><Play className="w-3.5 h-3.5 fill-current" /> Run Smart Assignment</>}
                  </button>
                </div>

                {/* Assignment Outcome */}
                {assignmentResult && (
                  <div className="mt-2 bg-indigo-50/30 border border-indigo-100 p-4 rounded-xl flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                        <span className="text-xs font-bold text-indigo-900">Agent Recommendation Outcome</span>
                      </div>
                      <span className="text-xs font-mono font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-md">
                        Confidence: {assignmentResult.confidenceScore}%
                      </span>
                    </div>

                    <div className="flex items-start gap-3 mt-1 bg-white p-3.5 border border-indigo-100/60 rounded-xl shadow-xs">
                      <img 
                        src={employees.find(e => e.id === assignmentResult.recommendedEmployeeId)?.avatar || "https://api.dicebear.com/7.x/adventurer/svg"} 
                        alt="Assignee" 
                        className="w-10 h-10 rounded-md border border-neutral-200"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h5 className="text-xs font-bold text-neutral-800">
                          Recommended assignee: {employees.find(e => e.id === assignmentResult.recommendedEmployeeId)?.name || 'Unknown Employee'}
                        </h5>
                        <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">
                          {assignmentResult.explanation}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end mt-1">
                      <button
                        onClick={applyAssignment}
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                        id="btn-apply-assignment"
                      >
                        Apply AI Assignment to Board
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedAgent === 'deadline' && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-xs font-semibold text-neutral-600">Select Workspace Task for Timeline Prediction</label>
                    <select
                      value={selectedTaskId}
                      onChange={(e) => setSelectedTaskId(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-white"
                    >
                      <option value="">-- Choose a task --</option>
                      {tasks.map(t => (
                        <option key={t.id} value={t.id}>{t.title} ({t.category})</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => triggerDeadlineAgent(selectedTaskId)}
                    disabled={loading || !selectedTaskId}
                    className="w-full py-2 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                    id="btn-trigger-deadline"
                  >
                    {loading ? 'Predicting...' : <><Play className="w-3.5 h-3.5 fill-current" /> Run Risk Predictor</>}
                  </button>
                </div>

                {deadlineResult && (
                  <div className="mt-2 bg-amber-50/30 border border-amber-100 p-4 rounded-xl flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900">Timeline & Delay Risk Profile</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${deadlineResult.isRiskHigh ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {deadlineResult.isRiskHigh ? 'High Risk Alert' : 'Low Risk Standard'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="bg-white p-3 rounded-xl border border-amber-100/60 shadow-xs flex flex-col gap-1 text-center">
                        <span className="text-[10px] font-mono text-neutral-400 font-semibold uppercase">Delay Risk Rating</span>
                        <span className={`text-2xl font-black ${deadlineResult.delayRiskPercent > 60 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {deadlineResult.delayRiskPercent}%
                        </span>
                      </div>
                      
                      <div className="bg-white p-3 rounded-xl border border-amber-100/60 shadow-xs flex flex-col gap-1 text-center md:col-span-2">
                        <span className="text-[10px] font-mono text-neutral-400 font-semibold uppercase">Suggested Buffer Deadline</span>
                        <span className="text-sm font-bold text-neutral-800 mt-1">
                          {deadlineResult.suggestedNewDeadline}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white p-3.5 border border-amber-100/60 rounded-xl shadow-xs flex flex-col gap-2">
                      <span className="text-xs font-bold text-neutral-700">Mitigation & Preventive Actions Recommended:</span>
                      <ul className="text-xs text-neutral-600 space-y-1.5 list-disc pl-4 font-medium">
                        {deadlineResult.preventiveActions.map((action: string, i: number) => (
                          <li key={i}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedAgent === 'workload' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-xs font-medium text-neutral-500">Pressing trigger will scan user workloads across all departments.</span>
                  <button
                    onClick={triggerWorkloadAgent}
                    disabled={loading}
                    className="px-4 py-2 bg-neutral-950 hover:bg-black text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                    id="btn-trigger-workload"
                  >
                    {loading ? 'Scanning...' : 'Analyze Workload Distribution'}
                  </button>
                </div>

                {workloadResult && (
                  <div className="mt-2 flex flex-col gap-4">
                    {/* Status overview */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-red-50/50 p-4 rounded-xl border border-red-100 flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-red-800 uppercase tracking-wider font-mono">Overloaded Team Members</span>
                        {workloadResult.overloadedEmployeeIds.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {workloadResult.overloadedEmployeeIds.map((id: string) => (
                              <span key={id} className="text-xs font-bold bg-white text-red-700 border border-red-200 px-2 py-0.5 rounded-md">
                                {employees.find(e => e.id === id)?.name || id}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-500 font-medium">No team members are currently overloaded.</span>
                        )}
                      </div>

                      <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider font-mono">Underutilized Team Members</span>
                        {workloadResult.underutilizedEmployeeIds.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {workloadResult.underutilizedEmployeeIds.map((id: string) => (
                              <span key={id} className="text-xs font-bold bg-white text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                                {employees.find(e => e.id === id)?.name || id}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-500 font-medium">No team members are underutilized.</span>
                        )}
                      </div>
                    </div>

                    {/* Redistribution recommendations */}
                    <div className="bg-white p-4 border border-neutral-200 rounded-xl shadow-xs flex flex-col gap-3">
                      <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider font-mono">Recommended Task Redistribution Transfers</h4>
                      {workloadResult.recommendations && workloadResult.recommendations.length > 0 ? (
                        <div className="flex flex-col gap-3 mt-1">
                          {workloadResult.recommendations.map((rec: any, idx: number) => (
                            <div key={idx} className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <span className="text-[10px] font-mono font-bold bg-neutral-200 text-neutral-700 px-1.5 py-0.5 rounded-sm">
                                  Task: {rec.taskTitle}
                                </span>
                                <div className="text-xs font-semibold text-neutral-700 mt-2 flex items-center gap-1.5 flex-wrap">
                                  <span>Transfer assignee:</span>
                                  <span className="text-red-700 bg-red-50 border border-red-100 px-1.5 rounded-sm">{employees.find(e => e.id === rec.originalAssigneeId)?.name || 'Unknown'}</span>
                                  <span>&rarr;</span>
                                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 rounded-sm">{employees.find(e => e.id === rec.recommendedAssigneeId)?.name || 'Unknown'}</span>
                                </div>
                                <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed italic font-medium">
                                  Reason: {rec.reason}
                                </p>
                              </div>
                              <button
                                onClick={() => applyWorkloadRedistribution(rec)}
                                className="px-3.5 py-1.5 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                              >
                                Apply Transfer
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400 font-medium italic">Workloads are perfectly balanced. No reassignments needed.</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedAgent === 'progress' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-xs font-medium text-neutral-500">Runs summary compiler rolling up active sprint parameters.</span>
                  <button
                    onClick={triggerProgressAgent}
                    disabled={loading}
                    className="px-4 py-2 bg-neutral-950 hover:bg-black text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                    id="btn-trigger-progress"
                  >
                    {loading ? 'Compiling Summary...' : 'Generate Progress Summary'}
                  </button>
                </div>

                {progressResult && (
                  <div className="mt-2 bg-blue-50/20 border border-blue-100 p-5 rounded-xl flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-900 flex items-center gap-1">
                        <FileText className="w-4 h-4 text-blue-600" />
                        Executive Sprint Accomplishment Dispatch
                      </span>
                      <div className="flex items-center gap-2 text-xs font-mono font-semibold">
                        <span className="bg-green-100 text-green-800 px-2 rounded-sm">{progressResult.completedCount} Completed</span>
                        <span className="bg-neutral-100 text-neutral-700 px-2 rounded-sm">{progressResult.pendingCount} Pending</span>
                      </div>
                    </div>

                    <div className="bg-white p-4 border border-blue-100/60 rounded-xl shadow-xs">
                      <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider font-mono mb-1.5">Executive Rollup Summary</h4>
                      <p className="text-xs text-neutral-600 leading-relaxed font-medium">
                        {progressResult.executiveSummary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Department productivity index */}
                      <div className="bg-white p-4 border border-blue-100/60 rounded-xl shadow-xs">
                        <h5 className="text-xs font-bold text-neutral-700 uppercase tracking-wider font-mono mb-3">Department Productivity Index</h5>
                        <div className="flex flex-col gap-3">
                          {progressResult.departmentProductivity.map((dept: any, i: number) => (
                            <div key={i} className="flex flex-col gap-1">
                              <div className="flex items-center justify-between text-xs font-semibold">
                                <span className="text-neutral-700">{dept.departmentName}</span>
                                <span className="text-blue-600">{dept.score}/100</span>
                              </div>
                              <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-blue-600 h-full rounded-full" style={{ width: `${dept.score}%` }}></div>
                              </div>
                              <p className="text-[10px] text-neutral-400 font-medium italic mt-0.5">{dept.comment}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Team performance feedback */}
                      <div className="bg-white p-4 border border-blue-100/60 rounded-xl shadow-xs">
                        <h5 className="text-xs font-bold text-neutral-700 uppercase tracking-wider font-mono mb-3">Team Member Productivity Feed</h5>
                        <div className="flex flex-col gap-3 max-h-[190px] overflow-y-auto">
                          {progressResult.teamPerformance.map((tp: any, i: number) => (
                            <div key={i} className="flex items-start gap-2 text-xs border-b border-neutral-100 pb-2 last:border-0 last:pb-0">
                              <span className="font-bold text-neutral-800 whitespace-nowrap">{tp.employeeName}:</span>
                              <p className="text-neutral-500 font-medium text-[11px] leading-relaxed">{tp.notes}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedAgent === 'risk' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-xs font-medium text-neutral-500">Audits organizational structures for future bottlenecks.</span>
                  <button
                    onClick={triggerRiskAgent}
                    disabled={loading}
                    className="px-4 py-2 bg-neutral-950 hover:bg-black text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                    id="btn-trigger-risk"
                  >
                    {loading ? 'Auditing Risks...' : 'Run Full Risk Assessment'}
                  </button>
                </div>

                {riskResult && (
                  <div className="mt-2 flex flex-col gap-4">
                    {/* Score Gauge */}
                    <div className="bg-white p-4 border border-neutral-200 rounded-xl shadow-xs flex flex-col md:flex-row items-center gap-4">
                      <div className="relative w-24 h-24 flex items-center justify-center">
                        {/* Circular ring chart */}
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="40" stroke="#f3f4f6" strokeWidth="8" fill="transparent" />
                          <circle cx="50" cy="50" r="40" stroke={riskResult.riskScore > 60 ? '#ef4444' : riskResult.riskScore > 35 ? '#f59e0b' : '#10b981'} strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * riskResult.riskScore) / 100} />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-2xl font-black text-neutral-900">{riskResult.riskScore}%</span>
                          <span className="text-[8px] uppercase tracking-wider font-mono text-neutral-400 font-bold">Risk index</span>
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-neutral-800">Unified Workspace Risk Vector Matrix</h4>
                        <p className="text-xs text-neutral-500 mt-1 leading-relaxed font-medium">
                          The Risk Analysis Agent has evaluated priority distribution, nearing milestones, and critical team load thresholds. Systems evaluate general vulnerability factors at {riskResult.riskScore}%.
                        </p>
                      </div>
                    </div>

                    {/* Alerts feed */}
                    <div className="bg-white p-4 border border-neutral-200 rounded-xl shadow-xs flex flex-col gap-3">
                      <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider font-mono">System Warning logs Generated</h4>
                      <div className="flex flex-col gap-2">
                        {riskResult.warnings.map((warn: any, i: number) => (
                          <div 
                            key={i} 
                            className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
                              warn.level === 'danger' ? 'bg-red-50/50 border-red-200 text-red-900' :
                              warn.level === 'warning' ? 'bg-amber-50/50 border-amber-200 text-amber-900' :
                              'bg-blue-50/50 border-blue-200 text-blue-900'
                            }`}
                          >
                            <AlertCircle className={`w-4 h-4 mt-0.5 shrink-0 ${
                              warn.level === 'danger' ? 'text-red-600' :
                              warn.level === 'warning' ? 'text-amber-600' :
                              'text-blue-600'
                            }`} />
                            <div>
                              <h5 className="text-xs font-bold">{warn.title}</h5>
                              <p className="text-[11px] font-medium opacity-80 mt-1 leading-relaxed">
                                {warn.message}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bottlenecks lists */}
                    <div className="bg-white p-4 border border-neutral-200 rounded-xl shadow-xs flex flex-col gap-2">
                      <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider font-mono">Critical Bottleneck Warnings</h4>
                      <ul className="text-xs text-neutral-600 space-y-1 list-disc pl-4 font-medium">
                        {riskResult.resourceShortages.map((short: string, i: number) => (
                          <li key={i} className="text-red-700 bg-red-50/30 px-2 py-0.5 rounded-md border border-red-100/40 w-fit">{short}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-xl flex items-center gap-2 mt-3">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Error running AI Agent context: {error}</span>
              </div>
            )}
          </div>

          {/* PROJECT ENGINEERING STUDY DIRECTIVE (FOR VIVA VOCE / ACADEMIC DEFENSE) */}
          <div className="border-t border-neutral-100 pt-5 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Academic Defense Specification Panel (MERN + AI Agents Integration)</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5 bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 text-xs">
                <span className="font-bold text-neutral-800 uppercase tracking-wider font-mono">Objective & Functionality</span>
                <p className="text-neutral-600 leading-relaxed font-medium">
                  {currentMeta.objective}
                </p>
                <span className="font-bold text-neutral-800 uppercase tracking-wider font-mono mt-3">Structured Input Vector</span>
                <p className="text-neutral-500 font-mono text-[10px] leading-relaxed">
                  {currentMeta.input}
                </p>
              </div>

              <div className="flex flex-col gap-1.5 bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 text-xs">
                <span className="font-bold text-neutral-800 uppercase tracking-wider font-mono">LLM Execution Prompt</span>
                <pre className="text-indigo-900 bg-indigo-50/50 p-2.5 border border-indigo-100 rounded-lg text-[9px] font-mono leading-relaxed whitespace-pre-wrap overflow-x-auto max-h-[140px]">
                  {currentMeta.prompt}
                </pre>
                <span className="font-bold text-neutral-800 uppercase tracking-wider font-mono mt-2">Architecture Path</span>
                <span className="text-[10px] text-neutral-500 font-mono font-bold bg-neutral-200/40 px-2 py-1 rounded-md w-fit">
                  {currentMeta.architecture}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
