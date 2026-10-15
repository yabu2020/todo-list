import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportToCSV } from '../utils/csvExport';
import {
  Clock,
  Building2,
  TrendingUp,
  Layers,
  ArrowRight,
  CheckCircle2,
  Shield,
  Users,
  AlertTriangle,
  UserCheck,
  FileCheck,
  CheckSquare,
  Award,
  Download,
  MessageSquare,
  Paperclip,
  Plus,
  Trash2,
  Mail,
  Phone,
  Briefcase,
  ExternalLink,
  ChevronRight,
  User,
  Filter,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const CHART_COLORS = ['#10B981', '#F59E0B', '#3B82F6', '#EF4444', '#8B5CF6'];

export const DashboardView: React.FC = () => {
  const {
    dailyTodos,
    recurringTodos,
    companies,
    divisions,
    departments,
    subDivisions,
    organizationLeaders,
    employees,
    roles,
    auditLogs,
    selectedDate,
    setActiveTab,
    currentEmployee,
    getDirectManager,
    canViewComment,
    canViewUserPerformance,
    getAuthorizedEmployees,
    todoComments,
    todoAttachments,
    addTodoComment,
    addTodoAttachment,
    deleteTodoAttachment,
    updateDailyTodoStatus,
    setSelectedEmployeeIdForModal,
  } = useApp();

  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [activeCommentBoxId, setActiveCommentBoxId] = useState<string | null>(null);
  const [activeUploadBoxId, setActiveUploadBoxId] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Scope Filter State
  type ScopeType = 'ALL' | 'DIVISION' | 'DEPARTMENT' | 'DISTRICT' | 'BRANCH';
  const [scopeType, setScopeType] = useState<ScopeType>('ALL');
  const [scopeId, setScopeId] = useState<string>('ALL');
  const [isOrgHierarchyExpanded, setIsOrgHierarchyExpanded] = useState(true);

  type DateInterval = 'selected_date' | 'today' | 'last_7_days' | 'this_month' | 'all_time' | 'custom';
  const [intervalType, setIntervalType] = useState<DateInterval>('selected_date');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');

  const todayStr = new Date().toISOString().split('T')[0];

  const getIntervalLabel = () => {
    switch (intervalType) {
      case 'selected_date':
        return `Selected Date (${selectedDate})`;
      case 'today':
        return `Today (${todayStr})`;
      case 'last_7_days':
        return `Past 7 Days (up to ${selectedDate || todayStr})`;
      case 'this_month':
        return `Current Month (${(selectedDate || todayStr).substring(0, 7)})`;
      case 'all_time':
        return `All Time History`;
      case 'custom':
        return `Custom Range (${customStartDate || '...'} to ${customEndDate || '...'})`;
      default:
        return selectedDate;
    }
  };

  const currentRole = roles.find(r => r.RoleId === currentEmployee.RoleId);
  const roleName = currentRole?.Name || 'Employee';

  const isSystemAdmin = roleName === 'System Admin';
  const isCeoOrBoard = roleName === 'CEO' || roleName === 'Board Member' || roleName === 'Board';
  const isChiefLevel = roleName === 'Chief' || roleName === 'Division Chief' || roleName === 'Deputy Chief';
  const isDistrictLevel = roleName === 'District Division Manager' || roleName === 'District Director' || roleName === 'District Manager';
  const isDirectorLevel = roleName === 'Director' || roleName === 'Department Manager' || roleName === 'Department Head' || roleName === 'Head Office Manager';
  const isBranchManager = roleName === 'Branch Manager';
  const isBusinessOrDivMgr = roleName === 'Business Manager' || roleName === 'Division Manager' || roleName === 'Supervisor' || roleName === 'Team Lead';
  const isAuditor = roleName === 'Auditor';
  const isRegularEmployee = roleName === 'Employee';

  const isExecutive = isSystemAdmin || isCeoOrBoard || isChiefLevel;
  const isDistrictManager = isDistrictLevel;
  const isDivisionChief = isChiefLevel || isDirectorLevel;
  const isManagerRole = isExecutive || isDistrictLevel || isDirectorLevel || isBranchManager || isBusinessOrDivMgr;

  const currentCompany = companies.find(c => c.CompanyId === currentEmployee.CompanyId);
  const directManager = getDirectManager(currentEmployee.EmployeeId);
  const directManagerRole = directManager ? roles.find(r => r.RoleId === directManager.RoleId) : null;

  const authorizedEmployees = getAuthorizedEmployees();
  const authorizedEmpIds = new Set(authorizedEmployees.map(e => e.EmployeeId));

  // Filter Todos by Interval, Organizational Scope & Reporting Hierarchy
  const rawTodayTodos = dailyTodos.filter(d => {
    // Personal tasks are private to owner/creator only
    if (d.TaskType === 'Personal') {
      if (d.EmployeeId !== currentEmployee.EmployeeId && d.CreatedByEmployeeId !== currentEmployee.EmployeeId) {
        return false;
      }
    } else {
      // Only include work/other tasks belonging to authorized employees in user's reporting hierarchy
      if (!authorizedEmpIds.has(d.EmployeeId)) return false;
    }

    if (!d.TodoDate) return false;

    // Date Interval Filter
    let dateMatch = false;
    if (intervalType === 'selected_date') {
      dateMatch = d.TodoDate === selectedDate;
    } else if (intervalType === 'today') {
      dateMatch = d.TodoDate === todayStr;
    } else if (intervalType === 'last_7_days') {
      const refStr = selectedDate || todayStr;
      const refTime = new Date(refStr).getTime();
      const dTime = new Date(d.TodoDate).getTime();
      const sevenDaysMs = 6 * 24 * 60 * 60 * 1000;
      dateMatch = dTime >= (refTime - sevenDaysMs) && dTime <= refTime;
    } else if (intervalType === 'this_month') {
      const refStr = selectedDate || todayStr;
      const monthPrefix = refStr.substring(0, 7);
      dateMatch = d.TodoDate.startsWith(monthPrefix);
    } else if (intervalType === 'all_time') {
      dateMatch = true;
    } else if (intervalType === 'custom') {
      const startMatch = !customStartDate || d.TodoDate >= customStartDate;
      const endMatch = !customEndDate || d.TodoDate <= customEndDate;
      dateMatch = startMatch && endMatch;
    } else {
      dateMatch = d.TodoDate === selectedDate;
    }

    if (!dateMatch) return false;

    // Scope Filter
    if (scopeType === 'ALL' || scopeId === 'ALL') return true;

    const emp = employees.find(e => e.EmployeeId === d.EmployeeId);
    if (!emp) return false;

    if (scopeType === 'DIVISION') {
      return emp.DivisionId === scopeId;
    }
    if (scopeType === 'DEPARTMENT') {
      return emp.DepartmentId === scopeId;
    }
    if (scopeType === 'DISTRICT') {
      const districtComp = companies.find(c => c.CompanyId === scopeId);
      if (!districtComp) return false;
      const childBranchIds = companies.filter(c => c.ParentCompanyId === scopeId || c.CompanyId === scopeId).map(c => c.CompanyId);
      return childBranchIds.includes(emp.CompanyId);
    }
    if (scopeType === 'BRANCH') {
      return emp.CompanyId === scopeId;
    }

    return true;
  });
  const todayTodos = rawTodayTodos;

  const totalCount = todayTodos.length;
  const completedCount = todayTodos.filter(d => d.Status === 'Completed').length;
  const inProgressCount = todayTodos.filter(d => d.Status === 'InProgress').length;
  const pendingCount = todayTodos.filter(d => d.Status === 'Pending').length;
  const skippedCount = todayTodos.filter(d => d.Status === 'Skipped').length;
  const overdueCount = dailyTodos.filter(d => {
    if (d.TaskType === 'Personal') {
      if (d.EmployeeId !== currentEmployee.EmployeeId && d.CreatedByEmployeeId !== currentEmployee.EmployeeId) {
        return false;
      }
    } else {
      if (!authorizedEmpIds.has(d.EmployeeId)) return false;
    }
    if (d.Status === 'Completed' || d.Status === 'Skipped') return false;
    return d.Status === 'Overdue' || d.TodoDate < selectedDate;
  }).length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Helper template getter
  const getRecTemplate = (recId: string | null) => recurringTodos.find(r => r.RecurringTodoId === recId);
  const getEmp = (id: string) => employees.find(e => e.EmployeeId === id);

  // 1. Chart Data: Branch Performance (Top 10 Branches/Units by Completion Rate)
  const branchChartData = companies
    .map(comp => {
      const compTodos = rawTodayTodos.filter(t => t.CompanyId === comp.CompanyId);
      const compDone = compTodos.filter(t => t.Status === 'Completed').length;
      const rate = compTodos.length > 0 ? Math.round((compDone / compTodos.length) * 100) : 0;
      return {
        fullName: comp.Name,
        name: comp.Name.length > 15 ? comp.Name.substring(0, 15) + '...' : comp.Name,
        code: comp.CoCode,
        rate,
        completed: compDone,
        total: compTodos.length,
      };
    })
    .sort((a, b) => {
      if (b.rate !== a.rate) return b.rate - a.rate;
      if (b.completed !== a.completed) return b.completed - a.completed;
      if (b.total !== a.total) return b.total - a.total;
      return a.fullName.localeCompare(b.fullName);
    })
    .slice(0, 10);

  // 2. Chart Data: Status Pie
  const statusPieData = [
    { name: 'Completed', value: completedCount },
    { name: 'In Progress', value: inProgressCount },
    { name: 'To-Do', value: pendingCount },
  ].filter(s => s.value > 0);

  // 3. Chart Data: Priority Breakdown
  const priorityCountMap: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  todayTodos.forEach(t => {
    const rec = getRecTemplate(t.RecurringTodoId);
    const priority = rec ? rec.Priority : 'Medium';
    priorityCountMap[priority] = (priorityCountMap[priority] || 0) + 1;
  });
  const priorityChartData = Object.keys(priorityCountMap).map(p => ({
    priority: p,
    count: priorityCountMap[p],
  }));

  // 4. Daily Performance Ranking (Top Active Users) - Filtered by Hierarchy Rules (Top 10)
  const userPerformanceList = employees
    .filter(emp => canViewUserPerformance(currentEmployee.EmployeeId, emp.EmployeeId))
    .map(emp => {
      const userTodos = rawTodayTodos.filter(d => d.EmployeeId === emp.EmployeeId);
      const userDone = userTodos.filter(d => d.Status === 'Completed').length;
      const userRate = userTodos.length > 0 ? Math.round((userDone / userTodos.length) * 100) : 0;
      const empRole = roles.find(r => r.RoleId === emp.RoleId);
      const empComp = companies.find(c => c.CompanyId === emp.CompanyId);

      return {
        employee: emp,
        roleName: empRole?.Name || 'Staff',
        companyName: empComp?.Name || 'NIB Bank',
        totalTasks: userTodos.length,
        completedTasks: userDone,
        completionRate: userRate,
      };
    });

  // Sort by completed tasks descending, then completion rate descending, then total tasks descending
  const sortedPerformanceList = [...userPerformanceList].sort((a, b) => {
    if (b.completedTasks !== a.completedTasks) {
      return b.completedTasks - a.completedTasks;
    }
    if (b.completionRate !== a.completionRate) {
      return b.completionRate - a.completionRate;
    }
    return b.totalTasks - a.totalTasks;
  });

  const activePerformanceList = sortedPerformanceList.filter(u => u.totalTasks > 0 || u.completedTasks > 0);
  const rankedUsers = (activePerformanceList.length > 0 ? activePerformanceList : sortedPerformanceList).slice(0, 10);

  // Handle Comment Submission
  const handlePostComment = (dailyTodoId: string) => {
    const text = commentInputs[dailyTodoId];
    if (!text || !text.trim()) return;
    addTodoComment(dailyTodoId, text);
    setCommentInputs(prev => ({ ...prev, [dailyTodoId]: '' }));
    setActiveCommentBoxId(null);
  };

  // Handle Attachment Upload Simulation
  const handleUploadAttachment = (dailyTodoId: string) => {
    if (!uploadFileName.trim()) return;
    addTodoAttachment(
      dailyTodoId,
      uploadFileName.trim(),
      uploadFileName.endsWith('.pdf') ? 'application/pdf' : 'image/png',
      '1.2 MB'
    );
    setUploadFileName('');
    setActiveUploadBoxId(null);
  };

  // CSV Export
  const handleExportDashboardCSV = () => {
    const listToExport = todayTodos.length > 0 ? todayTodos : dailyTodos;

    if (listToExport.length === 0) {
      const summaryRows = [
        {
          Report: 'NIB Bank Goals & Compliance Dashboard Summary',
          Date: selectedDate,
          Interval: intervalType,
          TotalTasks: totalCount,
          Completed: completedCount,
          InProgress: inProgressCount,
          Pending: pendingCount,
          Overdue: overdueCount,
          CompletionRate: `${completionRate}%`,
        },
      ];
      exportToCSV(`NIB_Bank_Dashboard_Summary_${selectedDate}`, summaryRows);
      setExportNotice('Dashboard summary exported to CSV');
      setTimeout(() => setExportNotice(null), 4000);
      return;
    }

    const exportRows = listToExport.map(todo => {
      const rec = getRecTemplate(todo.RecurringTodoId);
      const emp = getEmp(todo.EmployeeId);
      const comp = companies.find(c => c.CompanyId === todo.CompanyId);
      return {
        Date: todo.TodoDate,
        Company: comp?.Name || 'N/A',
        AssignedTo: emp?.FullName || 'N/A',
        EmployeeNo: emp?.EmployeeNo || 'N/A',
        TaskTitle: todo.Title || rec?.Title || 'Ad-hoc Task',
        Description: todo.Description || rec?.Description || 'N/A',
        Priority: todo.Priority || rec?.Priority || 'Medium',
        TaskType: todo.TaskType || rec?.TaskType || 'Work',
        Status: todo.Status,
        UserComment: todo.Comment || 'N/A',
        CompletedAt: todo.CompletedAt || 'N/A',
      };
    });

    exportToCSV(`NIB_Bank_Goals_${intervalType}_${selectedDate}`, exportRows);
    setExportNotice(`Exported ${exportRows.length} goal(s) to CSV!`);
    setTimeout(() => setExportNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* CSV Export Button & Feedback Banner */}
      <div className="flex flex-col sm:flex-row items-end sm:items-center justify-between gap-2">
        {exportNotice ? (
          <div className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl flex items-center gap-2 animate-in fade-in shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        ) : (
          <div />
        )}

        <button
          onClick={handleExportDashboardCSV}
          className="flex items-center gap-1.5 px-5 py-2.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold rounded-xl text-xs shadow-xs transition-colors active:scale-95 cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 stroke-[2.5]" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Employee Personal Information & Performance Card (Shown for Employee Role) */}
      {isRegularEmployee && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#8A4D1F] text-amber-300 flex items-center justify-center font-black text-xl shadow-xs shrink-0">
                {currentEmployee.FullName.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-slate-900">{currentEmployee.FullName}</h3>
                  <span className="text-[11px] font-extrabold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                    {roleName}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                  <span>Employee ID: <strong className="text-slate-800 font-mono">{currentEmployee.EmployeeNo}</strong></span>
                  <span>•</span>
                  <span>{currentCompany?.Name}</span>
                  {departments.find(d => d.DepartmentId === currentEmployee.DepartmentId) && (
                    <>
                      <span>•</span>
                      <span>{departments.find(d => d.DepartmentId === currentEmployee.DepartmentId)?.Name}</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Direct Supervisor</div>
                <div className="font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                  <UserCheck className="w-3.5 h-3.5 text-amber-700" />
                  {directManager ? `${directManager.FullName} (${directManagerRole?.Name || 'Manager'})` : 'None Assigned'}
                </div>
              </div>
              <div className="h-8 w-px bg-slate-200 hidden sm:block" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Personal Standing</div>
                <div className="font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  {completionRate >= 80 ? 'High Performance' : completionRate >= 50 ? 'Satisfactory Progress' : 'Requires Focus'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timeframe Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-[#8A4D1F] flex items-center justify-center font-bold">
              <Filter className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <span>Timeframe Filter</span>
                <span className="text-[11px] font-semibold text-[#8A4D1F] bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  {getIntervalLabel()}
                </span>
              </div>

            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-700 w-full sm:w-auto overflow-x-auto">
              <button
                onClick={() => setIntervalType('selected_date')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  intervalType === 'selected_date'
                    ? 'bg-[#8A4D1F] text-white shadow-xs font-bold'
                    : 'hover:bg-slate-200 text-slate-700'
                }`}
              >
                Date ({selectedDate})
              </button>
              <button
                onClick={() => setIntervalType('today')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  intervalType === 'today'
                    ? 'bg-[#8A4D1F] text-white shadow-xs font-bold'
                    : 'hover:bg-slate-200 text-slate-700'
                }`}
              >
                Today
              </button>
              <button
                onClick={() => setIntervalType('last_7_days')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  intervalType === 'last_7_days'
                    ? 'bg-[#8A4D1F] text-white shadow-xs font-bold'
                    : 'hover:bg-slate-200 text-slate-700'
                }`}
              >
                Last 7 Days
              </button>
              <button
                onClick={() => setIntervalType('this_month')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  intervalType === 'this_month'
                    ? 'bg-[#8A4D1F] text-white shadow-xs font-bold'
                    : 'hover:bg-slate-200 text-slate-700'
                }`}
              >
                This Month
              </button>
              <button
                onClick={() => setIntervalType('all_time')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  intervalType === 'all_time'
                    ? 'bg-[#8A4D1F] text-white shadow-xs font-bold'
                    : 'hover:bg-slate-200 text-slate-700'
                }`}
              >
                All Time
              </button>
              <button
                onClick={() => setIntervalType('custom')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  intervalType === 'custom'
                    ? 'bg-[#8A4D1F] text-white shadow-xs font-bold'
                    : 'hover:bg-slate-200 text-slate-700'
                }`}
              >
                Custom Range
              </button>
            </div>

            {intervalType === 'custom' && (
              <div className="flex items-center gap-2 bg-amber-50 p-1.5 rounded-xl border border-amber-200 text-xs">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={e => setCustomStartDate(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
                <span className="text-slate-400 font-medium">to</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={e => setCustomEndDate(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Organizational Scope Selection (Visible ONLY to Higher-Level Leadership / Managerial Roles) */}
        {!isRegularEmployee && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={scopeType}
                onChange={e => {
                  const newType = e.target.value as ScopeType;
                  setScopeType(newType);
                  setScopeId('ALL');
                }}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F]"
              >
                <option value="ALL">All Enterprise Units</option>
                <option value="DIVISION">By Division</option>
                <option value="DEPARTMENT">By Department</option>
                <option value="DISTRICT">By District</option>
                <option value="BRANCH">By Branch Unit</option>
              </select>

              {scopeType === 'DIVISION' && (
                <select
                  value={scopeId}
                  onChange={e => setScopeId(e.target.value)}
                  className="bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1 text-[#8A4D1F] font-bold focus:outline-none"
                >
                  <option value="ALL">All Divisions</option>
                  {divisions.map(d => (
                    <option key={d.DivisionId} value={d.DivisionId}>
                      {d.DivisionCode} - {d.Name}
                    </option>
                  ))}
                </select>
              )}

              {scopeType === 'DEPARTMENT' && (
                <select
                  value={scopeId}
                  onChange={e => setScopeId(e.target.value)}
                  className="bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1 text-[#8A4D1F] font-bold focus:outline-none"
                >
                  <option value="ALL">All Departments</option>
                  {departments.map(d => (
                    <option key={d.DepartmentId} value={d.DepartmentId}>
                      {d.DepartmentCode} - {d.Name}
                    </option>
                  ))}
                </select>
              )}

              {scopeType === 'DISTRICT' && (
                <select
                  value={scopeId}
                  onChange={e => setScopeId(e.target.value)}
                  className="bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1 text-[#8A4D1F] font-bold focus:outline-none"
                >
                  <option value="ALL">All Districts</option>
                  {companies
                    .filter(c => c.CompanyType === 'District')
                    .map(c => (
                      <option key={c.CompanyId} value={c.CompanyId}>
                        {c.CoCode} - {c.Name}
                      </option>
                    ))}
                </select>
              )}

              {scopeType === 'BRANCH' && (
                <select
                  value={scopeId}
                  onChange={e => setScopeId(e.target.value)}
                  className="bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1 text-[#8A4D1F] font-bold focus:outline-none"
                >
                  <option value="ALL">All Branches</option>
                  {companies
                    .filter(c => c.CompanyType === 'Branch')
                    .map(c => (
                      <option key={c.CompanyId} value={c.CompanyId}>
                        {c.CoCode} - {c.Name}
                      </option>
                    ))}
                </select>
              )}

              {scopeId !== 'ALL' && (
                <button
                  onClick={() => {
                    setScopeType('ALL');
                    setScopeId('ALL');
                  }}
                  className="text-[10px] text-amber-800 underline font-bold px-2 py-0.5 bg-amber-100 rounded hover:bg-amber-200"
                >
                  Reset Scope
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Key Metric Summary Cards */}
      <div className={`grid grid-cols-2 sm:grid-cols-3 ${isRegularEmployee ? 'lg:grid-cols-5' : 'lg:grid-cols-6'} gap-3 sm:gap-4`}>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Completion Rate</div>
          <div className="text-xl sm:text-2xl font-black text-[#8A4D1F] mt-1">{completionRate}%</div>
          <p className="text-[10px] text-slate-500 mt-0.5">{completedCount} of {totalCount} done</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">In Progress</div>
          <div className="text-xl sm:text-2xl font-black text-amber-600 mt-1">{inProgressCount}</div>
          <p className="text-[10px] text-slate-500 mt-0.5">Currently active</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">To-Do</div>
          <div className="text-xl sm:text-2xl font-black text-slate-800 mt-1">{pendingCount}</div>
          <p className="text-[10px] text-slate-500 mt-0.5">Awaiting execution</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">Completed</div>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 mt-1">{completedCount}</div>
          <p className="text-[10px] text-emerald-600 mt-0.5">Verified sign-offs</p>
        </div>

        <div className="bg-red-50/70 border border-red-200 rounded-xl p-3.5 sm:p-4 shadow-xs">
          <div className="text-[11px] font-bold text-red-700 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-red-600" /> Overdue
          </div>
          <div className="text-xl sm:text-2xl font-black text-red-600 mt-1">{overdueCount}</div>
          <p className="text-[10px] text-red-700 mt-0.5">Past target date</p>
        </div>

        {!isRegularEmployee && (
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active Staff</div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{employees.filter(e => e.IsActive).length}</div>
            <p className="text-[10px] text-slate-500 mt-0.5">Active personnel</p>
          </div>
        )}
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Branch Performance (Managers) OR Task Priority Breakdown (Employees) */}
        {!isRegularEmployee ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#8A4D1F]" />
                Branch & Unit Goal Completion Rates (%)
              </h3>
              <span className="text-xs font-medium text-slate-400">Top 10 Units by Completion Rate</span>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={branchChartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip formatter={(value: any) => [`${value}%`, 'Completion Rate']} />
                  <Bar dataKey="rate" fill="#8A4D1F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#8A4D1F]" />
                My Personal Task Priority Breakdown
              </h3>
              <span className="text-xs font-medium text-slate-400">Individual Goal Distribution</span>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityChartData}>
                  <XAxis dataKey="priority" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip formatter={(value: any) => [`${value} tasks`, 'Count']} />
                  <Bar dataKey="count" fill="#8A4D1F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Chart 2: Status Breakdown Pie */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            Task Status Ratio
          </h3>

          <div className="h-64 flex items-center justify-center">
            {statusPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {statusPieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400 text-xs">No active tasks recorded for today.</p>
            )}
          </div>
        </div>
      </div>

      {/* Top Active Users Ranking (Leaderboard - Visible ONLY to Managerial Roles) */}
      {!isRegularEmployee && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-amber-200/60 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-[#8A4D1F] flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                Daily Performance Ranking (Top Active Users)
              </h3>
              <p className="text-xs text-amber-900/70 mt-0.5">
                Ranked by completed compliance goals and execution consistency for {selectedDate}
              </p>
            </div>

            <span className="text-xs font-bold text-amber-900 bg-amber-200/80 px-3 py-1 rounded-full border border-amber-300">
              NIB Leaderboard
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rankedUsers.map((item, idx) => {
              const isFirst = idx === 0;
              const isSecond = idx === 1;
              const isThird = idx === 2;

              return (
                <div
                  key={item.employee.EmployeeId}
                  onClick={() => setSelectedEmployeeIdForModal(item.employee.EmployeeId)}
                  className={`bg-white rounded-xl p-4 border transition-all cursor-pointer hover:shadow-md hover:-translate-y-0.5 ${
                    isFirst
                      ? 'border-amber-400 ring-2 ring-amber-400/30'
                      : isSecond
                      ? 'border-slate-300'
                      : 'border-amber-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full font-black text-sm flex items-center justify-center text-white ${
                          isFirst
                            ? 'bg-amber-500 shadow-md'
                            : isSecond
                            ? 'bg-slate-400'
                            : isThird
                            ? 'bg-amber-700'
                            : 'bg-slate-700'
                        }`}
                      >
                        #{idx + 1}
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{item.employee.FullName}</h4>
                        <p className="text-[11px] text-slate-500">
                          {item.roleName} • {item.companyName}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {item.completionRate}%
                    </span>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <span>
                      Tasks Done: <strong className="text-slate-900">{item.completedTasks}</strong>
                    </span>
                    <span className="text-[#8A4D1F] font-semibold flex items-center gap-0.5">
                      View Progress <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Daily Tasks List Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-[#8A4D1F]" />
              {isRegularEmployee ? `My Active Daily Tasks (${todayTodos.length})` : `Active Daily Goals Execution Table (${todayTodos.length})`}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isRegularEmployee
                ? 'Your assigned tasks for the selected date. Update progress, view supervisor comments, and attach documents.'
                : 'Higher-level managers can review, post feedback comments, and inspect attachments'}
            </p>
          </div>

          <button
            onClick={() => setActiveTab('daily-todos')}
            className="text-xs text-[#8A4D1F] font-bold hover:underline flex items-center gap-1"
          >
            Open Full Task Manager <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {todayTodos.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs bg-slate-50 rounded-xl border">
            No active daily tasks recorded for {selectedDate}.
          </div>
        ) : (
          <div className="space-y-3">
            {todayTodos.map(todo => {
              const rec = getRecTemplate(todo.RecurringTodoId);
              const emp = getEmp(todo.EmployeeId);
              const commentsForTodo = todoComments.filter(
                c => c.DailyTodoId === todo.DailyTodoId && canViewComment(currentEmployee.EmployeeId, c, todo)
              );
              const attachmentsForTodo = todoAttachments.filter(a => a.DailyTodoId === todo.DailyTodoId);

              return (
                <div
                  key={todo.DailyTodoId}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 hover:border-amber-300 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                          {rec ? rec.Priority : 'Medium'}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">
                          {rec ? rec.Title : 'Ad-hoc Operational Task'}
                        </h4>
                      </div>

                      <p className="text-xs text-slate-600">{rec?.Description}</p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span>
                          Assigned Staff:{' '}
                          <button
                            onClick={() => setSelectedEmployeeIdForModal(todo.EmployeeId)}
                            className="font-bold text-slate-800 hover:underline"
                          >
                            {emp?.FullName || 'Unassigned'} ({emp?.EmployeeNo})
                          </button>
                        </span>
                        <span>•</span>
                        <span>Date: {todo.TodoDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          todo.Status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : todo.Status === 'InProgress'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-slate-100 text-slate-700 border-slate-300'
                        }`}
                      >
                        {todo.Status}
                      </span>

                      {/* Action buttons */}
                      <button
                        onClick={() =>
                          setActiveCommentBoxId(
                            activeCommentBoxId === todo.DailyTodoId ? null : todo.DailyTodoId
                          )
                        }
                        className="p-1.5 bg-white border border-slate-200 hover:border-amber-400 rounded-lg text-slate-600 text-xs font-medium flex items-center gap-1"
                        title="Add Manager Comment"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                        Comment ({commentsForTodo.length})
                      </button>

                      <button
                        onClick={() =>
                          setActiveUploadBoxId(
                            activeUploadBoxId === todo.DailyTodoId ? null : todo.DailyTodoId
                          )
                        }
                        className="p-1.5 bg-white border border-slate-200 hover:border-amber-400 rounded-lg text-slate-600 text-xs font-medium flex items-center gap-1"
                        title="Upload Attachment"
                      >
                        <Paperclip className="w-3.5 h-3.5 text-blue-600" />
                        Proof ({attachmentsForTodo.length})
                      </button>
                    </div>
                  </div>

                  {/* Attached Files List */}
                  {attachmentsForTodo.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-200/60">
                      {attachmentsForTodo.map(att => (
                        <div
                          key={att.AttachmentId}
                          className="flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                        >
                          <Paperclip className="w-3.5 h-3.5 text-amber-700" />
                          <span className="font-semibold text-slate-800">{att.FileName}</span>
                          <span className="text-[10px] text-slate-400">({att.FileSize})</span>
                          <button
                            onClick={() => deleteTodoAttachment(att.AttachmentId)}
                            className="text-slate-400 hover:text-red-600 ml-1"
                            title="Delete attachment"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Manager Feedback Comments */}
                  {commentsForTodo.length > 0 && (
                    <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200/80 space-y-2">
                      <span className="text-xs font-bold text-[#8A4D1F] flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" /> Higher Authority Feedback
                      </span>

                      {commentsForTodo.map(cmt => (
                        <div key={cmt.CommentId} className="bg-white p-2.5 rounded-lg border border-amber-100 text-xs">
                          <div className="flex items-center justify-between font-bold text-slate-900 text-[11px]">
                            <span>
                              {cmt.AuthorName}{' '}
                              <span className="font-normal text-amber-800">({cmt.AuthorRoleName})</span>
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(cmt.CreatedAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-slate-700 mt-0.5">{cmt.Text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Input Box */}
                  {activeCommentBoxId === todo.DailyTodoId && (
                    <div className="bg-white p-3 rounded-xl border border-amber-300 space-y-2 animate-in fade-in">
                      <label className="block text-xs font-bold text-[#8A4D1F]">
                        Add Manager Feedback / Directive
                      </label>
                      <textarea
                        value={commentInputs[todo.DailyTodoId] || ''}
                        onChange={e =>
                          setCommentInputs(prev => ({ ...prev, [todo.DailyTodoId]: e.target.value }))
                        }
                        placeholder="Write constructive comment or approval note for this goal..."
                        className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-hidden"
                        rows={2}
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setActiveCommentBoxId(null)}
                          className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handlePostComment(todo.DailyTodoId)}
                          className="px-3 py-1 bg-[#8A4D1F] text-white rounded-lg text-xs font-bold hover:bg-[#723E18]"
                        >
                          Post Comment
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Attachment Upload Input Box */}
                  {activeUploadBoxId === todo.DailyTodoId && (
                    <div className="bg-white p-3 rounded-xl border border-blue-300 space-y-2 animate-in fade-in">
                      <label className="block text-xs font-bold text-slate-800">
                        Upload Proof Attachment (Simulated Document/Image)
                      </label>
                      <input
                        type="text"
                        value={uploadFileName}
                        onChange={e => setUploadFileName(e.target.value)}
                        placeholder="Enter file name e.g. Vault_Balancing_Form_Signed.pdf"
                        className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-hidden"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setActiveUploadBoxId(null)}
                          className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleUploadAttachment(todo.DailyTodoId)}
                          className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700"
                        >
                          Upload Attachment
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
