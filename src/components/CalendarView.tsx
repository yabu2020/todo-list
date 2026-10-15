import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SchedulerView } from './SchedulerView';
import { DailyTodo, DailyTodoStatus, PriorityLevel, StickyNoteTask, CustomLabel } from '../types';
import {
  X,
  Plus,
  Edit3,
  List,
  ListOrdered,
  Indent,
  Outdent,
  RemoveFormatting,
  Calendar,
  Clock,
  Flag,
  Tag,
  Repeat,
  Trash2,
} from 'lucide-react';

export interface RegisteredStream {
  id: string;
  name: string;
  department: string;
  color: string;
}

const initialRegisteredStreams: RegisteredStream[] = [
  { id: 's1', name: 'Core Banking', department: 'All Departments', color: '#10B981' },
  { id: 's2', name: 'Credit Operations', department: 'All Departments', color: '#F97316' },
  { id: 's3', name: 'Cybersecurity', department: 'All Departments', color: '#0284C7' },
  { id: 's4', name: 'Digital Banking Business', department: 'All Departments', color: '#2563EB' },
  { id: 's5', name: 'EPMO', department: 'All Departments', color: '#9333EA' },
  { id: 's6', name: 'Finance', department: 'All Departments', color: '#D97706' },
  { id: 's7', name: 'IFB', department: 'All Departments', color: '#0D9488' },
  { id: 's8', name: 'Internal Audit', department: 'All Departments', color: '#7E22CE' },
  { id: 's9', name: 'International Banking', department: 'All Departments', color: '#C2410C' },
  { id: 's10', name: 'Retail & SME', department: 'All Departments', color: '#16A34A' },
  { id: 's11', name: 'Risk Management & Compliance', department: 'All Departments', color: '#DC2626' },
  { id: 's12', name: 'Strategy', department: 'All Departments', color: '#4F46E5' },
  { id: 's13', name: 'Whole Sale Banking', department: 'All Departments', color: '#0284C7' },
];

export const CalendarView: React.FC = () => {
  const {
    dailyTodos,
    recurringTodos,
    employees,
    roles,
    currentEmployee,
    selectedDate: appSelectedDate,
    updateDailyTodo,
    updateDailyTodoStatus,
    deleteDailyTodo,
    createAdHocDailyTodo,
    canAssignTasks,
    getAssignableEmployees,
    getImmediateSuperior,
    getAuthorizedDailyTodos,
    isTaskOwner,
  } = useApp();

  // Create Task Modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<'None' | 'Low' | 'Med' | 'High' | 'Urgent'>('Med');
  const [newComment, setNewComment] = useState('');
  const [newAssignedEmpId, setNewAssignedEmpId] = useState(currentEmployee.EmployeeId);
  const [scheduledDateMode, setScheduledDateMode] = useState<'Specific Date' | 'Unscheduled (Flexible)'>('Specific Date');
  const [scheduledDate, setScheduledDate] = useState(appSelectedDate || new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('09:00 - 10:00');
  const [selectedStreams, setSelectedStreams] = useState<string[]>(['Core Banking']);
  const [isRecurring, setIsRecurring] = useState(false);

  // Streams Management Modal state
  const [registeredStreams, setRegisteredStreams] = useState<RegisteredStream[]>(initialRegisteredStreams);
  const [isRegisterStreamsModalOpen, setIsRegisterStreamsModalOpen] = useState(false);
  const [newRegisterStreamTitle, setNewRegisterStreamTitle] = useState('');
  const [newRegisterStreamDept, setNewRegisterStreamDept] = useState('All Departments');
  const [newRegisterStreamColor, setNewRegisterStreamColor] = useState('#10B981');

  // Edit Note Modal state (rich formatting format matching Create modal)
  const [editingTodo, setEditingTodo] = useState<DailyTodo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<'None' | 'Low' | 'Med' | 'High' | 'Urgent'>('Med');
  const [editAssignedEmpId, setEditAssignedEmpId] = useState('');
  const [editScheduledDateMode, setEditScheduledDateMode] = useState<'Specific Date' | 'Unscheduled (Flexible)'>('Specific Date');
  const [editScheduledDate, setEditScheduledDate] = useState('');
  const [editTimeSlot, setEditTimeSlot] = useState('09:00 - 10:00');
  const [editSelectedStreams, setEditSelectedStreams] = useState<string[]>(['Core Banking']);
  const [editIsRecurring, setEditIsRecurring] = useState(false);

  // Role details
  const currentRole = roles.find(r => r.RoleId === currentEmployee.RoleId);

  // Toggle Stream selection
  const toggleStream = (streamName: string) => {
    setSelectedStreams(prev =>
      prev.includes(streamName) ? prev.filter(s => s !== streamName) : [...prev, streamName]
    );
  };

  const toggleEditStream = (streamName: string) => {
    setEditSelectedStreams(prev =>
      prev.includes(streamName) ? prev.filter(s => s !== streamName) : [...prev, streamName]
    );
  };

  // Register new stream submit
  const handleRegisterStreamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRegisterStreamTitle.trim()) return;

    const newStreamObj: RegisteredStream = {
      id: `s_${Date.now()}`,
      name: newRegisterStreamTitle.trim(),
      department: newRegisterStreamDept,
      color: newRegisterStreamColor,
    };

    setRegisteredStreams(prev => [...prev, newStreamObj]);
    if (!selectedStreams.includes(newStreamObj.name)) {
      setSelectedStreams(prev => [...prev, newStreamObj.name]);
    }
    setNewRegisterStreamTitle('');
  };

  // Delete stream
  const handleDeleteStream = (streamId: string) => {
    setRegisteredStreams(prev => prev.filter(s => s.id !== streamId));
  };

  // Convert AppContext dailyTodos (filtered by authorized hierarchy) to StickyNoteTask[] expected by SchedulerView
  const schedulerTasks: StickyNoteTask[] = getAuthorizedDailyTodos().map(todo => {
    const recurring = todo.RecurringTodoId
      ? recurringTodos.find(r => r.RecurringTodoId === todo.RecurringTodoId)
      : null;

    const extra = todo as unknown as { Title?: string; Description?: string; Priority?: PriorityLevel };
    const title = recurring?.Title || extra.Title || todo.Comment || 'Operational Goal';
    const description = recurring?.Description || extra.Description || todo.Comment || '';
    const priority = recurring?.Priority || extra.Priority || 'Medium';

    let noteColor: StickyNoteTask['noteColor'] = 'yellow';
    if (priority === 'Critical') noteColor = 'orange';
    else if (priority === 'High') noteColor = 'brown';
    else if (priority === 'Low') noteColor = 'silver';
    else if (todo.Status === 'Completed') noteColor = 'emerald';

    let recurringFrequency: 'none' | 'daily' | 'weekdays' | 'weekly' = 'none';
    if (recurring) {
      if (recurring.Frequency === 'Daily') recurringFrequency = 'daily';
      else if (recurring.Frequency === 'Weekly') recurringFrequency = 'weekly';
    }

    return {
      id: todo.DailyTodoId,
      title,
      contentRich: description,
      date: todo.TodoDate || 'Unscheduled',
      scheduledTimeSlot: todo.TargetTime || 'Unscheduled',
      completed: todo.Status === 'Completed',
      status: todo.Status,
      priority,
      tags: ['Core Banking', 'Credit Operations'],
      noteColor,
      isRecurring: !!todo.RecurringTodoId,
      recurringFrequency,
      canEditOrDelete: isTaskOwner(todo),
      createdByEmployeeId: todo.CreatedByEmployeeId || todo.EmployeeId,
    };
  });

  const handleToggleTaskCompleted = (id: string) => {
    const todo = dailyTodos.find(t => t.DailyTodoId === id);
    if (todo) {
      const newStatus = todo.Status === 'Completed' ? 'Pending' : 'Completed';
      updateDailyTodoStatus(id, newStatus, newStatus === 'Completed' ? 'Marked complete' : 'Reopened task');
    }
  };

  const handleUpdateTaskStatus = (id: string, status: DailyTodoStatus) => {
    updateDailyTodoStatus(id, status, `Status changed to ${status}`);
  };

  const handleDeleteTask = (id: string) => {
    const todo = dailyTodos.find(t => t.DailyTodoId === id);
    if (todo && isTaskOwner(todo)) {
      deleteDailyTodo(id);
    }
  };

  // Empty labels array (no mock data)
  const labels: CustomLabel[] = [];

  // Update note date/slot handler
  const handleUpdateNoteSlot = (id: string, date: string, timeSlotStr: string) => {
    const todo = dailyTodos.find(t => t.DailyTodoId === id);
    if (todo && isTaskOwner(todo)) {
      const formattedDate = date === 'Unscheduled' ? '' : date;
      updateDailyTodo(id, {
        TodoDate: formattedDate,
        TargetTime: timeSlotStr,
      });
    }
  };

  // Duplicate task to another date & slot
  const handleDuplicateTaskToSlot = (task: StickyNoteTask, date: string, timeSlotStr: string) => {
    const targetDate = (!date || date === 'Unscheduled') ? new Date().toISOString().split('T')[0] : date;
    createAdHocDailyTodo({
      EmployeeId: currentEmployee.EmployeeId,
      CompanyId: currentEmployee.CompanyId,
      TodoDate: targetDate,
      TargetTime: timeSlotStr,
      Title: `${task.title} (Copy)`,
      Description: task.contentRich || '',
      Priority: 'Medium',
      Comment: 'Scheduled copy created via Calendar',
    });
  };

  // Open New Note Modal with presets from calendar schedule
  const handleOpenNewNoteModal = (presetDate?: string, presetTimeSlot?: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (presetDate && presetDate !== 'Unscheduled') {
      setScheduledDateMode('Specific Date');
      setScheduledDate(presetDate);
    } else {
      setScheduledDateMode('Specific Date');
      setScheduledDate(todayStr);
    }

    if (presetTimeSlot && presetTimeSlot !== 'Unscheduled') {
      setTimeSlot(presetTimeSlot);
    } else {
      setTimeSlot('09:00 - 10:00');
    }

    setNewTitle('');
    setNewDesc('');
    setNewComment('');
    setNewPriority('Med');
    setNewAssignedEmpId(currentEmployee.EmployeeId);
    setSelectedStreams(['Core Banking']);
    setIsRecurring(false);
    setIsCreateModalOpen(true);
  };

  // Create task form submit (Ad-Hoc)
  const handleCreateAdHoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const targetEmpId = canAssignTasks ? newAssignedEmpId : currentEmployee.EmployeeId;
    const targetEmp = employees.find(e => e.EmployeeId === targetEmpId) || currentEmployee;

    let sysPriority: PriorityLevel = 'Medium';
    if (newPriority === 'Urgent') sysPriority = 'Critical';
    else if (newPriority === 'High') sysPriority = 'High';
    else if (newPriority === 'Med') sysPriority = 'Medium';
    else if (newPriority === 'Low' || newPriority === 'None') sysPriority = 'Low';

    const targetDate = scheduledDateMode === 'Specific Date' && scheduledDate ? scheduledDate : new Date().toISOString().split('T')[0];

    const fullDescParts = [];
    if (newDesc) fullDescParts.push(newDesc);
    if (selectedStreams.length > 0) fullDescParts.push(`[Streams: ${selectedStreams.join(', ')}]`);
    if (timeSlot !== 'Unscheduled (Flexible)') fullDescParts.push(`[Time Slot: ${timeSlot}]`);

    createAdHocDailyTodo({
      EmployeeId: targetEmp.EmployeeId,
      CompanyId: targetEmp.CompanyId,
      TodoDate: targetDate,
      TargetTime: timeSlot !== 'Unscheduled (Flexible)' ? timeSlot : '09:00 - 10:00',
      Title: newTitle.trim(),
      Description: fullDescParts.join('\n'),
      Priority: sysPriority,
      Comment: newComment || 'Created via Calendar Scheduler',
    });

    setIsCreateModalOpen(false);
  };

  // Open Edit Note Modal
  const handleEditNote = (note: StickyNoteTask) => {
    const found = dailyTodos.find(d => d.DailyTodoId === note.id);
    if (found && isTaskOwner(found)) {
      setEditingTodo(found);
      const extra = found as unknown as { Title?: string; Description?: string; Priority?: PriorityLevel };
      setEditTitle(extra.Title || note.title || found.Comment || '');
      setEditDesc(extra.Description || note.contentRich || found.Comment || '');

      const p = extra.Priority || 'Medium';
      if (p === 'Critical') setEditPriority('Urgent');
      else if (p === 'High') setEditPriority('High');
      else if (p === 'Medium') setEditPriority('Med');
      else setEditPriority('Low');

      setEditAssignedEmpId(found.EmployeeId || currentEmployee.EmployeeId);

      if (found.TodoDate) {
        setEditScheduledDateMode('Specific Date');
        setEditScheduledDate(found.TodoDate);
      } else if (note.date && note.date !== 'Unscheduled') {
        setEditScheduledDateMode('Specific Date');
        setEditScheduledDate(note.date);
      } else {
        setEditScheduledDateMode('Unscheduled (Flexible)');
        setEditScheduledDate(new Date().toISOString().split('T')[0]);
      }

      setEditTimeSlot(found.TargetTime || note.scheduledTimeSlot || '09:00 - 10:00');
      setEditIsRecurring(!!found.RecurringTodoId);
      setEditSelectedStreams(['Core Banking']);
    }
  };

  // Submit Edit Note
  const handleSaveEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTodo) return;

    let sysPriority: PriorityLevel = 'Medium';
    if (editPriority === 'Urgent') sysPriority = 'Critical';
    else if (editPriority === 'High') sysPriority = 'High';
    else if (editPriority === 'Med') sysPriority = 'Medium';
    else if (editPriority === 'Low' || editPriority === 'None') sysPriority = 'Low';

    const targetDate = editScheduledDateMode === 'Specific Date' && editScheduledDate ? editScheduledDate : '';

    updateDailyTodo(editingTodo.DailyTodoId, {
      Title: editTitle,
      Description: editDesc,
      Comment: editDesc,
      Priority: sysPriority,
      TodoDate: targetDate,
      TargetTime: editTimeSlot,
      EmployeeId: editAssignedEmpId || currentEmployee.EmployeeId,
    });

    setEditingTodo(null);
  };

  return (
    <div className="space-y-4">
      {/* Scheduler Component */}
      <SchedulerView
        tasks={schedulerTasks}
        labels={labels}
        onUpdateNoteSlot={handleUpdateNoteSlot}
        onDuplicateTaskToSlot={handleDuplicateTaskToSlot}
        onOpenNewNoteModal={handleOpenNewNoteModal}
        onEditNote={handleEditNote}
        onToggleTaskCompleted={handleToggleTaskCompleted}
        onUpdateTaskStatus={handleUpdateTaskStatus}
        onDeleteTask={handleDeleteTask}
      />

      {/* MODAL: CREATE NEW TASK */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-[#8A4D1F] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-300" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  CREATE NEW TASK
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-amber-100 hover:text-white p-1 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleCreateAdHoc} className="p-5 overflow-y-auto space-y-4 text-xs font-sans">
              {/* TASK TITLE */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                  TASK TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g., Conduct Vault Cash Audit & Reconciliation"
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium placeholder:text-slate-400 focus:outline-none focus:border-[#8A4D1F] focus:bg-white text-xs shadow-2xs"
                />
              </div>

              {/* TASK DETAILS & RICH FORMATTING */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider">
                    TASK DETAILS
                  </label>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    RICH FORMATTING
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                  {/* Toolbar */}
                  <div className="border-b border-slate-200 bg-slate-50/80 px-2.5 py-1.5 flex items-center gap-1 text-slate-700 flex-wrap text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '**bold**')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded font-bold cursor-pointer"
                      title="Bold"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '*italic*')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded italic cursor-pointer"
                      title="Italic"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '<u>underline</u>')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded underline cursor-pointer"
                      title="Underline"
                    >
                      U
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '~~strikethrough~~')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded line-through cursor-pointer"
                      title="Strikethrough"
                    >
                      S
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '\n> ')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded font-serif text-sm cursor-pointer"
                      title="Quote"
                    >
                      ”
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '\n- ')}
                      className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      title="Bullet List"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '\n1. ')}
                      className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      title="Numbered List"
                    >
                      <ListOrdered className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '  ')}
                      className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      title="Indent"
                    >
                      <Indent className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d.replace(/^  /gm, ''))}
                      className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      title="Outdent"
                    >
                      <Outdent className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setNewDesc('')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
                      title="Clear Formatting"
                    >
                      <RemoveFormatting className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    placeholder="Enter task instructions, requirements, or steps..."
                    className="w-full p-3 text-slate-800 placeholder:text-slate-400 focus:outline-none text-xs min-h-[90px]"
                  />
                </div>
              </div>

              {/* ASSIGN TO (TASK OWNER / HIERARCHY DELEGATION) */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                  ASSIGN TO (RECIPIENT / HIERARCHY ASSIGNMENT)
                </label>
                <div>
                  <select
                    value={newAssignedEmpId}
                    onChange={e => setNewAssignedEmpId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs shadow-2xs cursor-pointer"
                  >
                    {getAssignableEmployees().map(emp => {
                      const empRole = roles.find(r => r.RoleId === emp.RoleId);
                      const isSelf = emp.EmployeeId === currentEmployee.EmployeeId;
                      const superior = getImmediateSuperior(currentEmployee.EmployeeId);
                      const isSuperior = superior && emp.EmployeeId === superior.EmployeeId;
                      const roleTag = isSelf ? '• Self' : isSuperior ? '• Immediate Superior (Upward 1 Level)' : `• Subordinate (${emp.EmployeeNo})`;
                      return (
                        <option key={emp.EmployeeId} value={emp.EmployeeId}>
                          {emp.FullName} ({empRole?.Name || 'Staff'}) {roleTag}
                        </option>
                      );
                    })}
                  </select>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Role: <strong>{currentRole?.Name}</strong> — You can assign tasks to yourself, subordinates in your reporting hierarchy, or your immediate superior (1 level upward).
                  </p>
                </div>
              </div>

              {/* SCHEDULE DATE & TIME */}
              <div className="border border-amber-200/80 bg-amber-50/20 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[#8A4D1F]">
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                      SCHEDULE DATE & TIME
                    </span>
                  </div>
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[10px] px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                    APPEARS IN SCHEDULER
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Scheduled Date
                    </label>
                    <div className="space-y-1.5">
                      <select
                        value={scheduledDateMode}
                        onChange={e => setScheduledDateMode(e.target.value as any)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs cursor-pointer"
                      >
                        <option value="Specific Date">Specific Date</option>
                        <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                      </select>

                      {scheduledDateMode === 'Specific Date' && (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="date"
                            value={scheduledDate}
                            onChange={e => setScheduledDate(e.target.value)}
                            className="flex-1 bg-white border border-slate-200 rounded-lg p-1.5 text-slate-800 font-medium text-xs focus:outline-none focus:border-[#8A4D1F]"
                          />
                          <button
                            type="button"
                            onClick={() => setScheduledDate(new Date().toISOString().split('T')[0])}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs cursor-pointer"
                          >
                            Today
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>Time Slot</span>
                    </label>
                    <select
                      value={timeSlot}
                      onChange={e => setTimeSlot(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs cursor-pointer"
                    >
                      <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                      <option value="Morning (08:00 - 12:00)">Morning (08:00 - 12:00)</option>
                      <option value="Afternoon (12:00 - 17:00)">Afternoon (12:00 - 17:00)</option>
                      <option value="Evening (17:00 - 20:00)">Evening (17:00 - 20:00)</option>
                      <option value="08:00 - 09:00">08:00 - 09:00</option>
                      <option value="09:00 - 10:00">09:00 - 10:00</option>
                      <option value="10:00 - 11:00">10:00 - 11:00</option>
                      <option value="11:00 - 12:00">11:00 - 12:00</option>
                      <option value="12:00 - 13:00">12:00 - 13:00</option>
                      <option value="13:00 - 14:00">13:00 - 14:00</option>
                      <option value="14:00 - 15:00">14:00 - 15:00</option>
                      <option value="15:00 - 16:00">15:00 - 16:00</option>
                      <option value="16:00 - 17:00">16:00 - 17:00</option>
                      <option value="17:00 - 18:00">17:00 - 18:00</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* PRIORITY LEVEL */}
              <div>
                <div className="flex items-center gap-1.5 mb-2 text-[#8A4D1F]">
                  <Flag className="w-4 h-4 shrink-0" />
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    PRIORITY LEVEL
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { key: 'None', label: 'None', styleActive: 'bg-slate-900 text-white border-slate-900 font-bold', styleInactive: 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100' },
                    { key: 'Low', label: 'Low', styleActive: 'bg-sky-100 text-sky-900 border-sky-400 font-bold', styleInactive: 'bg-sky-50/50 text-sky-800 border-sky-200 hover:bg-sky-100/60' },
                    { key: 'Med', label: 'Med', styleActive: 'bg-amber-100 text-amber-900 border-amber-400 font-bold', styleInactive: 'bg-amber-50/50 text-amber-800 border-amber-200 hover:bg-amber-100/60' },
                    { key: 'High', label: 'High', styleActive: 'bg-orange-100 text-orange-900 border-orange-400 font-bold', styleInactive: 'bg-orange-50/50 text-orange-800 border-orange-200 hover:bg-orange-100/60' },
                    { key: 'Urgent', label: 'Urgent', styleActive: 'bg-pink-100 text-pink-900 border-pink-400 font-bold', styleInactive: 'bg-pink-50/50 text-pink-800 border-pink-200 hover:bg-pink-100/60' },
                  ].map(p => {
                    const isActive = newPriority === p.key;
                    return (
                      <button
                        type="button"
                        key={p.key}
                        onClick={() => setNewPriority(p.key as any)}
                        className={`px-4 py-1.5 rounded-xl border text-xs transition-all shadow-2xs cursor-pointer ${
                          isActive ? p.styleActive : p.styleInactive
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STREAMS */}
              <div className="border border-slate-200 bg-slate-50/30 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[#8A4D1F]">
                    <Tag className="w-4 h-4 shrink-0" />
                    <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                      STREAMS
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsRegisterStreamsModalOpen(true)}
                      className="bg-amber-100/90 hover:bg-amber-200 text-amber-900 border border-amber-300/80 font-extrabold text-[10px] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    >
                      New Streams
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsRegisterStreamsModalOpen(true)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-extrabold text-[10px] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    >
                      Manage
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1">
                  {registeredStreams.map(stream => {
                    const isSelected = selectedStreams.includes(stream.name);
                    return (
                      <button
                        type="button"
                        key={stream.id}
                        onClick={() => toggleStream(stream.name)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-2xl border text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'border-slate-800 bg-white font-bold text-slate-900 shadow-xs ring-2 ring-[#8A4D1F]/20'
                            : 'border-slate-200 bg-white hover:border-slate-300 font-medium text-slate-700'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: stream.color }}
                        ></span>
                        <span>{stream.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RECURRING TASK */}
              <div className="border border-slate-200 bg-white rounded-xl p-3 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2 text-[#8A4D1F]">
                  <Repeat className="w-4 h-4 shrink-0" />
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    RECURRING TASK
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={e => setIsRecurring(e.target.checked)}
                  className="w-4 h-4 accent-[#8A4D1F] rounded cursor-pointer"
                />
              </div>

              {/* Action Bar Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-extrabold uppercase text-xs rounded-2xl shadow-md transition-all active:scale-95 tracking-wider cursor-pointer"
                >
                  CREATE TASK
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Register / Manage Streams */}
      {isRegisterStreamsModalOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Dark Brown Modal Header */}
            <div className="bg-[#8A4D1F] px-5 py-3.5 flex items-center justify-between text-white shrink-0">
              <div className="flex items-center gap-2.5">
                <Tag className="w-4 h-4 text-white" />
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  REGISTER CUSTOM STREAMS
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRegisterStreamsModalOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              {/* ADD NEW STREAM Card Box */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                  ADD NEW STREAM
                </h4>

                <form onSubmit={handleRegisterStreamSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Stream Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Commercial Lending, Trade Operations"
                      value={newRegisterStreamTitle}
                      onChange={e => setNewRegisterStreamTitle(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#8A4D1F]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Department / Scope</label>
                      <select
                        value={newRegisterStreamDept}
                        onChange={e => setNewRegisterStreamDept(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F] cursor-pointer"
                      >
                        <option value="All Departments">All Departments</option>
                        <option value="IT & Systems">IT & Systems</option>
                        <option value="Credit & Risk">Credit & Risk</option>
                        <option value="Branch Operations">Branch Operations</option>
                        <option value="Digital Banking">Digital Banking</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Tag Color</label>
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <input
                            type="color"
                            value={newRegisterStreamColor}
                            onChange={e => setNewRegisterStreamColor(e.target.value)}
                            className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 p-0 overflow-hidden"
                          />
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {['#10B981', '#F97316', '#0284C7', '#2563EB', '#9333EA', '#D97706', '#DC2626'].map(color => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setNewRegisterStreamColor(color)}
                              className={`w-5 h-5 rounded-full transition-all cursor-pointer ${
                                newRegisterStreamColor === color ? 'ring-2 ring-slate-800 ring-offset-1 scale-110' : 'hover:scale-105'
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-black uppercase text-xs tracking-wider rounded-xl shadow-xs transition-all active:scale-98 cursor-pointer"
                  >
                    REGISTER STREAM
                  </button>
                </form>
              </div>

              {/* REGISTERED CUSTOM STREAMS List */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider">
                    REGISTERED CUSTOM STREAMS ({registeredStreams.length})
                  </h4>
                  <span className="text-[11px] text-slate-400 font-medium">Manage system stream tags</span>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                  {registeredStreams.map(st => (
                    <div
                      key={st.id}
                      className="flex items-center justify-between bg-white border border-slate-200/80 rounded-2xl p-3 text-xs shadow-2xs hover:border-slate-300 transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: st.color }}
                        ></span>
                        <span className="font-bold text-slate-800">{st.name}</span>
                        <span className="bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-md text-[10px]">
                          {st.department}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteStream(st.id)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-lg transition-colors cursor-pointer"
                        title="Delete Stream"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setIsRegisterStreamsModalOpen(false)}
                className="px-6 py-2 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT SCHEDULED TASK (Rich format matching Create Task) */}
      {editingTodo && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-[#8A4D1F] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-300" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  EDIT SCHEDULED TASK
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingTodo(null)}
                className="text-amber-100 hover:text-white p-1 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSaveEditSubmit} className="p-5 overflow-y-auto space-y-4 text-xs font-sans">
              {/* TASK TITLE */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                  TASK TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  placeholder="e.g., Conduct Vault Cash Audit & Reconciliation"
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium placeholder:text-slate-400 focus:outline-none focus:border-[#8A4D1F] focus:bg-white text-xs shadow-2xs"
                />
              </div>

              {/* TASK DETAILS & RICH FORMATTING */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider">
                    TASK DETAILS &amp; COMMENTS
                  </label>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    RICH FORMATTING
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                  {/* Toolbar */}
                  <div className="border-b border-slate-200 bg-slate-50/80 px-2.5 py-1.5 flex items-center gap-1 text-slate-700 flex-wrap text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d + '**bold**')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded font-bold cursor-pointer"
                      title="Bold"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d + '*italic*')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded italic cursor-pointer"
                      title="Italic"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d + '<u>underline</u>')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded underline cursor-pointer"
                      title="Underline"
                    >
                      U
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d + '~~strikethrough~~')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded line-through cursor-pointer"
                      title="Strikethrough"
                    >
                      S
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d + '\n> ')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded font-serif text-sm cursor-pointer"
                      title="Quote"
                    >
                      ”
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d + '\n- ')}
                      className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      title="Bullet List"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d + '\n1. ')}
                      className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      title="Numbered List"
                    >
                      <ListOrdered className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d + '  ')}
                      className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      title="Indent"
                    >
                      <Indent className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDesc(d => d.replace(/^  /gm, ''))}
                      className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      title="Outdent"
                    >
                      <Outdent className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setEditDesc('')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
                      title="Clear Formatting"
                    >
                      <RemoveFormatting className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={editDesc}
                    onChange={e => setEditDesc(e.target.value)}
                    placeholder="Enter task details or execution comments..."
                    className="w-full p-3 text-slate-800 placeholder:text-slate-400 focus:outline-none text-xs min-h-[90px]"
                  />
                </div>
              </div>

              {/* ASSIGN TO (TASK OWNER / HIERARCHY DELEGATION) */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                  ASSIGN TO (RECIPIENT / HIERARCHY ASSIGNMENT)
                </label>
                <div>
                  <select
                    value={editAssignedEmpId}
                    onChange={e => setEditAssignedEmpId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs shadow-2xs cursor-pointer"
                  >
                    {getAssignableEmployees().map(emp => {
                      const empRole = roles.find(r => r.RoleId === emp.RoleId);
                      const isSelf = emp.EmployeeId === currentEmployee.EmployeeId;
                      const superior = getImmediateSuperior(currentEmployee.EmployeeId);
                      const isSuperior = superior && emp.EmployeeId === superior.EmployeeId;
                      const roleTag = isSelf ? '• Self' : isSuperior ? '• Immediate Superior (Upward 1 Level)' : `• Subordinate (${emp.EmployeeNo})`;
                      return (
                        <option key={emp.EmployeeId} value={emp.EmployeeId}>
                          {emp.FullName} ({empRole?.Name || 'Staff'}) {roleTag}
                        </option>
                      );
                    })}
                  </select>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Role: <strong>{currentRole?.Name}</strong> — You can assign tasks to yourself, subordinates in your reporting hierarchy, or your immediate superior (1 level upward).
                  </p>
                </div>
              </div>

              {/* SCHEDULE DATE & TIME */}
              <div className="border border-amber-200/80 bg-amber-50/20 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[#8A4D1F]">
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                      SCHEDULE DATE & TIME
                    </span>
                  </div>
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[10px] px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                    APPEARS IN SCHEDULER
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Scheduled Date
                    </label>
                    <div className="space-y-1.5">
                      <select
                        value={editScheduledDateMode}
                        onChange={e => setEditScheduledDateMode(e.target.value as any)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs cursor-pointer"
                      >
                        <option value="Specific Date">Specific Date</option>
                        <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                      </select>

                      {editScheduledDateMode === 'Specific Date' && (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="date"
                            value={editScheduledDate}
                            onChange={e => setEditScheduledDate(e.target.value)}
                            className="flex-1 bg-white border border-slate-200 rounded-lg p-1.5 text-slate-800 font-medium text-xs focus:outline-none focus:border-[#8A4D1F]"
                          />
                          <button
                            type="button"
                            onClick={() => setEditScheduledDate(new Date().toISOString().split('T')[0])}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs cursor-pointer"
                          >
                            Today
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>Time Slot</span>
                    </label>
                    <select
                      value={editTimeSlot}
                      onChange={e => setEditTimeSlot(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs cursor-pointer"
                    >
                      <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                      <option value="Morning (08:00 - 12:00)">Morning (08:00 - 12:00)</option>
                      <option value="Afternoon (12:00 - 17:00)">Afternoon (12:00 - 17:00)</option>
                      <option value="Evening (17:00 - 20:00)">Evening (17:00 - 20:00)</option>
                      <option value="08:00 - 09:00">08:00 - 09:00</option>
                      <option value="09:00 - 10:00">09:00 - 10:00</option>
                      <option value="10:00 - 11:00">10:00 - 11:00</option>
                      <option value="11:00 - 12:00">11:00 - 12:00</option>
                      <option value="12:00 - 13:00">12:00 - 13:00</option>
                      <option value="13:00 - 14:00">13:00 - 14:00</option>
                      <option value="14:00 - 15:00">14:00 - 15:00</option>
                      <option value="15:00 - 16:00">15:00 - 16:00</option>
                      <option value="16:00 - 17:00">16:00 - 17:00</option>
                      <option value="17:00 - 18:00">17:00 - 18:00</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* PRIORITY LEVEL */}
              <div>
                <div className="flex items-center gap-1.5 mb-2 text-[#8A4D1F]">
                  <Flag className="w-4 h-4 shrink-0" />
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    PRIORITY LEVEL
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { key: 'None', label: 'None', styleActive: 'bg-slate-900 text-white border-slate-900 font-bold', styleInactive: 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100' },
                    { key: 'Low', label: 'Low', styleActive: 'bg-sky-100 text-sky-900 border-sky-400 font-bold', styleInactive: 'bg-sky-50/50 text-sky-800 border-sky-200 hover:bg-sky-100/60' },
                    { key: 'Med', label: 'Med', styleActive: 'bg-amber-100 text-amber-900 border-amber-400 font-bold', styleInactive: 'bg-amber-50/50 text-amber-800 border-amber-200 hover:bg-amber-100/60' },
                    { key: 'High', label: 'High', styleActive: 'bg-orange-100 text-orange-900 border-orange-400 font-bold', styleInactive: 'bg-orange-50/50 text-orange-800 border-orange-200 hover:bg-orange-100/60' },
                    { key: 'Urgent', label: 'Urgent', styleActive: 'bg-pink-100 text-pink-900 border-pink-400 font-bold', styleInactive: 'bg-pink-50/50 text-pink-800 border-pink-200 hover:bg-pink-100/60' },
                  ].map(p => {
                    const isActive = editPriority === p.key;
                    return (
                      <button
                        type="button"
                        key={p.key}
                        onClick={() => setEditPriority(p.key as any)}
                        className={`px-4 py-1.5 rounded-xl border text-xs transition-all shadow-2xs cursor-pointer ${
                          isActive ? p.styleActive : p.styleInactive
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STREAMS */}
              <div className="border border-slate-200 bg-slate-50/30 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[#8A4D1F]">
                    <Tag className="w-4 h-4 shrink-0" />
                    <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                      STREAMS
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsRegisterStreamsModalOpen(true)}
                      className="bg-amber-100/90 hover:bg-amber-200 text-amber-900 border border-amber-300/80 font-extrabold text-[10px] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    >
                      New Streams
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsRegisterStreamsModalOpen(true)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-extrabold text-[10px] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    >
                      Manage
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1">
                  {registeredStreams.map(stream => {
                    const isSelected = editSelectedStreams.includes(stream.name);
                    return (
                      <button
                        type="button"
                        key={stream.id}
                        onClick={() => toggleEditStream(stream.name)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-2xl border text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'border-slate-800 bg-white font-bold text-slate-900 shadow-xs ring-2 ring-[#8A4D1F]/20'
                            : 'border-slate-200 bg-white hover:border-slate-300 font-medium text-slate-700'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: stream.color }}
                        ></span>
                        <span>{stream.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RECURRING TASK */}
              <div className="border border-slate-200 bg-white rounded-xl p-3 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2 text-[#8A4D1F]">
                  <Repeat className="w-4 h-4 shrink-0" />
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    RECURRING TASK
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={editIsRecurring}
                  onChange={e => setEditIsRecurring(e.target.checked)}
                  className="w-4 h-4 accent-[#8A4D1F] rounded cursor-pointer"
                />
              </div>

              {/* Action Bar Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTodo(null)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-extrabold uppercase text-xs rounded-2xl shadow-md transition-all active:scale-95 tracking-wider cursor-pointer"
                >
                  SAVE CHANGES
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
