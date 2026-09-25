import { Task, TaskPriority, TaskStatus, Employee } from '../types';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  CheckSquare, 
  Trash2, 
  Edit3, 
  AlertCircle 
} from 'lucide-react';
import { motion } from 'motion/react';

interface TaskCardProps {
  key?: string;
  task: Task;
  employees: Employee[];
  onMoveTask: (id: string, newStatus: TaskStatus) => void;
  onDeleteTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

export default function TaskCard({ 
  task, 
  employees,
  onMoveTask, 
  onDeleteTask, 
  onEditTask,
  onToggleSubtask
}: TaskCardProps) {
  
  // Priority styles
  const getPriorityBadge = (prio: TaskPriority) => {
    switch (prio) {
      case 'critical':
        return {
          bg: 'bg-red-50 text-red-700 border-red-200',
          dot: 'bg-red-500',
          label: 'Critical'
        };
      case 'high':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          dot: 'bg-amber-500',
          label: 'High'
        };
      case 'medium':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          dot: 'bg-blue-500',
          label: 'Medium'
        };
      case 'low':
      default:
        return {
          bg: 'bg-neutral-50 text-neutral-600 border-neutral-200',
          dot: 'bg-neutral-400',
          label: 'Low'
        };
    }
  };

  const priorityStyle = getPriorityBadge(task.priority);

  // Column transitions
  const statusOrder: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'review', 'done'];
  const currentIndex = statusOrder.indexOf(task.status);
  const canMoveLeft = currentIndex > 0;
  const canMoveRight = currentIndex < statusOrder.length - 1;

  const moveLeft = () => {
    if (canMoveLeft) {
      onMoveTask(task.id, statusOrder[currentIndex - 1]);
    }
  };

  const moveRight = () => {
    if (canMoveRight) {
      onMoveTask(task.id, statusOrder[currentIndex + 1]);
    }
  };

  // Subtasks progress calculations
  const totalSubtasks = task.subtasks.length;
  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  const progressPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Format due date elegantly
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  const isDueSoon = (() => {
    if (!task.dueDate || task.status === 'done') return false;
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    const diffTime = dueDate.getTime() - now.getTime();
    const diffHours = diffTime / (1000 * 60 * 60);
    return diffHours > 0 && diffHours <= 24;
  })();
  const formattedDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  }) : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="group bg-white rounded-xl border border-neutral-200/80 p-4.5 shadow-sm hover:shadow-elegant hover:border-neutral-300 transition-all duration-200 flex flex-col gap-3.5 relative overflow-hidden"
      id={`task-card-${task.id}`}
    >
      {/* Accent color strip for completed state vs critical priority */}
      {task.status === 'done' ? (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-emerald-500" />
      ) : task.priority === 'critical' ? (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-red-500 animate-pulse" />
      ) : null}

      {/* Top badges bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider font-display px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-bold border border-neutral-200/50">
            {task.category || 'General'}
          </span>
          {isDueSoon && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md animate-pulse shadow-2xs" id={`due-soon-badge-${task.id}`} title="Due within 24 hours!">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              Due &lt; 24h
            </span>
          )}
        </div>
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md border ${priorityStyle.bg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
          {priorityStyle.label}
        </span>
      </div>

      {/* Title & Description */}
      <div className="flex flex-col gap-1">
        <h4 className={`text-sm font-semibold text-neutral-800 tracking-tight leading-snug group-hover:text-black transition-colors ${task.status === 'done' ? 'line-through text-neutral-400 decoration-neutral-300' : ''}`}>
          {task.title}
        </h4>
        {task.description && (
          <p className={`text-xs text-neutral-500 line-clamp-2 leading-relaxed ${task.status === 'done' ? 'opacity-60' : ''}`}>
            {task.description}
          </p>
        )}
      </div>

      {/* Subtasks checklist preview */}
      {totalSubtasks > 0 && (
        <div className="flex flex-col gap-2 bg-neutral-50/70 p-2.5 rounded-lg border border-neutral-200/40">
          <div className="flex items-center justify-between text-[11px] font-medium text-neutral-600">
            <span className="flex items-center gap-1">
              <CheckSquare className="w-3.5 h-3.5 text-neutral-400" />
              Checklist
            </span>
            <span className="font-mono text-neutral-500">{completedSubtasks}/{totalSubtasks} ({progressPercent}%)</span>
          </div>
          
          {/* Progress bar */}
          <div className="w-full bg-neutral-200 rounded-full h-1.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${task.status === 'done' || progressPercent === 100 ? 'bg-emerald-500' : 'bg-neutral-700'}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Quick checklist list toggle - items show directly inside the card */}
          <div className="flex flex-col gap-1.5 mt-1">
            {task.subtasks.map(sub => (
              <label 
                key={sub.id} 
                className="flex items-center gap-2 text-[11px] text-neutral-600 cursor-pointer hover:text-neutral-900 transition-colors"
                id={`subtask-label-${sub.id}`}
              >
                <input 
                  type="checkbox" 
                  checked={sub.completed}
                  onChange={() => onToggleSubtask(task.id, sub.id)}
                  className="rounded border-neutral-300 text-neutral-800 focus:ring-neutral-500 w-3.5 h-3.5 accent-neutral-800"
                />
                <span className={sub.completed ? 'line-through text-neutral-400' : ''}>
                  {sub.title}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Divider line */}
      <div className="h-[1px] bg-neutral-100" />

      {/* Bottom info and actions bar */}
      <div className="flex items-center justify-between gap-2 mt-auto pt-0.5">
        {/* Due Date & Assignee Indicator */}
        <div className="flex items-center gap-3">
          {formattedDate ? (
            <div className={`flex items-center gap-1.5 text-[11px] font-medium ${isOverdue ? 'text-red-600 font-semibold' : isDueSoon ? 'text-rose-600 font-semibold' : 'text-neutral-500'}`}>
              {isOverdue ? (
                <AlertCircle className="w-3.5 h-3.5 animate-pulse" />
              ) : isDueSoon ? (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
                </span>
              ) : (
                <Calendar className="w-3.5 h-3.5" />
              )}
              <span>{formattedDate} {isDueSoon && "(Due Soon)"}</span>
            </div>
          ) : (
            <div className="text-[11px] text-neutral-400 italic">No due date</div>
          )}

          {(() => {
            const assignee = task.assigneeId ? employees.find(e => e.id === task.assigneeId) : null;
            if (!assignee) return null;
            return (
              <div className="flex items-center gap-1.5" title={`Assignee: ${assignee.name}`}>
                <img 
                  src={assignee.avatar} 
                  alt={assignee.name} 
                  className="w-5 h-5 rounded-full border border-neutral-200"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[10px] text-neutral-400 font-medium hidden sm:inline max-w-[60px] truncate">{assignee.name}</span>
              </div>
            );
          })()}
        </div>

        {/* Task Control actions */}
        <div className="flex items-center gap-1">
          {/* Edit & Delete */}
          <button 
            onClick={() => onEditTask(task)}
            className="p-1.5 hover:bg-neutral-100 rounded-md text-neutral-400 hover:text-neutral-800 transition-colors"
            title="Edit task"
            id={`btn-edit-task-${task.id}`}
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={() => onDeleteTask(task.id)}
            className="p-1.5 hover:bg-red-50 rounded-md text-neutral-400 hover:text-red-600 transition-colors"
            title="Delete task"
            id={`btn-delete-task-${task.id}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Spacer */}
          <div className="w-[1px] h-3 bg-neutral-200 mx-1" />

          {/* Status Movers (Touch/Click Alternative to Drag & Drop) */}
          <button
            onClick={moveLeft}
            disabled={!canMoveLeft}
            className={`p-1 rounded-md border ${canMoveLeft ? 'border-neutral-200 hover:bg-neutral-50 text-neutral-600 cursor-pointer' : 'border-neutral-100 text-neutral-300 bg-neutral-50 cursor-not-allowed'} transition-all`}
            title="Move back"
            id={`btn-move-left-${task.id}`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          
          <button
            onClick={moveRight}
            disabled={!canMoveRight}
            className={`p-1 rounded-md border ${canMoveRight ? 'border-neutral-200 hover:bg-neutral-50 text-neutral-600 cursor-pointer' : 'border-neutral-100 text-neutral-300 bg-neutral-50 cursor-not-allowed'} transition-all`}
            title="Move forward"
            id={`btn-move-right-${task.id}`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
