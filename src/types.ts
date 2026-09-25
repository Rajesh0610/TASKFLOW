export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  dueDate: string;
  subtasks: SubTask[];
  createdAt: string;
  assigneeId?: string; // Enhanced to link to employees
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'employee';
  departmentId: string;
  skills: string[];
  avatar: string;
  password?: string; // Credentials for authentication
}

export interface Department {
  id: string;
  name: string;
  managerId?: string;
  budget?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface Column {
  id: TaskStatus;
  title: string;
  color: string;
  borderColor: string;
  bgColor: string;
}
