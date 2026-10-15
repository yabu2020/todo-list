import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { DailyTodo } from '../types';
import {
  Calendar,
  Play,
  Menu,
  User,
  ChevronDown,
  Bell,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  ExternalLink,
  Mail,
  Send,
  Timer,
  MessageSquare,
  MessageCircle,
  LogOut,
  Users,
} from 'lucide-react';
import { UserProfileDrawer } from './UserProfileDrawer';
import { OutlookModal } from './OutlookModal';
import { DatabaseInspectorModal } from './DatabaseInspectorModal';

export const Header: React.FC = () => {
  const {
    currentEmployee,
    roles,
    companies,
    divisions,
    selectedDate,
    setSelectedDate,
    executeCronGenerator,
    activeTab,
    setActiveTab,
    hasPermission,
    toggleMobileMenu,
    dailyTodos,
    recurringTodos,
    autoOutlookNotifEnabled,
    setAutoOutlookNotifEnabled,
    sendOutlookNotification,
    auditLogs,
    getAuthorizedEmployees,
    commentNotifications,
    markCommentNotifAsRead,
    markAllCommentNotifsAsRead,
    openTaskDetailModal,
    browserNotifPermission,
    requestBrowserNotificationPermission,
    logout,
    employees,
    quickSwitchUser,
  } = useApp();

  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'comments' | 'overdue' | 'impending'>('comments');
  const [outlookTodoModal, setOutlookTodoModal] = useState<DailyTodo | null>(null);
  const [cronNotice, setCronNotice] = useState<string | null>(null);
  const [autoSentOutlookIds, setAutoSentOutlookIds] = useState<string[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  const currentRole = roles.find(r => r.RoleId === currentEmployee.RoleId);
  const currentCompany = companies.find(c => c.CompanyId === currentEmployee.CompanyId);

  const authorizedEmpIds = new Set(getAuthorizedEmployees().map(e => e.EmployeeId));

  // Comment & reply notifications filtered for current recipient and authorized tasks
  const userCommentNotifs = commentNotifications.filter(n => {
    if (n.RecipientEmployeeId !== currentEmployee.EmployeeId) return false;
    const todo = dailyTodos.find(t => t.DailyTodoId === n.DailyTodoId);
    if (!todo) return false;
    if (todo.TaskType === 'Personal' && todo.EmployeeId !== currentEmployee.EmployeeId && todo.CreatedByEmployeeId !== currentEmployee.EmployeeId) {
      return false;
    }
    const isAssignee = todo.EmployeeId === currentEmployee.EmployeeId;
    const isCreator = todo.CreatedByEmployeeId === currentEmployee.EmployeeId;
    const isManagerInHierarchy = authorizedEmpIds.has(todo.EmployeeId) || (todo.CreatedByEmployeeId ? authorizedEmpIds.has(todo.CreatedByEmployeeId) : false);
    return isAssignee || isCreator || isManagerInHierarchy;
  });
  const unreadCommentNotifCount = userCommentNotifs.filter(n => !n.IsRead).length;

  // Overdue calculation for notifications (due date earlier than operating date)
  const overdueTodos = dailyTodos.filter(todo => {
    if (todo.Status === 'Completed' || todo.Status === 'Skipped') return false;
    if (todo.TodoDate >= selectedDate) return false;
    return authorizedEmpIds.has(todo.EmployeeId) || todo.EmployeeId === currentEmployee.EmployeeId;
  });

  // Impending deadline calculation (due today, pending/in-progress, target time remaining)
  const impendingTodos = dailyTodos.filter(todo => {
    if (todo.Status === 'Completed' || todo.Status === 'Skipped') return false;
    if (todo.TodoDate !== selectedDate) return false;
    return authorizedEmpIds.has(todo.EmployeeId) || todo.EmployeeId === currentEmployee.EmployeeId;
  });

  const totalUrgentCount = overdueTodos.length + impendingTodos.length + unreadCommentNotifCount;

  const isOutlookDispatched = (todoId: string) => {
    return autoSentOutlookIds.includes(todoId) || auditLogs.some(log => log.RecordId === todoId && log.Action === 'NOTIFY');
  };

  // Automatically dispatch Outlook notifications when user enables auto-dispatch & overdue/impending tasks exist
  useEffect(() => {
    if (!autoOutlookNotifEnabled) return;

    const urgentTodos = [...overdueTodos, ...impendingTodos];
    const unsentTodos = urgentTodos.filter(t => !isOutlookDispatched(t.DailyTodoId));

    if (unsentTodos.length > 0) {
      unsentTodos.forEach(todo => {
        sendOutlookNotification(
          todo.DailyTodoId,
          '[Auto Outlook Dispatch] System automatically sent overdue/impending deadline alert per user notification permission.'
        );
      });
      setCronNotice(`⚡ Outlook Auto-Dispatch: Automatically sent ${unsentTodos.length} email alert(s) to staff Outlook inboxes.`);
      setTimeout(() => setCronNotice(null), 5000);
    }
  }, [autoOutlookNotifEnabled, overdueTodos, impendingTodos, auditLogs, sendOutlookNotification]);

  // Close notifications popover on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRunCron = () => {
    const res = executeCronGenerator();
    setCronNotice(`Generated ${res.generatedCount} daily goal(s) for ${res.date}`);
    setTimeout(() => setCronNotice(null), 4000);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', show: true },
    { id: 'daily-todos', label: 'Daily Todos', show: true },
    { id: 'calendar', label: 'Calendar Schedule', show: true },
    { id: 'recurring', label: 'Recurring Templates', show: true },
    { id: 'org-hierarchy', label: 'Org Structure', show: hasPermission('MANAGE_ORG') },
    {
      id: 'employees',
      label: 'Employees',
      show: hasPermission('MANAGE_EMPLOYEE') || (hasPermission('VIEW_EMPLOYEE') && currentRole?.Name !== 'Employee'),
    },
    { id: 'roles', label: 'Admin & Permissions', show: hasPermission('MANAGE_USER') },
    { id: 'audit', label: 'Audit Logs', show: hasPermission('VIEW_AUDIT') },
  ].filter(item => item.show);

  // Auto-redirect if active tab is unauthorized for current user role
  React.useEffect(() => {
    const isAllowed = navItems.some(item => item.id === activeTab);
    if (!isAllowed) {
      setActiveTab('daily-todos');
    }
  }, [currentEmployee.EmployeeId, activeTab, navItems, setActiveTab]);

  return (
    <>
      <header className="bg-[#8A4D1F] text-white sticky top-0 z-50 shadow-md border-b border-amber-900/40 transition-all w-full">
        {/* Compact Non-Scrollable Header Bar */}
        <div className="w-full max-w-7xl mx-auto px-2 sm:px-6 py-2 flex items-center justify-between gap-1.5 sm:gap-4 relative">
          {/* Left: Mobile Menu Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              onClick={toggleMobileMenu}
              className="md:hidden p-1.5 rounded-lg bg-[#723E18] text-amber-200 hover:text-white hover:bg-[#5D3213] transition-colors border border-amber-900/50"
              title="Open Navigation Menu"
            >
              <Menu className="w-4 h-4 text-[#FDB913]" />
            </button>
          </div>

          {/* Right: Date Selector + Generator + Notification Bell + Profile Trigger */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Operating Date Selector */}
            <div className="flex items-center gap-1 bg-[#723E18] border border-amber-900/60 rounded-lg px-1.5 sm:px-2 py-1 text-xs">
              <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FDB913] shrink-0" />
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="bg-transparent text-white font-semibold text-[10px] sm:text-xs focus:outline-none cursor-pointer w-[92px] sm:w-[125px]"
                title="Change Operating System Date"
              />
            </div>

            {/* Quick Generator Button */}
            <button
              onClick={handleRunCron}
              className="flex items-center gap-1 bg-[#FDB913] hover:bg-[#e2a40f] text-[#1C1917] font-bold text-xs px-2 sm:px-2.5 py-1.5 rounded-lg transition-colors shadow-2xs shrink-0"
              title="Generate daily task instances from active recurring routines"
            >
              <Play className="w-3 h-3 fill-current shrink-0" />
              <span className="hidden md:inline text-xs">Generate Task</span>
              <span className="md:hidden text-[10px]">Gen</span>
            </button>

            {/* Notification Bell with Overdue Alert & Impending Deadline Count */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsNotificationOpen(prev => !prev);
                }}
                className="relative p-1.5 sm:p-2 rounded-lg bg-[#723E18] hover:bg-[#5D3213] text-amber-200 hover:text-white transition-colors border border-amber-900/60 cursor-pointer"
                title="View Overdue Goals, Impending Deadlines & Outlook Alerts"
              >
                <Bell className="w-4 h-4 text-[#FDB913]" />
                {totalUrgentCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white font-mono text-[9px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center border border-amber-900 shadow-sm animate-pulse">
                    {totalUrgentCount > 9 ? '9+' : totalUrgentCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {isNotificationOpen && (
                <div className="fixed top-12 left-2 right-2 sm:absolute sm:top-full sm:left-auto sm:right-0 sm:mt-2 w-auto sm:w-[420px] max-w-md sm:max-w-[420px] mx-auto sm:mx-0 bg-white rounded-2xl shadow-2xl border border-slate-300 z-50 overflow-hidden text-slate-800 animate-in fade-in zoom-in-95 duration-150">
                  {/* Popover Header */}
                  <div className="bg-[#8A4D1F] text-white p-3 sm:p-3.5 border-b border-amber-900/40 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Bell className="w-4 h-4 text-[#FDB913] shrink-0" />
                        <h3 className="font-bold text-xs truncate">Notifications & Outlook Center</h3>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="bg-red-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                          {overdueTodos.length} Overdue
                        </span>
                        <span className="bg-amber-400 text-amber-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                          {impendingTodos.length} Due Soon
                        </span>
                        <button
                          onClick={() => setIsNotificationOpen(false)}
                          className="p-1 hover:bg-white/10 rounded text-amber-200 hover:text-white transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Browser Push Notifications Permission Controller */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5 bg-[#723E18] px-2.5 py-1.5 rounded-lg border border-amber-900/50 text-[11px]">
                      <span className="flex items-center gap-1.5 text-amber-100 font-semibold">
                        <Bell className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span>Browser Push Alerts:</span>
                      </span>
                      {browserNotifPermission === 'granted' ? (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-600 text-white flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-white" />
                          <span>ACTIVE</span>
                        </span>
                      ) : browserNotifPermission === 'denied' ? (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-700 text-white flex items-center gap-1 shrink-0" title="Permission blocked in browser settings">
                          <X className="w-3 h-3 text-white" />
                          <span>BLOCKED</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => requestBrowserNotificationPermission()}
                          className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#FDB913] text-[#1C1917] hover:bg-amber-300 transition-colors flex items-center gap-1 shrink-0 animate-pulse"
                          title="Click to enable browser notifications for task comments and assignments"
                        >
                          <span>ENABLE ALERTS</span>
                        </button>
                      )}
                    </div>

                    {/* Auto-Outlook Notification Dispatch Option Switcher */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5 bg-[#723E18] px-2.5 py-1.5 rounded-lg border border-amber-900/50 text-[11px]">
                      <span className="flex items-center gap-1.5 text-amber-100 font-semibold">
                        <Mail className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                        <span>Auto-Send to Outlook:</span>
                      </span>
                      <button
                        onClick={() => setAutoOutlookNotifEnabled(!autoOutlookNotifEnabled)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase transition-all flex items-center gap-1 shrink-0 ${
                          autoOutlookNotifEnabled
                            ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                        title="Allow / Disable automatic Outlook email alerts when tasks are notified in bell"
                      >
                        {autoOutlookNotifEnabled && <CheckCircle2 className="w-3 h-3 text-white" />}
                        <span>{autoOutlookNotifEnabled ? 'ALLOWED' : 'DISABLED'}</span>
                      </button>
                    </div>

                    {/* Notification Filter Tabs */}
                    <div className="flex items-center bg-[#723E18] p-1 rounded-lg gap-1 text-[11px] font-semibold">
                      <button
                        onClick={() => setNotifTab('comments')}
                        className={`flex-1 py-1 rounded-md transition-colors flex items-center justify-center gap-1 relative ${
                          notifTab === 'comments' ? 'bg-[#FDB913] text-[#1C1917] font-bold' : 'text-amber-200 hover:text-white'
                        }`}
                      >
                        <MessageSquare className="w-3 h-3 text-[#8A4D1F] shrink-0" />
                        <span className="truncate">Comments ({userCommentNotifs.length})</span>
                        {unreadCommentNotifCount > 0 && (
                          <span className="ml-0.5 px-1.5 py-0.2 text-[9px] font-extrabold bg-red-600 text-white rounded-full">
                            {unreadCommentNotifCount}
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => setNotifTab('overdue')}
                        className={`flex-1 py-1 rounded-md transition-colors flex items-center justify-center gap-1 ${
                          notifTab === 'overdue' ? 'bg-[#FDB913] text-[#1C1917] font-bold' : 'text-amber-200 hover:text-white'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3 text-red-700 shrink-0" />
                        <span className="truncate">Overdue ({overdueTodos.length})</span>
                      </button>
                      <button
                        onClick={() => setNotifTab('impending')}
                        className={`flex-1 py-1 rounded-md transition-colors flex items-center justify-center gap-1 ${
                          notifTab === 'impending' ? 'bg-[#FDB913] text-[#1C1917] font-bold' : 'text-amber-200 hover:text-white'
                        }`}
                      >
                        <Timer className="w-3 h-3 text-amber-900 shrink-0" />
                        <span className="truncate">Expiring ({impendingTodos.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Notification List */}
                  <div className="max-h-84 overflow-y-auto divide-y divide-slate-100">
                    {notifTab === 'comments' ? (
                      userCommentNotifs.length > 0 ? (
                        <>
                          {unreadCommentNotifCount > 0 && (
                            <div className="p-2 bg-amber-50/70 border-b border-amber-100 flex items-center justify-between text-[11px] px-3">
                              <span className="text-amber-900 font-semibold">
                                💬 {unreadCommentNotifCount} unread comment notification(s)
                              </span>
                              <button
                                onClick={markAllCommentNotifsAsRead}
                                className="text-[10px] font-bold text-[#8A4D1F] hover:underline"
                              >
                                Mark all as read
                              </button>
                            </div>
                          )}
                          {userCommentNotifs.map(notif => {
                            const notifDate = new Date(notif.CreatedAt);
                            const formattedTime = isNaN(notifDate.getTime())
                              ? notif.CreatedAt
                              : `${notifDate.toLocaleDateString()} ${notifDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

                            return (
                              <div
                                key={notif.NotificationId}
                                onClick={() => {
                                  markCommentNotifAsRead(notif.NotificationId);
                                  openTaskDetailModal(notif.DailyTodoId);
                                  setIsNotificationOpen(false);
                                }}
                                className={`p-3 transition-colors cursor-pointer flex items-start gap-2.5 ${
                                  !notif.IsRead
                                    ? 'bg-amber-50/90 hover:bg-amber-100/80 border-l-4 border-l-[#8A4D1F]'
                                    : 'bg-white hover:bg-slate-50'
                                }`}
                              >
                                <div className="p-1.5 rounded-lg bg-amber-100 text-[#8A4D1F] shrink-0 mt-0.5">
                                  <MessageSquare className="w-4 h-4 text-[#8A4D1F]" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-1">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span className="font-bold text-xs text-slate-900 truncate">
                                        {notif.AuthorName}
                                      </span>
                                      <span className="text-[9px] px-1.5 py-0.2 bg-amber-100 text-[#8A4D1F] rounded font-semibold shrink-0">
                                        {notif.AuthorRoleName}
                                      </span>
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-mono shrink-0">
                                      {formattedTime}
                                    </span>
                                  </div>

                                  <p className="text-[11px] font-semibold text-slate-800 mt-1 truncate">
                                    <span className="text-[#8A4D1F] font-bold me-1">
                                      {notif.Type === 'REPLY' ? 'Replied on' : 'Commented on'}:
                                    </span>
                                    "{notif.TaskTitle}"
                                  </p>

                                  <div className="mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 line-clamp-2 italic">
                                    "{notif.CommentPreview}"
                                  </div>

                                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100 text-[10px]">
                                    <span className="text-[#8A4D1F] font-bold flex items-center gap-1">
                                      <span>Open conversation details</span>
                                      <ExternalLink className="w-3 h-3 text-[#8A4D1F]" />
                                    </span>
                                    {!notif.IsRead && (
                                      <span className="text-[9px] font-extrabold bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded-full uppercase">
                                        NEW
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </>
                      ) : (
                        <div className="p-6 text-center text-slate-500 space-y-2">
                          <MessageCircle className="w-8 h-8 text-amber-600/60 mx-auto" />
                          <p className="font-bold text-xs text-slate-800">No Comment Notifications</p>
                          <p className="text-[11px] text-slate-500">
                            You will receive alerts here when managers or team members comment on tasks.
                          </p>
                        </div>
                      )
                    ) : notifTab === 'overdue' ? (
                      overdueTodos.length > 0 ? (
                        overdueTodos.map(todo => {
                          const rec = recurringTodos.find(r => r.RecurringTodoId === todo.RecurringTodoId);
                          const title = rec?.Title || 'Daily Operational Goal';
                          const desc = rec?.Description || todo.Comment || 'Routine banking compliance item.';
                          return (
                            <div
                              key={todo.DailyTodoId}
                              className="p-3 bg-red-50/40 hover:bg-red-50 transition-colors flex items-start gap-2.5"
                            >
                              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5 animate-pulse" />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <h4 className="font-bold text-xs text-slate-900 truncate">{title}</h4>
                                  <span className="text-[9px] font-mono font-bold bg-red-100 text-red-800 px-1.5 py-0.5 rounded border border-red-200">
                                    Expired: {todo.TodoDate}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">{desc}</p>
                                
                                <div className="flex items-center justify-between mt-2 pt-1 border-t border-red-100 text-[10px]">
                                  <span className="text-slate-500">
                                    Priority: <strong className="text-red-700">{rec?.Priority || 'High'}</strong>
                                  </span>

                                  <div className="flex items-center gap-2">
                                    {isOutlookDispatched(todo.DailyTodoId) ? (
                                      <span className="flex items-center gap-1 text-[10px] font-bold text-[#0078D4] bg-sky-50 px-2 py-0.5 rounded border border-sky-200" title="Outlook notification sent automatically or manually">
                                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                        <span>Outlook Dispatched</span>
                                      </span>
                                    ) : (
                                      <button
                                        onClick={() => {
                                          setOutlookTodoModal(todo);
                                          setIsNotificationOpen(false);
                                        }}
                                        className="flex items-center gap-1 px-2 py-0.5 bg-[#0078D4] text-white hover:bg-[#005A9E] font-bold rounded shadow-2xs transition-colors"
                                        title="Send Outlook Overdue Alert Email"
                                      >
                                        <Mail className="w-3 h-3" />
                                        <span>Outlook Alert</span>
                                      </button>
                                    )}
                                    <button
                                      onClick={() => {
                                        setActiveTab('daily-todos');
                                        setIsNotificationOpen(false);
                                      }}
                                      className="text-[#8A4D1F] hover:text-amber-900 font-bold flex items-center gap-0.5 underline"
                                    >
                                      <span>View</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-6 text-center text-slate-500 space-y-2">
                          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                          <p className="font-bold text-xs text-slate-800">No Overdue Goals!</p>
                          <p className="text-[11px] text-slate-500">
                            All routine goals for operating dates are up to date.
                          </p>
                        </div>
                      )
                    ) : (
                      impendingTodos.length > 0 ? (
                        impendingTodos.map(todo => {
                          const rec = recurringTodos.find(r => r.RecurringTodoId === todo.RecurringTodoId);
                          const title = rec?.Title || 'Daily Operational Goal';
                          const desc = rec?.Description || todo.Comment || 'Routine banking compliance item.';
                          const targetTime = todo.TargetTime || '17:30';
                          return (
                            <div
                              key={todo.DailyTodoId}
                              className="p-3 bg-amber-50/50 hover:bg-amber-50 transition-colors flex items-start gap-2.5"
                            >
                              <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 animate-spin" style={{ animationDuration: '6s' }} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <h4 className="font-bold text-xs text-slate-900 truncate">{title}</h4>
                                  <span className="text-[9px] font-mono font-bold bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                                    <Timer className="w-2.5 h-2.5 text-amber-700" />
                                    Due: {targetTime} (Today)
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">{desc}</p>
                                
                                <div className="flex items-center justify-between mt-2 pt-1 border-t border-amber-200/60 text-[10px]">
                                  <span className="text-amber-900 font-semibold bg-amber-100/70 px-1.5 py-0.5 rounded">
                                    ⏳ Target cutoff: {targetTime}
                                  </span>

                                  <div className="flex items-center gap-2">
                                    {isOutlookDispatched(todo.DailyTodoId) ? (
                                      <span className="flex items-center gap-1 text-[10px] font-bold text-[#0078D4] bg-sky-50 px-2 py-0.5 rounded border border-sky-200" title="Outlook notification sent automatically or manually">
                                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                        <span>Outlook Dispatched</span>
                                      </span>
                                    ) : (
                                      <button
                                        onClick={() => {
                                          setOutlookTodoModal(todo);
                                          setIsNotificationOpen(false);
                                        }}
                                        className="flex items-center gap-1 px-2 py-0.5 bg-[#0078D4] text-white hover:bg-[#005A9E] font-bold rounded shadow-2xs transition-colors"
                                        title="Send Outlook Impending Deadline Reminder"
                                      >
                                        <Mail className="w-3 h-3" />
                                        <span>Outlook Reminder</span>
                                      </button>
                                    )}
                                    <button
                                      onClick={() => {
                                        setActiveTab('daily-todos');
                                        setIsNotificationOpen(false);
                                      }}
                                      className="text-[#8A4D1F] hover:text-amber-900 font-bold flex items-center gap-0.5 underline"
                                    >
                                      <span>View</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-6 text-center text-slate-500 space-y-2">
                          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                          <p className="font-bold text-xs text-slate-800">No Impending Deadlines!</p>
                          <p className="text-[11px] text-slate-500">
                            No active goals due within the next few hours for today.
                          </p>
                        </div>
                      )
                    )}
                  </div>

                  {/* Popover Footer */}
                  <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs gap-2">
                    <button
                      onClick={() => {
                        setActiveTab('daily-todos');
                        setIsNotificationOpen(false);
                      }}
                      className="flex-1 text-center py-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold rounded-lg text-[11px] transition-colors"
                    >
                      Open Daily Goals Matrix
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Dev Account Switcher (Header Select) */}
            <div className="hidden xl:flex items-center gap-1 bg-[#723E18] border border-amber-900/60 rounded-lg px-2 py-1 text-xs text-white">
              <Users className="w-3.5 h-3.5 text-[#FDB913] shrink-0" />
              <select
                value={currentEmployee.EmployeeId}
                onChange={e => quickSwitchUser(e.target.value)}
                className="bg-transparent text-amber-100 font-semibold text-[11px] outline-none cursor-pointer max-w-[130px] truncate"
                title="[DEV MODE] Switch user role instantly"
              >
                {employees.map(emp => {
                  const r = roles.find(role => role.RoleId === emp.RoleId);
                  return (
                    <option key={emp.EmployeeId} value={emp.EmployeeId} className="bg-slate-900 text-white">
                      {emp.FullName.split(' ')[0]} ({r?.Name})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Profile Drawer Trigger */}
            <button
              onClick={() => setIsProfileDrawerOpen(true)}
              className="flex items-center gap-1 sm:gap-1.5 bg-[#723E18] hover:bg-[#5D3213] border border-amber-900/60 rounded-lg px-1.5 sm:px-2 py-1 text-xs text-white transition-colors shrink-0"
              title="View Staff Profile & Branch Info"
            >
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#FDB913] text-[#8A4D1F] font-bold flex items-center justify-center text-[10px] shrink-0 border border-amber-300">
                {currentEmployee.FullName.charAt(0)}
              </div>
              <div className="hidden lg:block text-left max-w-[90px] truncate">
                <div className="font-semibold text-white text-[11px] truncate leading-tight">
                  {currentEmployee.FullName.split(' ')[0]}
                </div>
                <div className="text-[9px] text-amber-200/90 truncate">{currentRole?.Name}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-amber-200 hidden sm:block" />
            </button>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="flex items-center gap-1 bg-red-900/80 hover:bg-red-800 text-red-100 border border-red-700/60 rounded-lg px-2 py-1 text-xs font-bold transition-colors shrink-0"
              title="Sign Out of Portal"
            >
              <LogOut className="w-3.5 h-3.5 text-red-200" />
              <span className="hidden md:inline text-[11px]">Log Out</span>
            </button>
          </div>
        </div>

        {/* Compact Notice Toast if cron executed */}
        {cronNotice && (
          <div className="bg-[#5D3213] text-[#FDB913] text-[11px] font-semibold py-1 px-4 text-center border-t border-amber-950/40">
            {cronNotice}
          </div>
        )}
      </header>

      {/* User Profile & Branch Info Drawer */}
      <UserProfileDrawer
        isOpen={isProfileDrawerOpen}
        onClose={() => setIsProfileDrawerOpen(false)}
      />

      {/* Outlook Email Dispatch Modal */}
      <OutlookModal
        isOpen={!!outlookTodoModal}
        onClose={() => setOutlookTodoModal(null)}
        todo={outlookTodoModal}
      />

      {/* PostgreSQL Full DB Inspector Modal */}
      <DatabaseInspectorModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
      />
    </>
  );
};
