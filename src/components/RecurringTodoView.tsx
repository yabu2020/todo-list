import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RecurringTodo, PriorityLevel, FrequencyType } from '../types';
import {
  RefreshCw,
  Plus,
  Search,
  Play,
  Edit2,
  Trash2,
  Building2,
  User,
  X,
  Calendar,
  Clock,
  Flag,
  Tag,
  Repeat,
  List,
  ListOrdered,
  Indent,
  Outdent,
  RemoveFormatting,
  CheckSquare,
  FileText,
  AlertCircle,
} from 'lucide-react';

export interface RegisteredStream {
  id: string;
  name: string;
  department: string;
  color: string;
}

export const RecurringTodoView: React.FC = () => {
  const {
    recurringTodos,
    employees,
    roles,
    companies,
    currentEmployee,
    createRecurringTodo,
    updateRecurringTodo,
    deleteRecurringTodo,
    executeCronGenerator,
    hasPermission,
    canAssignTasks,
    getAssignableEmployees,
    getImmediateSuperior,
    isRecurringOwner,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [frequencyFilter, setFrequencyFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<RecurringTodo | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('High');
  const [frequency, setFrequency] = useState<FrequencyType>('Daily');
  const [assignedEmployeeId, setAssignedEmployeeId] = useState(employees[0]?.EmployeeId || '');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('Unscheduled (Flexible)');
  const [isActive, setIsActive] = useState(true);
  const [selectedStreams, setSelectedStreams] = useState<string[]>(['Core Banking']);

  // Stream Manager Modal State
  const [registeredStreams, setRegisteredStreams] = useState<RegisteredStream[]>([
    { id: 'st-1', name: 'Core Banking', department: 'Operations', color: '#3B82F6' },
    { id: 'st-2', name: 'Trade Finance', department: 'International Banking', color: '#10B981' },
    { id: 'st-3', name: 'Audit & Compliance', department: 'Internal Audit', color: '#EF4444' },
    { id: 'st-4', name: 'Credit Operations', department: 'Credit', color: '#8B5CF6' },
    { id: 'st-5', name: 'Treasury', department: 'Treasury', color: '#F59E0B' },
    { id: 'st-6', name: 'HR & Admin', department: 'Human Resources', color: '#EC4899' },
    { id: 'st-7', name: 'IT Support', department: 'Information Technology', color: '#6366F1' },
  ]);
  const [isRegisterStreamsModalOpen, setIsRegisterStreamsModalOpen] = useState(false);
  const [newRegisterStreamTitle, setNewRegisterStreamTitle] = useState('');
  const [newRegisterStreamDept, setNewRegisterStreamDept] = useState('All Departments');
  const [newRegisterStreamColor, setNewRegisterStreamColor] = useState('#F59E0B');

  const [cronFeedback, setCronFeedback] = useState<string | null>(null);

  const currentRole = roles.find(r => r.RoleId === currentEmployee.RoleId);

  const toggleStream = (streamName: string) => {
    setSelectedStreams(prev =>
      prev.includes(streamName) ? prev.filter(s => s !== streamName) : [...prev, streamName]
    );
  };

  const handleRegisterStreamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRegisterStreamTitle.trim()) return;
    const newStream: RegisteredStream = {
      id: `stream-${Date.now()}`,
      name: newRegisterStreamTitle.trim(),
      department: newRegisterStreamDept,
      color: newRegisterStreamColor,
    };
    setRegisteredStreams(prev => [...prev, newStream]);
    if (!selectedStreams.includes(newStream.name)) {
      setSelectedStreams(prev => [...prev, newStream.name]);
    }
    setNewRegisterStreamTitle('');
  };

  const handleDeleteStream = (id: string) => {
    setRegisteredStreams(prev => prev.filter(s => s.id !== id));
  };

  const filtered = recurringTodos.filter(rec => {
    // Only show templates where IsRecurring is true (or undefined for legacy recurring templates)
    if (rec.IsRecurring === false) return false;

    // Recurring templates filter: visible to creator, assignee, subordinates, or immediate superior
    const assignableEmpIds = getAssignableEmployees().map(e => e.EmployeeId);
    const isSelfOrSubOrSuperior = assignableEmpIds.includes(rec.AssignedEmployeeId) || rec.CreatedByEmployeeId === currentEmployee.EmployeeId;
    if (!isSelfOrSubOrSuperior) return false;

    if (frequencyFilter !== 'ALL' && rec.Frequency !== frequencyFilter) return false;
    
    if (priorityFilter !== 'ALL') {
      if (priorityFilter === 'Urgent') {
        if (rec.Priority !== 'Urgent' && rec.Priority !== 'Critical') return false;
      } else if (rec.Priority !== priorityFilter) {
        return false;
      }
    }

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      const titleMatch = rec.Title.toLowerCase().includes(term);
      const descMatch = rec.Description.toLowerCase().includes(term);

      return titleMatch || descMatch;
    }

    return true;
  });

  const getEmp = (id: string) => employees.find(e => e.EmployeeId === id);
  const getComp = (id: string) => companies.find(c => c.CompanyId === id);

  const handleOpenCreate = () => {
    setEditingTemplate(null);
    setTitle('');
    setDescription('');
    setPriority('High');
    setFrequency('Daily');
    setAssignedEmployeeId(currentEmployee.EmployeeId);
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate('');
    setTimeSlot('Unscheduled (Flexible)');
    setIsActive(true);
    setSelectedStreams(['Core Banking']);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rec: RecurringTodo) => {
    if (!isRecurringOwner(rec)) return;
    setEditingTemplate(rec);
    setTitle(rec.Title);
    setDescription(rec.Description || '');
    setPriority(rec.Priority === 'Critical' ? 'Urgent' : rec.Priority);
    setFrequency(rec.Frequency);
    setAssignedEmployeeId(rec.AssignedEmployeeId);
    setStartDate(rec.StartDate);
    setEndDate(rec.EndDate || '');
    setTimeSlot(rec.TimeSlot || 'Unscheduled (Flexible)');
    setIsActive(rec.IsActive);
    setSelectedStreams(rec.Streams && rec.Streams.length > 0 ? rec.Streams : ['Core Banking']);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const targetEmpId = canAssignTasks ? assignedEmployeeId : currentEmployee.EmployeeId;
    const targetEmp = employees.find(e => e.EmployeeId === targetEmpId) || currentEmployee;

    if (editingTemplate) {
      updateRecurringTodo({
        ...editingTemplate,
        Title: title,
        Description: description,
        Priority: priority,
        Frequency: frequency,
        AssignedEmployeeId: targetEmp.EmployeeId,
        CompanyId: targetEmp.CompanyId,
        StartDate: startDate,
        EndDate: endDate.trim() === '' ? null : endDate,
        IsActive: isActive,
        Streams: selectedStreams,
        TimeSlot: timeSlot,
      });
    } else {
      createRecurringTodo({
        CompanyId: targetEmp.CompanyId,
        AssignedEmployeeId: targetEmp.EmployeeId,
        CreatedByEmployeeId: currentEmployee.EmployeeId,
        Title: title,
        Description: description,
        Priority: priority,
        Frequency: frequency,
        StartDate: startDate,
        EndDate: endDate.trim() === '' ? null : endDate,
        IsActive: isActive,
        Streams: selectedStreams,
        TimeSlot: timeSlot,
      });
    }

    setIsModalOpen(false);
  };

  const handleRunGenerator = () => {
    const res = executeCronGenerator();
    setCronFeedback(`Cron Generator executed for ${res.date}: Created ${res.generatedCount} daily task(s).`);
    setTimeout(() => setCronFeedback(null), 5000);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#8A4D1F]">
            My Personal Task Routines & Recurring Templates
          </h2>
          <p className="text-xs text-slate-500">
            Set recurring daily, weekly, or monthly task templates for your routine banking checklist.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunGenerator}
            className="flex items-center gap-1.5 bg-[#FDB913] hover:bg-[#e2a40f] text-[#1C1917] font-bold text-xs px-3.5 py-2 rounded-lg transition-colors shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Generate Today's Tasks</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4 text-[#FDB913]" />
            <span>Create Recurring Template</span>
          </button>
        </div>
      </div>

      {cronFeedback && (
        <div className="bg-amber-50 text-[#8A4D1F] border border-amber-200 p-3 rounded-lg text-xs font-semibold">
          {cronFeedback}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search routine title, description..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#8A4D1F]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={frequencyFilter}
            onChange={e => setFrequencyFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 font-medium rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8A4D1F]"
          >
            <option value="ALL">All Frequencies</option>
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly</option>
          </select>

          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 font-medium rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8A4D1F]"
          >
            <option value="ALL">All Priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Templates Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Routine Title</th>
                <th className="px-4 py-3">Frequency</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Active Period</th>
                <th className="px-4 py-3">Task Owner</th>
                <th className="px-4 py-3">Branch Unit</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(rec => {
                const emp = getEmp(rec.AssignedEmployeeId);
                const comp = getComp(rec.CompanyId);
                const displayPriority = rec.Priority === 'Critical' ? 'Urgent' : rec.Priority;

                return (
                  <tr key={rec.RecurringTodoId} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800">{rec.Title}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">{rec.Description}</div>
                      {rec.Streams && rec.Streams.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {rec.Streams.map(s => (
                            <span key={s} className="bg-slate-100 text-slate-600 text-[9px] font-semibold px-1.5 py-0.5 rounded border border-slate-200">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#8A4D1F]">{rec.Frequency}</td>
                    <td className="px-4 py-3 font-bold">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          displayPriority === 'Urgent'
                            ? 'bg-pink-100 text-pink-800 border border-pink-300'
                            : displayPriority === 'High'
                            ? 'bg-orange-100 text-orange-800 border border-orange-300'
                            : displayPriority === 'Medium'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-sky-100 text-sky-800 border border-sky-300'
                        }`}
                      >
                        {displayPriority}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-700">
                      <div><strong className="text-slate-500">From:</strong> {rec.StartDate}</div>
                      <div><strong className="text-slate-500">To:</strong> {rec.EndDate || 'Ongoing'}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {rec.AssignedEmployeeId === currentEmployee.EmployeeId ? 'Me (Self-Set)' : emp?.FullName}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      {comp?.CoCode} - {comp?.Name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          rec.IsActive
                            ? 'bg-[#8A4D1F] text-[#FDB913]'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {rec.IsActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isRecurringOwner(rec) ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEdit(rec)}
                            className="p-1 hover:bg-amber-50 text-[#8A4D1F] rounded transition-colors"
                            title="Edit Routine"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteRecurringTodo(rec.RecurringTodoId)}
                            className="p-1 hover:bg-slate-100 text-slate-500 hover:text-red-600 rounded transition-colors"
                            title="Delete Routine"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px] italic">Read Only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400 text-xs">
                    No recurring templates match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: CREATE / EDIT RECURRING TEMPLATE (Identical Layout & Styling to Daily To-Do Module) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Dark Brown Modal Header matching Daily To-Do */}
            <div className="bg-[#8A4D1F] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                {editingTemplate ? (
                  <Edit2 className="w-4 h-4 text-amber-300" />
                ) : (
                  <CheckSquare className="w-4 h-4 text-amber-300" />
                )}
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  {editingTemplate ? 'EDIT RECURRING TASK TEMPLATE' : 'CREATE RECURRING TASK TEMPLATE'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-amber-100 hover:text-white p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4 text-xs font-sans">
              {/* TEMPLATE TITLE */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                  TEMPLATE TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g., Daily Branch Treasury Reconciliation"
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium focus:outline-none focus:border-[#8A4D1F] focus:bg-white text-xs shadow-2xs"
                />
              </div>

              {/* TASK DETAILS & RICH FORMATTING */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider">
                    TEMPLATE DETAILS & INSTRUCTIONS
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
                      onClick={() => setDescription(d => d + '**bold**')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded font-bold"
                      title="Bold"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescription(d => d + '*italic*')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded italic"
                      title="Italic"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescription(d => d + '<u>underline</u>')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded underline"
                      title="Underline"
                    >
                      U
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescription(d => d + '~~strikethrough~~')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded line-through"
                      title="Strikethrough"
                    >
                      S
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescription(d => d + '\n> ')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded font-serif text-sm"
                      title="Quote"
                    >
                      ”
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setDescription(d => d + '\n- ')}
                      className="p-1 hover:bg-slate-200 rounded"
                      title="Bullet List"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescription(d => d + '\n1. ')}
                      className="p-1 hover:bg-slate-200 rounded"
                      title="Numbered List"
                    >
                      <ListOrdered className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setDescription(d => d + '  ')}
                      className="p-1 hover:bg-slate-200 rounded"
                      title="Indent"
                    >
                      <Indent className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescription(d => d.replace(/^  /gm, ''))}
                      className="p-1 hover:bg-slate-200 rounded"
                      title="Outdent"
                    >
                      <Outdent className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setDescription('')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600"
                      title="Clear Formatting"
                    >
                      <RemoveFormatting className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Enter routine template instructions, requirements, or steps..."
                    className="w-full p-3 text-slate-800 placeholder:text-slate-400 focus:outline-none text-xs min-h-[90px]"
                  />
                </div>
              </div>

              {/* ASSIGN TO (TASK OWNER) */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                  ASSIGN TO (RECIPIENT / HIERARCHY ASSIGNMENT)
                </label>
                <select
                  value={assignedEmployeeId}
                  onChange={e => setAssignedEmployeeId(e.target.value)}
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
                  Hierarchy Rule: You can assign templates to yourself, subordinates in your reporting hierarchy, or your immediate superior (1 level upward).
                </p>
              </div>

              {/* RECURRENCE FREQUENCY & ACTIVE DATES */}
              <div className="border border-amber-200/80 bg-amber-50/20 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[#8A4D1F]">
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                      RECURRENCE FREQUENCY & ACTIVE SCHEDULE
                    </span>
                  </div>
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[10px] px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                    CRON GENERATED
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Frequency
                    </label>
                    <select
                      value={frequency}
                      onChange={e => setFrequency(e.target.value as FrequencyType)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs"
                    >
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={e => setStartDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-slate-800 font-medium text-xs focus:outline-none focus:border-[#8A4D1F]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      End Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={e => setEndDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-slate-800 font-medium text-xs focus:outline-none focus:border-[#8A4D1F]"
                    />
                    <span className="text-[9px] text-slate-400 mt-0.5 block">Blank = ongoing task</span>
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
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs"
                  >
                    <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                    <option value="Morning (08:00 - 12:00)">Morning (08:00 - 12:00)</option>
                    <option value="Afternoon (12:00 - 17:00)">Afternoon (12:00 - 17:00)</option>
                    <option value="Evening (17:00 - 20:00)">Evening (17:00 - 20:00)</option>
                  </select>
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
                    { key: 'Medium', label: 'Medium', styleActive: 'bg-amber-100 text-amber-900 border-amber-400 font-bold', styleInactive: 'bg-amber-50/50 text-amber-800 border-amber-200 hover:bg-amber-100/60' },
                    { key: 'High', label: 'High', styleActive: 'bg-orange-100 text-orange-900 border-orange-400 font-bold', styleInactive: 'bg-orange-50/50 text-orange-800 border-orange-200 hover:bg-orange-100/60' },
                    { key: 'Urgent', label: 'Urgent', styleActive: 'bg-pink-100 text-pink-900 border-pink-400 font-bold', styleInactive: 'bg-pink-50/50 text-pink-800 border-pink-200 hover:bg-pink-100/60' },
                  ].map(p => {
                    const isActive = priority === p.key;
                    return (
                      <button
                        type="button"
                        key={p.key}
                        onClick={() => setPriority(p.key as PriorityLevel)}
                        className={`px-4 py-1.5 rounded-xl border text-xs transition-all shadow-2xs ${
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
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-2xl border text-xs transition-all ${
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

              {/* TEMPLATE ACTIVE STATUS */}
              <div className="border border-slate-200 bg-white rounded-xl p-3 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2 text-[#8A4D1F]">
                  <Repeat className="w-4 h-4 shrink-0" />
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    TEMPLATE ACTIVE STATUS
                  </span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xs font-bold text-slate-700">
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={e => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#8A4D1F] rounded cursor-pointer"
                  />
                </label>
              </div>

              {/* Action Bar Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-bold text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-extrabold uppercase text-xs rounded-2xl shadow-md transition-all active:scale-95 tracking-wider"
                >
                  {editingTemplate ? 'SAVE CHANGES' : 'SAVE TEMPLATE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Register / Manage Streams */}
      {isRegisterStreamsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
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
                className="text-white/80 hover:text-white p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 text-xs">
              <form onSubmit={handleRegisterStreamSubmit} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                  Add New Stream Tag
                </h4>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Stream Name *</label>
                  <input
                    type="text"
                    required
                    value={newRegisterStreamTitle}
                    onChange={e => setNewRegisterStreamTitle(e.target.value)}
                    placeholder="e.g., Risk Audit"
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Department</label>
                    <input
                      type="text"
                      value={newRegisterStreamDept}
                      onChange={e => setNewRegisterStreamDept(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Badge Color</label>
                    <input
                      type="color"
                      value={newRegisterStreamColor}
                      onChange={e => setNewRegisterStreamColor(e.target.value)}
                      className="w-full h-8 bg-white border border-slate-200 rounded-lg p-1 cursor-pointer"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold rounded-lg shadow-2xs uppercase tracking-wider text-[11px]"
                >
                  Register Stream
                </button>
              </form>

              <div>
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2">
                  Existing Streams ({registeredStreams.length})
                </h4>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                  {registeredStreams.map(st => (
                    <div key={st.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: st.color }}></span>
                        <div>
                          <div className="font-bold text-slate-800 text-xs">{st.name}</div>
                          <div className="text-[10px] text-slate-500">{st.department}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteStream(st.id)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded"
                        title="Delete Stream"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setIsRegisterStreamsModalOpen(false)}
                className="px-4 py-1.5 bg-[#8A4D1F] text-white font-bold text-xs rounded-xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
