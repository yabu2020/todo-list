import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportToCSV } from '../utils/csvExport';
import {
  X,
  User,
  Building,
  Shield,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  FileText,
  MessageSquare,
  Paperclip,
  Download,
  Calendar,
  Mail,
  Phone,
  Briefcase,
  ChevronRight,
  Award,
  Lock,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface UserDetailModalProps {
  employeeId: string;
  onClose: () => void;
}

const COLORS = ['#10B981', '#F59E0B', '#3B82F6', '#EF4444', '#6B7280'];

export const UserDetailModal: React.FC<UserDetailModalProps> = ({ employeeId, onClose }) => {
  const {
    currentEmployee,
    canViewUserPerformance,
    canViewComment,
    employees,
    roles,
    companies,
    dailyTodos,
    recurringTodos,
    getDirectManager,
    todoComments,
    todoAttachments,
    auditLogs,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'analytics' | 'history'>('overview');

  const employee = employees.find(e => e.EmployeeId === employeeId);
  if (!employee) return null;

  const isAllowedPerformance = canViewUserPerformance(currentEmployee.EmployeeId, employee.EmployeeId);

  const role = roles.find(r => r.RoleId === employee.RoleId);
  const company = companies.find(c => c.CompanyId === employee.CompanyId);
  const manager = getDirectManager(employee.EmployeeId);
  const managerRole = manager ? roles.find(r => r.RoleId === manager.RoleId) : null;

  // Filter tasks for this employee
  const userDailyTodos = dailyTodos.filter(d => d.EmployeeId === employee.EmployeeId);
  const userRecurringTodos = recurringTodos.filter(r => r.AssignedEmployeeId === employee.EmployeeId);
  const userAuditLogs = auditLogs.filter(a => a.EmployeeId === employee.EmployeeId);

  // Statistics
  const totalTasks = userDailyTodos.length;
  const completedTasks = userDailyTodos.filter(d => d.Status === 'Completed').length;
  const inProgressTasks = userDailyTodos.filter(d => d.Status === 'InProgress').length;
  const pendingTasks = userDailyTodos.filter(d => d.Status === 'Pending').length;
  const skippedTasks = userDailyTodos.filter(d => d.Status === 'Skipped').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Recharts Pie Data
  const pieData = [
    { name: 'Completed', value: completedTasks },
    { name: 'In Progress', value: inProgressTasks },
    { name: 'Pending', value: pendingTasks },
    { name: 'Skipped', value: skippedTasks },
  ].filter(d => d.value > 0);

  // Status Distribution Bar Data for recurring templates
  const recurringChartData = userRecurringTodos.map(rec => {
    const instances = userDailyTodos.filter(d => d.RecurringTodoId === rec.RecurringTodoId);
    const compCount = instances.filter(i => i.Status === 'Completed').length;
    return {
      title: rec.Title.length > 18 ? rec.Title.substring(0, 18) + '...' : rec.Title,
      total: instances.length || 1,
      completed: compCount,
      priority: rec.Priority,
    };
  });

  const handleExportUserCSV = () => {
    const exportData = userDailyTodos.map(t => {
      const parentRec = recurringTodos.find(r => r.RecurringTodoId === t.RecurringTodoId);
      return {
        EmployeeName: employee.FullName,
        EmployeeNo: employee.EmployeeNo,
        Date: t.TodoDate,
        TaskTitle: parentRec ? parentRec.Title : 'Ad-hoc Task',
        Priority: parentRec ? parentRec.Priority : 'Medium',
        Status: t.Status,
        UserComment: t.Comment || 'N/A',
        CompletedAt: t.CompletedAt || 'N/A',
      };
    });
    exportToCSV(`${employee.FullName.replace(/\s+/g, '_')}_Performance_Report`, exportData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#8A4D1F] via-[#6e3b15] to-[#42210B] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-amber-100 text-[#8A4D1F] font-bold text-xl flex items-center justify-center border-2 border-amber-300 shadow-md">
              {employee.FullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold">{employee.FullName}</h2>
                <span className="bg-amber-400/20 text-amber-200 text-xs px-2.5 py-0.5 rounded-full border border-amber-300/30 font-mono">
                  {employee.EmployeeNo}
                </span>
              </div>
              <p className="text-amber-100/80 text-sm flex items-center gap-2 mt-0.5">
                <Briefcase className="w-3.5 h-3.5" />
                {role?.Name} • <Building className="w-3.5 h-3.5 inline ml-1" /> {company?.Name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportUserCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold backdrop-blur-md transition-colors border border-white/20"
              title="Export user data to CSV"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 flex gap-6 text-sm font-medium text-slate-600">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-[#8A4D1F] text-[#8A4D1F] font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" /> Profile & Manager
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'analytics'
                ? 'border-[#8A4D1F] text-[#8A4D1F] font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Performance Analytics
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'tasks'
                ? 'border-[#8A4D1F] text-[#8A4D1F] font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" /> Tasks & Proofs ({userDailyTodos.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'history'
                ? 'border-[#8A4D1F] text-[#8A4D1F] font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" /> Activity Audit Trail
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Summary Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <div className="flex items-center justify-between text-emerald-700 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wider">Completion Rate</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-bold text-emerald-900">{completionRate}%</div>
                  <p className="text-xs text-emerald-600 mt-0.5">{completedTasks} of {totalTasks} tasks completed</p>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex items-center justify-between text-amber-700 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-bold text-amber-900">{inProgressTasks}</div>
                  <p className="text-xs text-amber-600 mt-0.5">Active daily tasks</p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-center justify-between text-blue-700 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wider">Assigned Templates</span>
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-bold text-blue-900">{userRecurringTodos.length}</div>
                  <p className="text-xs text-blue-600 mt-0.5">Recurring daily/weekly duties</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center justify-between text-slate-700 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wider">Audit Trail</span>
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{userAuditLogs.length}</div>
                  <p className="text-xs text-slate-600 mt-0.5">Logged security events</p>
                </div>
              </div>

              {/* Direct / Higher-Level Manager Profile Section */}
              <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-[#8A4D1F] uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600" />
                    Direct Manager / Reporting Higher Authority
                  </h3>
                  <span className="text-xs font-medium text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                    NIB Reporting Line
                  </span>
                </div>

                {manager ? (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white rounded-xl p-4 border border-amber-200 shadow-sm gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-full bg-[#8A4D1F] text-amber-100 font-bold text-base flex items-center justify-center border-2 border-amber-300 shadow">
                        {manager.FullName.split(' ').map(n => n[0]).join('').substring(0, 2)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-base">{manager.FullName}</h4>
                          <span className="text-[11px] font-semibold bg-amber-100 text-[#8A4D1F] px-2 py-0.5 rounded">
                            {managerRole?.Name || 'Manager'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 flex items-center gap-2 mt-1">
                          <Mail className="w-3.5 h-3.5 text-slate-400" /> {manager.Email}
                          <Phone className="w-3.5 h-3.5 text-slate-400 ml-2" /> {manager.Phone}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-right">
                      <span className="font-semibold text-slate-700 block">Manager Code: {manager.EmployeeNo}</span>
                      <span>Supervises task assignments & approvals</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl p-4 border border-amber-200 text-slate-600 text-sm flex items-center gap-3">
                    <Shield className="w-5 h-5 text-amber-600" />
                    <div>
                      <p className="font-semibold text-slate-900">Executive Leader (Top Hierarchy)</p>
                      <p className="text-xs text-slate-500">Reports directly to Board of Directors / Chief Executive Officer.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Employee Contact & Org Details */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b pb-2">
                  Employee Specifications & Organizational Assignment
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-500 text-xs block">Email Address</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <Mail className="w-4 h-4 text-slate-400" /> {employee.Email}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">Official Contact Phone</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-4 h-4 text-slate-400" /> {employee.Phone}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">Assigned Unit / Branch</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <Building className="w-4 h-4 text-slate-400" /> {company?.Name || 'NIB Head Office'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">Account Created Date</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-4 h-4 text-slate-400" /> {new Date(employee.CreatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {!isAllowedPerformance ? (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center space-y-3">
                  <div className="w-12 h-12 bg-amber-100 text-[#8A4D1F] rounded-full flex items-center justify-center mx-auto border border-amber-300 shadow-sm">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Performance Analytics Restricted</h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    You are viewing higher-level manager <strong>{employee.FullName}</strong> ({role?.Name}). Under NIB Bank hierarchy rules, subordinates are not authorized to view manager performance charts or task statistics.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Status Breakdown Pie */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#8A4D1F]" />
                      Task Status Distribution
                    </h3>
                    {pieData.length > 0 ? (
                      <div className="h-60 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              outerRadius={80}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                              {pieData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-center text-slate-500 text-sm py-12">No task history recorded yet.</p>
                    )}
                  </div>

                  {/* Recurring Goal Progress Bar */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Assigned Goal Progress
                    </h3>
                    {recurringChartData.length > 0 ? (
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={recurringChartData}>
                            <XAxis dataKey="title" tick={{ fontSize: 11 }} />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="completed" name="Completed" fill="#10B981" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="total" name="Total Required" fill="#E5E7EB" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-center text-slate-500 text-sm py-12">No recurring templates assigned.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              {!isAllowedPerformance ? (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center space-y-3">
                  <div className="w-12 h-12 bg-amber-100 text-[#8A4D1F] rounded-full flex items-center justify-center mx-auto border border-amber-300 shadow-sm">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Task Log & Proofs Access Restricted</h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    Task details and proof attachments for higher-level manager <strong>{employee.FullName}</strong> are confidential to executive leadership and direct superiors.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">
                      Daily Execution Log & Proof Attachments ({userDailyTodos.length})
                    </h3>
                  </div>

                  {userDailyTodos.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-sm">
                      No daily tasks recorded for this user.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {userDailyTodos.map(todo => {
                        const parentRec = recurringTodos.find(r => r.RecurringTodoId === todo.RecurringTodoId);
                        const commentsForTodo = todoComments.filter(
                          c => c.DailyTodoId === todo.DailyTodoId && canViewComment(currentEmployee.EmployeeId, c, todo)
                        );
                        const attachmentsForTodo = todoAttachments.filter(a => a.DailyTodoId === todo.DailyTodoId);

                        return (
                          <div
                            key={todo.DailyTodoId}
                            className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm hover:border-amber-300 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <span className="text-xs font-mono text-slate-500">{todo.TodoDate}</span>
                                <h4 className="font-bold text-slate-900 text-sm mt-0.5">
                                  {parentRec ? parentRec.Title : 'Ad-hoc Operational Task'}
                                </h4>
                                <p className="text-xs text-slate-600 mt-1">
                                  {parentRec?.Description || 'Manual operational task.'}
                                </p>
                              </div>

                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                                  todo.Status === 'Completed'
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                    : todo.Status === 'InProgress'
                                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                                    : 'bg-slate-100 text-slate-700 border-slate-300'
                                }`}
                              >
                                {todo.Status}
                              </span>
                            </div>

                            {todo.Comment && (
                              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 italic">
                                "{todo.Comment}"
                              </div>
                            )}

                            {/* Attachments list */}
                            {attachmentsForTodo.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {attachmentsForTodo.map(att => (
                                  <div
                                    key={att.AttachmentId}
                                    className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-md text-xs font-medium"
                                  >
                                    <Paperclip className="w-3.5 h-3.5 text-amber-700" />
                                    <span>{att.FileName}</span>
                                    <span className="text-[10px] text-amber-600">({att.FileSize})</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Manager comments section */}
                            {commentsForTodo.length > 0 && (
                              <div className="border-t border-slate-100 pt-2.5 space-y-2">
                                <span className="text-[11px] font-bold text-[#8A4D1F] flex items-center gap-1">
                                  <MessageSquare className="w-3.5 h-3.5" /> Manager Feedback
                                </span>
                                {commentsForTodo.map(c => (
                                  <div key={c.CommentId} className="bg-amber-50/50 p-2 rounded border border-amber-100 text-xs">
                                    <div className="flex items-center justify-between font-semibold text-slate-900 text-[11px]">
                                      <span>{c.AuthorName} ({c.AuthorRoleName})</span>
                                      <span className="text-slate-400">{new Date(c.CreatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p className="text-slate-700 mt-0.5">{c.Text}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* HISTORY TAB */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">User System Activity Log ({userAuditLogs.length})</h3>

              {userAuditLogs.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-sm">
                  No activity history recorded.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {userAuditLogs.map(log => (
                    <div key={log.AuditLogId} className="p-3.5 text-xs flex items-center justify-between hover:bg-slate-50">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{log.Action}</span>
                          <span className="text-slate-400">•</span>
                          <span className="font-mono text-slate-500">{log.TableName}</span>
                        </div>
                        <p className="text-slate-500 mt-0.5">{log.Device}</p>
                      </div>
                      <span className="font-mono text-slate-400">{new Date(log.CreatedAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3.5 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium text-sm rounded-xl transition-colors shadow-sm"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
