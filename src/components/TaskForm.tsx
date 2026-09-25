import React, { useState, useEffect } from 'react';
import { Task, TaskPriority, TaskStatus, SubTask, Employee } from '../types';
import { X, Plus, Trash2, Calendar, Tag, AlertCircle, Sparkles, UserCheck } from 'lucide-react';

interface TaskFormProps {
  taskToEdit?: Task | null;
  defaultStatus?: TaskStatus;
  employees: Employee[];
  tasks: Task[];
  onSave: (taskData: Omit<Task, 'id' | 'createdAt'> & { id?: string }) => void;
  onClose: () => void;
}

const CATEGORIES = ['Feature', 'Bug', 'Design', 'Marketing', 'Research', 'Content', 'Operations'];

export default function TaskForm({ taskToEdit, defaultStatus, employees, tasks, onSave, onClose }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus || 'todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState('Feature');
  const [dueDate, setDueDate] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [error, setError] = useState('');
  const [aiNotice, setAiNotice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Populate form if editing
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description);
      setStatus(taskToEdit.status);
      setPriority(taskToEdit.priority);
      setCategory(taskToEdit.category || 'Feature');
      setDueDate(taskToEdit.dueDate || '');
      setAssigneeId(taskToEdit.assigneeId || '');
      setSubtasks(taskToEdit.subtasks || []);
    } else {
      // Defaults for new task
      setTitle('');
      setDescription('');
      setStatus(defaultStatus || 'todo');
      setPriority('medium');
      setCategory('Feature');
      setDueDate('');
      setAssigneeId('');
      setSubtasks([]);
    }
    setError('');
    setAiNotice('');
  }, [taskToEdit, defaultStatus]);

  const handleAutoAssign = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!title.trim()) {
       setError('Please provide a task title first so the assignment agent can analyze skills context.');
       return;
    }
    setAiLoading(true);
    setAiNotice('');
    setError('');
    try {
      const res = await fetch('/api/agents/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: { title, description, category, priority },
          employees,
          tasks: tasks
        })
      });
      if (!res.ok) throw new Error('AI Auto-Assign is currently offline');
      const data = await res.json();
      if (data.recommendedEmployeeId) {
        setAssigneeId(data.recommendedEmployeeId);
        const empName = employees.find(e => e.id === data.recommendedEmployeeId)?.name || data.recommendedEmployeeId;
        setAiNotice(`🤖 **Smart Task Assignment Agent Recommendation:** Selected **${empName}**. Reason: ${data.explanation}`);
      } else {
        setError('No recommended assignee found.');
      }
    } catch (err: any) {
      setError(`AI Assignment failed: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSuggestPriority = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a task title first so the priority agent can analyze context.');
      return;
    }
    setAiLoading(true);
    setAiNotice('');
    setError('');
    try {
      const res = await fetch('/api/agents/recommend-priority', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, dueDate })
      });
      if (!res.ok) throw new Error('AI Priority suggest offline');
      const data = await res.json();
      if (data.recommendedPriority) {
        setPriority(data.recommendedPriority);
        setAiNotice(`🤖 **Priority Recommendation Agent Suggestion:** Assigned **${data.recommendedPriority.toUpperCase()}** priority. Reason: ${data.explanation}`);
      }
    } catch (err: any) {
      setError(`AI Priority recommendation failed: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newSub: SubTask = {
      id: crypto.randomUUID(),
      title: newSubtaskTitle.trim(),
      completed: false
    };

    setSubtasks([...subtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter(sub => sub.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    onSave({
      id: taskToEdit?.id,
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      category,
      dueDate,
      subtasks,
      assigneeId: assigneeId || undefined
    });
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs transition-opacity duration-300"
      id="task-form-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-elegant-lg border border-neutral-200/50 flex flex-col scale-100 transition-all duration-300"
        id="task-form-container"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-neutral-100">
          <h3 className="text-lg font-bold text-neutral-900 font-display tracking-tight">
            {taskToEdit ? 'Edit Task Workspace' : 'Add New Taskflow'}
          </h3>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-500 hover:text-neutral-800 transition-colors"
            id="close-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5 overflow-y-auto">
          {error && (
            <div className="bg-red-50 text-red-700 text-xs font-medium p-3 rounded-lg flex items-center gap-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-title-input" className="text-xs font-semibold text-neutral-700">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input 
              id="task-title-input"
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design app dashboard layouts"
              className="px-3.5 py-2 border border-neutral-300 rounded-lg text-sm bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-800 focus:border-neutral-800 transition-all placeholder:text-neutral-400"
              maxLength={100}
              required
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-desc-input" className="text-xs font-semibold text-neutral-700">
              Description
            </label>
            <textarea 
              id="task-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details about the goals or requirements..."
              rows={3}
              className="px-3.5 py-2 border border-neutral-300 rounded-lg text-sm bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-800 focus:border-neutral-800 transition-all placeholder:text-neutral-400 resize-none"
              maxLength={500}
            />
          </div>

          {/* AI NOTICE / STATUS CONTAINER */}
          {aiNotice && (
            <div className="bg-neutral-900 text-neutral-100 p-4 rounded-xl border border-neutral-800 text-xs flex gap-2.5 items-start">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-relaxed whitespace-pre-wrap">
                {aiNotice.split('**').map((part, idx) => idx % 2 === 1 ? <strong key={idx} className="font-extrabold text-white">{part}</strong> : part)}
              </div>
            </div>
          )}

          {/* ASSIGNEE FIELD WITH AI AGENT RECOMMENDATION */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-assignee-select" className="text-xs font-semibold text-neutral-700">
                Workspace Assignee
              </label>
              <select
                id="task-assignee-select"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
              >
                <option value="">Unassigned</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.skills.slice(0, 2).join(', ')})</option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={handleAutoAssign}
                disabled={aiLoading}
                className="flex-1 px-3 py-2 border border-indigo-200 hover:border-indigo-300 bg-indigo-50/50 text-indigo-700 hover:bg-indigo-50 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{aiLoading ? 'Analyzing...' : 'AI Auto-Assign'}</span>
              </button>

              <button
                type="button"
                onClick={handleSuggestPriority}
                disabled={aiLoading}
                className="flex-1 px-3 py-2 border border-neutral-200 hover:border-neutral-300 bg-neutral-50 hover:bg-neutral-100 text-neutral-700 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>{aiLoading ? 'Suggest' : 'Recommend Priority'}</span>
              </button>
            </div>
          </div>

          {/* Quick Select Grid (Status, Priority, Category) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Status */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-status-select" className="text-xs font-semibold text-neutral-700">
                Workflow Column
              </label>
              <select 
                id="task-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
              >
                <option value="backlog">Backlog</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Completed</option>
              </select>
            </div>

            {/* Priority */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-priority-select" className="text-xs font-semibold text-neutral-700">
                Priority Scale
              </label>
              <select 
                id="task-priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="critical">Critical State</option>
              </select>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-category-input" className="text-xs font-semibold text-neutral-700 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-neutral-400" />
                Category
              </label>
              <input 
                id="task-category-input"
                type="text"
                list="categories-list"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Category"
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
              />
              <datalist id="categories-list">
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

          </div>

          {/* Due Date */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-duedate-input" className="text-xs font-semibold text-neutral-700 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-neutral-400" />
              Due Date
            </label>
            <input 
              id="task-duedate-input"
              type="date" 
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="px-3.5 py-2 border border-neutral-300 rounded-lg text-sm bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
            />
          </div>

          {/* Checklist/Subtasks Section */}
          <div className="flex flex-col gap-2.5 border-t border-neutral-100 pt-4">
            <span className="text-xs font-semibold text-neutral-700">
              Task Checklist (Subtasks)
            </span>
            
            {/* Add Subtask Input Form */}
            <div className="flex gap-2">
              <input 
                type="text" 
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Add subtask item..."
                className="flex-1 px-3 py-1.5 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask(e);
                  }
                }}
              />
              <button 
                type="button"
                onClick={handleAddSubtask}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-black text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-all shrink-0 cursor-pointer"
                id="btn-add-subtask"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {/* Subtasks list */}
            {subtasks.length > 0 ? (
              <div className="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto bg-neutral-50 p-2.5 rounded-lg border border-neutral-200/40">
                {subtasks.map((sub, index) => (
                  <div 
                    key={sub.id} 
                    className="flex items-center justify-between gap-2 p-1.5 bg-white rounded-md border border-neutral-200/50 text-xs"
                    id={`subtask-item-container-${sub.id}`}
                  >
                    <span className="text-neutral-700 font-medium truncate">
                      {index + 1}. {sub.title}
                    </span>
                    <button 
                      type="button"
                      onClick={() => handleRemoveSubtask(sub.id)}
                      className="p-1 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded transition-all cursor-pointer"
                      id={`btn-remove-subtask-${sub.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-xs text-neutral-400 py-4 border border-dashed border-neutral-200 rounded-lg italic">
                No subtasks added yet. Break down your task into smaller steps!
              </div>
            )}
          </div>

          {/* Action buttons footer */}
          <div className="flex items-center justify-end gap-3 border-t border-neutral-100 pt-5 mt-2">
            <button 
              type="button"
              onClick={onClose}
              className="px-4.5 py-2 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-lg text-xs font-semibold transition-all cursor-pointer"
              id="btn-form-cancel"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-5 py-2 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-semibold transition-all shadow-sm cursor-pointer"
              id="btn-form-submit"
            >
              {taskToEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
