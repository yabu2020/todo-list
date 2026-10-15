import React, { useState } from 'react';
import { DailyTodo, Employee, RecurringTodo } from '../types';
import { useApp } from '../context/AppContext';
import {
  Mail,
  Send,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  X,
  BellRing,
  ShieldAlert,
  UserCheck,
  Paperclip,
} from 'lucide-react';

interface OutlookModalProps {
  isOpen: boolean;
  onClose: () => void;
  todo: DailyTodo | null;
  alertType?: 'OVERDUE' | 'IMPENDING' | 'MANUAL';
}

export const OutlookModal: React.FC<OutlookModalProps> = ({
  isOpen,
  onClose,
  todo,
  alertType = 'OVERDUE',
}) => {
  const { employees, recurringTodos, sendOutlookNotification, selectedDate } = useApp();

  const [customNote, setCustomNote] = useState('');
  const [includeCalendarInvite, setIncludeCalendarInvite] = useState(true);
  const [escalateToManager, setEscalateToManager] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const [toEmail, setToEmail] = useState('');
  const [ccEmail, setCcEmail] = useState('');
  const [subject, setSubject] = useState('');

  // Sync state whenever todo or isOpen changes, before early returns
  React.useEffect(() => {
    if (todo) {
      const assignedEmp = employees.find(e => e.EmployeeId === todo.EmployeeId);
      const recTemplate = recurringTodos.find(r => r.RecurringTodoId === todo.RecurringTodoId);
      const manager = employees.find(e => e.EmployeeId === assignedEmp?.ManagerId);

      const taskTitle = recTemplate?.Title || 'Daily Operational Goal';
      const isOverdue = todo.TodoDate < selectedDate;

      const defaultRecipient = assignedEmp?.Email || 'staff@nibbank.et';
      const managerEmail = manager?.Email || 'manager.ops@nibbank.et';
      const defaultSubject = isOverdue
        ? `[URGENT OVERDUE ALERT] NIB Goal: "${taskTitle}" (Due: ${todo.TodoDate})`
        : `[NIB GOAL DEADLINE REMINDER] "${taskTitle}" due at ${todo.TargetTime || '17:00'}`;

      setToEmail(defaultRecipient);
      setCcEmail(managerEmail);
      setSubject(defaultSubject);
      setCustomNote('');
      setSentSuccess(false);
    }
  }, [todo, isOpen, employees, recurringTodos, selectedDate]);

  if (!isOpen || !todo) return null;

  const assignedEmp = employees.find(e => e.EmployeeId === todo.EmployeeId);
  const recTemplate = recurringTodos.find(r => r.RecurringTodoId === todo.RecurringTodoId);
  const taskTitle = recTemplate?.Title || 'Daily Operational Goal';
  const taskDesc = recTemplate?.Description || todo.Comment || 'Bank routine procedure.';
  const priority = recTemplate?.Priority || 'High';

  const isOverdue = todo.TodoDate < selectedDate;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    setTimeout(() => {
      sendOutlookNotification(todo.DailyTodoId, customNote);
      setIsSending(false);
      setSentSuccess(true);
      setTimeout(() => {
        setSentSuccess(false);
        onClose();
      }, 2000);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden text-slate-800">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0078D4] to-[#005A9E] text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Mail className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base tracking-tight">
                  Microsoft Outlook Email Dispatch & Alert Service
                </h3>
                <span className="bg-amber-400 text-[#005A9E] font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase">
                  M365 Integrated
                </span>
              </div>
              <p className="text-xs text-sky-100">
                Send official NIB Bank task reminders and overdue notifications to staff Outlook inboxes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {sentSuccess ? (
          <div className="p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">
              Outlook Notification Dispatched Successfully!
            </h4>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              An email reminder has been delivered to <strong>{toEmail}</strong>. Audit trail logged in NIB Compliance Registry.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSend} className="p-4 sm:p-6 space-y-4">
            {/* Urgent Alert Header Status */}
            {isOverdue ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-900 text-xs font-medium">
                <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
                <div>
                  <span className="font-bold text-red-800">Status: Task Overdue! </span>
                  This goal expired on <strong>{todo.TodoDate}</strong>. Sending this dispatch will alert the assignee and log an escalation trace.
                </div>
              </div>
            ) : (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-900 text-xs font-medium">
                <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold text-amber-800">Status: Impending Deadline. </span>
                  Goal target time is <strong>{todo.TargetTime || '17:00'} today</strong>. Send this Outlook reminder so staff can complete it before cutoff.
                </div>
              </div>
            )}

            {/* Email Form Fields */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    To (Assigned Employee Outlook Email):
                  </label>
                  <input
                    type="email"
                    value={toEmail}
                    onChange={e => setToEmail(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#0078D4] focus:outline-none bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    CC (Supervisor / Manager Email):
                  </label>
                  <input
                    type="email"
                    value={ccEmail}
                    onChange={e => setCcEmail(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#0078D4] focus:outline-none bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject Line:</label>
                <input
                  type="text"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  required
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#0078D4] focus:outline-none bg-white font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Add Supervisor Note / Instruction (Optional):
                </label>
                <textarea
                  value={customNote}
                  onChange={e => setCustomNote(e.target.value)}
                  placeholder="e.g. Please expedite cash ledger reconciliation and upload signature before 5:00 PM cutoff."
                  rows={2}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#0078D4] focus:outline-none bg-white"
                />
              </div>
            </div>

            {/* Email Preview Card */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-700 border-b border-slate-200 flex items-center justify-between">
                <span>Outlook HTML Message Body Preview</span>
                <span className="text-[10px] text-slate-500 font-normal">NIB Bank Template #NIB-NOTIF-M365</span>
              </div>
              <div className="p-4 bg-white space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-[#8A4D1F] text-[#FDB913] font-black text-xs flex items-center justify-center">
                      NIB
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 text-xs">NIB International Bank Compliance Gateway</h5>
                      <p className="text-[10px] text-slate-500">Automated Daily Goal Notification System</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    priority === 'Critical' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {priority} Priority
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{taskTitle}</h4>
                  <p className="text-slate-600 text-xs mt-1">{taskDesc}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px]">
                  <div>
                    <span className="text-slate-500">Assigned Staff:</span>{' '}
                    <strong className="text-slate-800">{assignedEmp?.FullName || 'Staff Member'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Target Time:</span>{' '}
                    <strong className="text-slate-800">{todo.TargetTime || '17:00'} ({todo.TodoDate})</strong>
                  </div>
                </div>

                {customNote && (
                  <div className="p-2.5 bg-sky-50 border border-sky-200 rounded-lg text-sky-900 text-xs font-medium">
                    <strong>Manager Instruction:</strong> "{customNote}"
                  </div>
                )}
              </div>
            </div>

            {/* Additional Outlook Options */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={includeCalendarInvite}
                  onChange={e => setIncludeCalendarInvite(e.target.checked)}
                  className="rounded text-[#0078D4] focus:ring-[#0078D4]"
                />
                <Calendar className="w-3.5 h-3.5 text-[#0078D4]" />
                <span>Attach Outlook Calendar (.ics) Alarm</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={escalateToManager}
                  onChange={e => setEscalateToManager(e.target.checked)}
                  className="rounded text-[#0078D4] focus:ring-[#0078D4]"
                />
                <UserCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Log Executive Compliance Audit Trail</span>
              </label>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSending}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#0078D4] hover:bg-[#005A9E] rounded-xl transition-all shadow-md disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Connecting to Outlook 365...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Outlook Notification Now</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
