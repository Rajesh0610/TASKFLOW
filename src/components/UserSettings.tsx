import React, { useState } from 'react';
import { Employee, Department } from '../types';
import { Plus, Trash2, Shield, Briefcase, UserPlus, Tag, Mail } from 'lucide-react';

interface UserSettingsProps {
  employees: Employee[];
  departments: Department[];
  onAddEmployee: (emp: Omit<Employee, 'id'>) => void;
  onDeleteEmployee: (id: string) => void;
  onAddDepartment: (dept: Omit<Department, 'id'>) => void;
  onDeleteDepartment: (id: string) => void;
}

export default function UserSettings({
  employees,
  departments,
  onAddEmployee,
  onDeleteEmployee,
  onAddDepartment,
  onDeleteDepartment
}: UserSettingsProps) {
  // Employee states
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPassword, setEmpPassword] = useState('password');
  const [empRole, setEmpRole] = useState<'admin' | 'manager' | 'employee'>('employee');
  const [empDept, setEmpDept] = useState(departments[0]?.id || '');
  const [empSkillsText, setEmpSkillsText] = useState('');

  // Department states
  const [deptName, setDeptName] = useState('');
  const [deptBudget, setDeptBudget] = useState<number>(50000);

  const handleAddEmp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !empEmail.trim()) return;

    const skills = empSkillsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    onAddEmployee({
      name: empName.trim(),
      email: empEmail.trim(),
      role: empRole,
      departmentId: empDept || departments[0]?.id || '1',
      skills: skills.length > 0 ? skills : ['Generalist'],
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(empName)}`,
      password: empPassword.trim() || 'password'
    });

    setEmpName('');
    setEmpEmail('');
    setEmpPassword('password');
    setEmpSkillsText('');
  };

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName.trim()) return;

    onAddDepartment({
      name: deptName.trim(),
      budget: deptBudget
    });

    setDeptName('');
    setDeptBudget(50000);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6" id="user-settings-page">
      
      {/* Column 1 & 2: Employee List & Add */}
      <div className="xl:col-span-2 flex flex-col gap-6">
        
        {/* Section: Team List */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-900 font-display tracking-tight">Active Workspace Members</h3>
              <p className="text-xs text-neutral-400 font-mono">Real-time HR & department assignment list</p>
            </div>
            <span className="text-xs font-bold font-mono text-neutral-500 bg-neutral-100 px-2 py-1 rounded-md">
              {employees.length} Members
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {employees.map(emp => {
              const dept = departments.find(d => d.id === emp.departmentId);
              return (
                <div 
                  key={emp.id} 
                  className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-200/60 flex items-start gap-3 hover:border-neutral-300 transition-all group"
                  id={`employee-item-${emp.id}`}
                >
                  <img 
                    src={emp.avatar} 
                    alt={emp.name} 
                    className="w-11 h-11 rounded-lg border border-neutral-200 bg-white"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-sm font-semibold text-neutral-800 truncate">{emp.name}</h4>
                      <span className={`text-[9px] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded-full border ${
                        emp.role === 'admin' ? 'bg-red-50 text-red-700 border-red-200' :
                        emp.role === 'manager' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                        'bg-neutral-100 text-neutral-600 border-neutral-200'
                      }`}>
                        {emp.role}
                      </span>
                    </div>
                    
                    <p className="text-xs text-neutral-500 font-mono mt-0.5 select-all" title="Click to select email">{emp.email}</p>
                    <p className="text-[10px] text-neutral-400 font-mono">Password: <span className="text-neutral-700 font-semibold">{emp.password || 'password'}</span></p>
                    
                    <div className="flex items-center gap-1 mt-1 text-xs text-neutral-500 font-medium">
                      <Briefcase className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{dept?.name || 'Unassigned Dept'}</span>
                    </div>

                    {/* Skills pills */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {emp.skills.map((skill, i) => (
                        <span 
                          key={i} 
                          className="text-[9px] font-semibold text-neutral-500 bg-white border border-neutral-200 px-1.5 py-0.5 rounded-md"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Delete button (prevent deleting preset seed managers) */}
                  <button
                    onClick={() => onDeleteEmployee(emp.id)}
                    className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    title="Delete member"
                    id={`btn-delete-emp-${emp.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section: Add Employee Form */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs">
          <h3 className="text-sm font-bold text-neutral-800 uppercase tracking-wider font-display mb-4 flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-neutral-500" />
            Onboard New Team Member
          </h3>

          <form onSubmit={handleAddEmp} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-600">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Liam Fletcher"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-600 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-neutral-400" />
                Email Address
              </label>
              <input
                type="email"
                placeholder="liam@company.com"
                value={empEmail}
                onChange={(e) => setEmpEmail(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-600 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-neutral-400" />
                Role / Authority
              </label>
              <select
                value={empRole}
                onChange={(e) => setEmpRole(e.target.value as any)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
              >
                <option value="employee">Employee (Operational Analyst)</option>
                <option value="manager">Manager (Approval & Assignment Power)</option>
                <option value="admin">Admin (Full Control System Auditor)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-600">Department</label>
              <select
                value={empDept}
                onChange={(e) => setEmpDept(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
              >
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-neutral-600">Login Password (For Authentication)</label>
              <input
                type="text"
                placeholder="Password (defaults to 'password')"
                value={empPassword}
                onChange={(e) => setEmpPassword(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-neutral-600 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-neutral-400" />
                Skills / Technical Stack (Comma separated)
              </label>
              <input
                type="text"
                placeholder="React, TypeScript, Node.js, UI/UX, Growth Hacking"
                value={empSkillsText}
                onChange={(e) => setEmpSkillsText(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
              />
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-neutral-800 hover:bg-black text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                id="btn-onboard-submit"
              >
                Onboard Member
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* Column 3: Department Management */}
      <div className="flex flex-col gap-6">
        
        {/* Department List */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-4">
          <div>
            <h3 className="text-base font-bold text-neutral-900 font-display tracking-tight">Department Divisions</h3>
            <p className="text-xs text-neutral-400 font-mono">Organization units & financial budget</p>
          </div>

          <div className="flex flex-col gap-3">
            {departments.map(dept => (
              <div 
                key={dept.id}
                className="p-3.5 bg-neutral-50/50 border border-neutral-200/60 rounded-xl flex items-center justify-between gap-3 group hover:border-neutral-300 transition-all"
                id={`dept-item-${dept.id}`}
              >
                <div>
                  <h4 className="text-xs font-bold text-neutral-800 tracking-tight">{dept.name}</h4>
                  <span className="text-[10px] font-mono text-neutral-500 font-semibold mt-0.5 block">
                    Budget: ${dept.budget ? dept.budget.toLocaleString() : 'N/A'}
                  </span>
                </div>

                <button
                  onClick={() => onDeleteDepartment(dept.id)}
                  className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  title="Delete Department"
                  id={`btn-delete-dept-${dept.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Add Department Form */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs">
          <h3 className="text-xs font-bold text-neutral-800 uppercase tracking-wider font-display mb-4 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-neutral-500" />
            Establish New Department
          </h3>

          <form onSubmit={handleAddDept} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-600">Department Name</label>
              <input
                type="text"
                placeholder="e.g. Sales, Quality Assurance"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-600">Quarterly Budget ($)</label>
              <input
                type="number"
                value={deptBudget}
                onChange={(e) => setDeptBudget(Number(e.target.value))}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-neutral-50/50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all"
                min={0}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-neutral-800 hover:bg-black text-white rounded-lg text-xs font-bold transition-all cursor-pointer mt-2"
              id="btn-establish-dept-submit"
            >
              Create Department
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
