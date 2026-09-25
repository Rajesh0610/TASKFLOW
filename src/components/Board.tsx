import { Task, TaskStatus, Column, Employee } from '../types';
import TaskCard from './TaskCard';
import { PlusCircle, Search, Filter, RefreshCw, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';

interface BoardProps {
  tasks: Task[];
  employees: Employee[];
  onMoveTask: (id: string, newStatus: TaskStatus) => void;
  onDeleteTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onAddTaskClick: (defaultStatus: TaskStatus) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

export default function Board({
  tasks,
  employees,
  onMoveTask,
  onDeleteTask,
  onEditTask,
  onAddTaskClick,
  onToggleSubtask
}: BoardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeMobileCol, setActiveMobileCol] = useState<TaskStatus>('todo');

  // Define Columns with custom professional pastel & slate highlights
  const columns: Column[] = [
    {
      id: 'backlog',
      title: 'Backlog',
      color: 'text-neutral-600 bg-neutral-100 border-neutral-300',
      borderColor: 'border-neutral-200',
      bgColor: 'bg-neutral-50/70'
    },
    {
      id: 'todo',
      title: 'To Do',
      color: 'text-blue-700 bg-blue-50 border-blue-200',
      borderColor: 'border-blue-200/60',
      bgColor: 'bg-blue-50/5'
    },
    {
      id: 'in_progress',
      title: 'In Progress',
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      borderColor: 'border-indigo-200/60',
      bgColor: 'bg-indigo-50/10'
    },
    {
      id: 'review',
      title: 'Review & Verify',
      color: 'text-amber-700 bg-amber-50 border-amber-200',
      borderColor: 'border-amber-200/60',
      bgColor: 'bg-amber-50/15'
    },
    {
      id: 'done',
      title: 'Completed',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      borderColor: 'border-emerald-200/50',
      bgColor: 'bg-emerald-50/5'
    }
  ];

  // Get list of unique categories in active tasks for filters
  const categories = Array.from(
    new Set(tasks.map(t => t.category || 'General').filter(Boolean))
  );

  // Filter Tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPriority = 
      selectedPriority === 'all' || 
      task.priority === selectedPriority;

    const matchesCategory = 
      selectedCategory === 'all' || 
      (task.category || 'General') === selectedCategory;

    return matchesSearch && matchesPriority && matchesCategory;
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedPriority('all');
    setSelectedCategory('all');
  };

  const hasActiveFilters = searchQuery !== '' || selectedPriority !== 'all' || selectedCategory !== 'all';

  return (
    <div className="flex flex-col gap-5" id="task-board-workspace">
      
      {/* Search & Filtering Utilities panel */}
      <div className="bg-white p-4.5 rounded-xl border border-neutral-200/80 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        
        {/* Search bar */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search task titles, criteria or key elements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/30 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-800 focus:border-neutral-800 transition-all placeholder:text-neutral-400"
            id="search-tasks-input"
          />
        </div>

        {/* Dropdown Filters & Actions */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Priority filter */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-600 bg-neutral-50 px-2.5 py-1.5 rounded-lg border border-neutral-200">
            <Filter className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-transparent focus:outline-hidden font-sans font-bold text-neutral-800 cursor-pointer text-xs"
              id="filter-priority-select"
            >
              <option value="all" className="font-sans font-medium text-neutral-800 bg-white">All Priorities</option>
              <option value="critical" className="font-sans font-medium text-neutral-800 bg-white">Critical Only</option>
              <option value="high" className="font-sans font-medium text-neutral-800 bg-white">High Only</option>
              <option value="medium" className="font-sans font-medium text-neutral-800 bg-white">Medium Only</option>
              <option value="low" className="font-sans font-medium text-neutral-800 bg-white">Low Only</option>
            </select>
          </div>

          {/* Category filter */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-600 bg-neutral-50 px-2.5 py-1.5 rounded-lg border border-neutral-200">
            <Layers className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent focus:outline-hidden font-sans font-bold text-neutral-800 cursor-pointer text-xs"
              id="filter-category-select"
            >
              <option value="all" className="font-sans font-medium text-neutral-800 bg-white">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat} className="font-sans font-medium text-neutral-800 bg-white">{cat}</option>
              ))}
            </select>
          </div>

          {/* Reset Filters button */}
          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 px-3 py-1.5 hover:bg-neutral-100 rounded-lg transition-all cursor-pointer"
              id="reset-filters-btn"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Column Switcher - visible only on small screens */}
      <div className="flex md:hidden bg-white/80 backdrop-blur-md p-1 rounded-xl border border-neutral-200/80 gap-1 overflow-x-auto scrollbar-none" id="mobile-column-tabs">
        {columns.map(col => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);
          const isActive = activeMobileCol === col.id;
          return (
            <button
              key={col.id}
              onClick={() => setActiveMobileCol(col.id as TaskStatus)}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold tracking-tight transition-all shrink-0 whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                isActive 
                  ? 'bg-neutral-950 text-white shadow-xs' 
                  : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100/55'
              }`}
              id={`mobile-tab-${col.id}`}
            >
              <span>{col.title === 'Review & Verify' ? 'Review' : col.title}</span>
              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full ${isActive ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-100 text-neutral-500'}`}>
                {colTasks.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 items-start">
        {columns.map(col => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);
          const isMobileActive = activeMobileCol === col.id;

          return (
            <div 
              key={col.id} 
              className={`flex flex-col gap-4 rounded-2xl border ${col.borderColor} ${col.bgColor} p-4.5 min-h-[450px] shadow-xs relative ${
                isMobileActive ? 'flex' : 'hidden md:flex'
              }`}
              id={`board-column-${col.id}`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold uppercase tracking-wider font-display px-2.5 py-1 rounded-md border ${col.color}`}>
                    {col.title}
                  </span>
                  <span className="text-xs font-bold text-neutral-400 font-mono">
                    {colTasks.length}
                  </span>
                </div>
                
                {/* Fast task adder inside column */}
                <button
                  onClick={() => onAddTaskClick(col.id)}
                  className="p-1 text-neutral-400 hover:text-neutral-800 rounded-md hover:bg-neutral-100 transition-colors cursor-pointer"
                  title={`Add task to ${col.title}`}
                  id={`btn-add-task-to-${col.id}`}
                >
                  <PlusCircle className="w-4 h-4" />
                </button>
              </div>

              {/* Tasks List */}
              <div className="flex flex-col gap-3 overflow-y-auto max-h-[60vh] pr-1.5 scrollbar-thin">
                <AnimatePresence mode="popLayout">
                  {colTasks.length > 0 ? (
                    colTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        employees={employees}
                        onMoveTask={onMoveTask}
                        onDeleteTask={onDeleteTask}
                        onEditTask={onEditTask}
                        onToggleSubtask={onToggleSubtask}
                      />
                    ))
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-10 px-4 border border-dashed border-neutral-200 rounded-xl text-neutral-400 text-xs italic flex flex-col items-center justify-center gap-2"
                    >
                      <span>No tasks here</span>
                      {hasActiveFilters && <span className="text-[10px] text-neutral-400">matching criteria</span>}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
