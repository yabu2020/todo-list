import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { DailyTodo, DailyTodoStatus, PriorityLevel, TaskType } from '../types';
import { exportToCSV } from '../utils/csvExport';
import {
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Kanban,
  Table as TableIcon,
  MessageSquare,
  Building2,
  User,
  Users,
  X,
  FileText,
  Edit2,
  Trash2,
  Calendar,
  AlertTriangle,
  AlertCircle,
  Mail,
  Timer,
  Tag,
  Flag,
  Repeat,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Quote,
  List,
  ListOrdered,
  Indent,
  Outdent,
  RemoveFormatting,
  SlidersHorizontal,
  Filter,
  ChevronDown,
  ChevronUp,
  Check,
  Briefcase,
  Lock,
  Download,
  Send,
} from 'lucide-react';
import { OutlookModal } from './OutlookModal';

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

export const DailyTodoView: React.FC = () => {
  const {
    dailyTodos,
    recurringTodos,
    employees,
    companies,
    divisions,
    departments,
    subDivisions,
    roles,
    currentEmployee,
    selectedDate,
    updateDailyTodoStatus,
    updateDailyTodo,
    deleteDailyTodo,
    createAdHocDailyTodo,
    hasPermission,
    canAssignTasks,
    getAssignableEmployees,
    getImmediateSuperior,
    getAuthorizedEmployees,
    isTaskOwner,
    todoComments,
    addTodoComment,
    canViewComment,
    selectedTodoIdForModal,
    setSelectedTodoIdForModal,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [taskCategoryTab, setTaskCategoryTab] = useState<'MY_TASKS' | 'ASSIGNED_BY_ME' | 'TEAM_TASKS'>('MY_TASKS');
  const [selectedSubordinateId, setSelectedSubordinateId] = useState<string>('ALL');
  const [taskTypeFilter, setTaskTypeFilter] = useState<'ALL' | 'Work' | 'Personal' | 'Other'>('ALL');
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [includeOverdue, setIncludeOverdue] = useState<boolean>(true);
  const [outlookModalTodo, setOutlookModalTodo] = useState<DailyTodo | null>(null);
  const [taskCommentInput, setTaskCommentInput] = useState('');

  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTodoDetail, setSelectedTodoDetail] = useState<DailyTodo | null>(null);
  const [editingTodo, setEditingTodo] = useState<DailyTodo | null>(null);
  const [statusUpdateTarget, setStatusUpdateTarget] = useState<{
    todo: DailyTodo;
    newStatus: DailyTodoStatus;
  } | null>(null);
  const [deleteConfirmTodo, setDeleteConfirmTodo] = useState<DailyTodo | null>(null);

  // Form state for Ad-hoc task creation
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTaskType, setNewTaskType] = useState<TaskType>('Work');
  const [newPriority, setNewPriority] = useState<string>('Med');
  const [newComment, setNewComment] = useState('');
  const [newAssignedEmpId, setNewAssignedEmpId] = useState<string>(currentEmployee.EmployeeId);

  // Registered streams state & modal handlers
  const [registeredStreams, setRegisteredStreams] = useState<RegisteredStream[]>(initialRegisteredStreams);
  const [isRegisterStreamsModalOpen, setIsRegisterStreamsModalOpen] = useState<boolean>(false);
  const [newRegisterStreamTitle, setNewRegisterStreamTitle] = useState<string>('');
  const [newRegisterStreamDept, setNewRegisterStreamDept] = useState<string>('All Departments');
  const [newRegisterStreamColor, setNewRegisterStreamColor] = useState<string>('#F59E0B');

  const [selectedStreamFilter, setSelectedStreamFilter] = useState<string>('ALL');
  const [isStreamFilterExpanded, setIsStreamFilterExpanded] = useState<boolean>(false);

  // Extended fields for CREATE NEW TASK modal
  const [scheduledDateMode, setScheduledDateMode] = useState<'Specific Date' | 'Unscheduled (Flexible)'>('Specific Date');
  const [scheduledDate, setScheduledDate] = useState<string>(selectedDate);
  const [timeSlot, setTimeSlot] = useState<string>('Unscheduled (Flexible)');
  const [selectedStreams, setSelectedStreams] = useState<string[]>(['Core Banking']);
  const [isRecurring, setIsRecurring] = useState<boolean>(false);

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

  // Helper to extract clean task details
  const parseTaskDetails = (todo: DailyTodo) => {
    const template = recurringTodos.find(r => r.RecurringTodoId === todo.RecurringTodoId);
    const rawTitle = todo.Title || template?.Title || 'Task';
    const rawDesc = todo.Description || template?.Description || '';
    const rawPriority = todo.Priority || template?.Priority || 'Medium';

    let streams: string[] = todo.Streams || template?.Streams || [];
    if (streams.length === 0 && rawDesc) {
      const match = rawDesc.match(/\[Streams:\s*([^\]]+)\]/);
      if (match && match[1]) {
        streams = match[1].split(',').map(s => s.trim());
      }
    }

    let timeSlotStr = todo.TimeSlot || template?.TimeSlot || 'Unscheduled (Flexible)';
    if (timeSlotStr === 'Unscheduled (Flexible)' && rawDesc) {
      const match = rawDesc.match(/\[Time Slot:\s*([^\]]+)\]/);
      if (match && match[1]) {
        timeSlotStr = match[1].trim();
      }
    }

    let cleanDesc = rawDesc
      .replace(/\[Streams:\s*[^\]]+\]/g, '')
      .replace(/\[Time Slot:\s*[^\]]+\]/g, '')
      .trim();

    const scheduledDateModeVal: 'Specific Date' | 'Unscheduled (Flexible)' =
      todo.ScheduledDateMode || template?.ScheduledDateMode || 'Specific Date';

    const isRecurringVal =
      todo.IsRecurring !== undefined
        ? todo.IsRecurring
        : template?.IsRecurring !== undefined
        ? template.IsRecurring
        : !!todo.RecurringTodoId;

    let uiPriority: 'None' | 'Low' | 'Med' | 'High' | 'Urgent' = 'Med';
    if (rawPriority === 'Critical') uiPriority = 'Urgent';
    else if (rawPriority === 'High') uiPriority = 'High';
    else if (rawPriority === 'Medium') uiPriority = 'Med';
    else if (rawPriority === 'Low') uiPriority = 'Low';

    return {
      title: rawTitle,
      rawDesc,
      cleanDesc,
      priority: rawPriority,
      uiPriority,
      streams,
      timeSlot: timeSlotStr,
      scheduledDateMode: scheduledDateModeVal,
      isRecurring: isRecurringVal,
    };
  };

  // Form state for Edit Task (uses identical layout & fields as Create Task modal)
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editTaskType, setEditTaskType] = useState<TaskType>('Work');
  const [editPriority, setEditPriority] = useState<'None' | 'Low' | 'Med' | 'High' | 'Urgent'>('Med');
  const [editAssignedEmpId, setEditAssignedEmpId] = useState('');
  const [editScheduledDateMode, setEditScheduledDateMode] = useState<'Specific Date' | 'Unscheduled (Flexible)'>('Specific Date');
  const [editTodoDate, setEditTodoDate] = useState('');
  const [editTimeSlot, setEditTimeSlot] = useState('Unscheduled (Flexible)');
  const [editSelectedStreams, setEditSelectedStreams] = useState<string[]>(['Core Banking']);
  const [editIsRecurring, setEditIsRecurring] = useState(false);
  const [editStatus, setEditStatus] = useState<DailyTodoStatus>('Pending');
  const [editComment, setEditComment] = useState('');
  const [editError, setEditError] = useState('');

  const toggleEditStream = (streamName: string) => {
    setEditSelectedStreams(prev =>
      prev.includes(streamName) ? prev.filter(s => s !== streamName) : [...prev, streamName]
    );
  };

  const handleOpenEdit = (todo: DailyTodo) => {
    if (!isTaskOwner(todo)) return;
    const details = parseTaskDetails(todo);
    setEditingTodo(todo);
    setEditTitle(details.title);
    setEditDesc(details.cleanDesc);
    setEditTaskType(todo.TaskType || 'Work');
    setEditPriority(details.uiPriority);
    setEditAssignedEmpId(todo.EmployeeId);
    setEditScheduledDateMode(details.scheduledDateMode);
    setEditTodoDate(todo.TodoDate);
    setEditTimeSlot(details.timeSlot);
    setEditSelectedStreams(details.streams.length > 0 ? details.streams : ['Core Banking']);
    setEditIsRecurring(details.isRecurring);
    setEditStatus(todo.Status);
    setEditComment(todo.Comment || '');
    setEditError('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTodo) return;

    const isOverdue = editingTodo.Status !== 'Completed' && editingTodo.Status !== 'Skipped' && editingTodo.TodoDate < selectedDate;
    if ((isOverdue || editStatus === 'Overdue') && !editComment.trim()) {
      setEditError('Reason is mandatory for overdue tasks. Please write a reason for the delay.');
      return;
    }

    let sysPriority: PriorityLevel = 'Medium';
    if (editPriority === 'Urgent') sysPriority = 'Critical';
    else if (editPriority === 'High') sysPriority = 'High';
    else if (editPriority === 'Med') sysPriority = 'Medium';
    else if (editPriority === 'Low' || editPriority === 'None') sysPriority = 'Low';

    const fullDescParts = [];
    if (editDesc) fullDescParts.push(editDesc);
    if (editSelectedStreams.length > 0) fullDescParts.push(`[Streams: ${editSelectedStreams.join(', ')}]`);
    if (editTimeSlot !== 'Unscheduled (Flexible)') fullDescParts.push(`[Time Slot: ${editTimeSlot}]`);

    const targetEmp = editTaskType === 'Personal' 
      ? currentEmployee 
      : (employees.find(e => e.EmployeeId === editAssignedEmpId) || currentEmployee);

    setEditError('');
    updateDailyTodo(editingTodo.DailyTodoId, {
      Title: editTitle,
      Description: fullDescParts.join('\n'),
      TaskType: editTaskType,
      Priority: sysPriority,
      TodoDate: editScheduledDateMode === 'Specific Date' && editTodoDate ? editTodoDate : editingTodo.TodoDate,
      Status: editStatus,
      Comment: editComment,
      EmployeeId: targetEmp.EmployeeId,
      CompanyId: targetEmp.CompanyId,
      Streams: editSelectedStreams,
      ScheduledDateMode: editScheduledDateMode,
      TimeSlot: editTimeSlot,
      IsRecurring: editIsRecurring,
    });

    setEditingTodo(null);
    setSelectedTodoDetail(null);
  };

  const handleDelete = (dailyTodoId: string) => {
    const target = dailyTodos.find(d => d.DailyTodoId === dailyTodoId);
    if (!target || !isTaskOwner(target)) return;
    setDeleteConfirmTodo(target);
  };

  const confirmDelete = () => {
    if (deleteConfirmTodo) {
      deleteDailyTodo(deleteConfirmTodo.DailyTodoId);
      if (selectedTodoDetail?.DailyTodoId === deleteConfirmTodo.DailyTodoId) {
        setSelectedTodoDetail(null);
      }
      setDeleteConfirmTodo(null);
    }
  };

  // Status update comment state
  const [updateCommentText, setUpdateCommentText] = useState('');

  // Overdue reason standalone modal state
  const [overdueReasonTarget, setOverdueReasonTarget] = useState<DailyTodo | null>(null);
  const [overdueReasonInput, setOverdueReasonInput] = useState('');

  const currentRole = roles.find(r => r.RoleId === currentEmployee.RoleId);
  const isBranchManager = currentRole?.Name === 'Branch Manager';
  const isDistrictManager = currentRole?.Name === 'District Manager';
  const isRegularEmployee = !hasPermission('MANAGE_EMPLOYEE') && !hasPermission('MANAGE_ORG') && !hasPermission('EXECUTE_CRON') && currentRole?.Name === 'Employee';

  // District child company IDs
  const districtChildCompanyIds = companies
    .filter(c => c.ParentCompanyId === currentEmployee.CompanyId || c.CompanyId === currentEmployee.CompanyId)
    .map(c => c.CompanyId);

  const getEmployee = (empId: string) => employees.find(e => e.EmployeeId === empId);
  const getCompany = (compId: string) => companies.find(c => c.CompanyId === compId);
  const getRecTemplate = (recId: string | null) => recId ? recurringTodos.find(r => r.RecurringTodoId === recId) : null;

  const isTaskOverdue = (todo: DailyTodo, refDate: string) => {
    if (todo.Status === 'Completed' || todo.Status === 'Skipped') return false;
    return todo.TodoDate < refDate;
  };

  const authorizedEmployees = getAuthorizedEmployees();
  const authorizedEmpIds = new Set(authorizedEmployees.map(e => e.EmployeeId));

  // Subordinates in manager's reporting hierarchy (direct & indirect)
  const subordinateEmployees = authorizedEmployees.filter(emp => emp.EmployeeId !== currentEmployee.EmployeeId);

  // Automatically open task details modal when selectedTodoIdForModal is set from notifications
  useEffect(() => {
    if (selectedTodoIdForModal) {
      const target = dailyTodos.find(d => d.DailyTodoId === selectedTodoIdForModal);
      if (target) {
        setSelectedTodoDetail(target);
      }
    }
  }, [selectedTodoIdForModal, dailyTodos]);

  // Authorization check for adding task comments:
  // - Managers and higher roles can comment on tasks they assigned or tasks of subordinates in their reporting hierarchy
  // - Employees who create a task for themselves cannot comment until a manager comments first
  // - Once a manager comments on an employee's task, the employee can view and reply
  const canUserCommentOnTask = (todo: DailyTodo): boolean => {
    if (!todo) return false;

    if (todo.TaskType === 'Personal') {
      return false;
    }

    const taskCommentsForTodo = todoComments.filter(c => c.DailyTodoId === todo.DailyTodoId);
    const isSelfCreated = (todo.CreatedByEmployeeId || todo.EmployeeId) === currentEmployee.EmployeeId && todo.EmployeeId === currentEmployee.EmployeeId;

    const isManagerInHierarchy =
      (canAssignTasks || !isRegularEmployee) &&
      currentEmployee.EmployeeId !== todo.EmployeeId &&
      (authorizedEmpIds.has(todo.EmployeeId) || (todo.CreatedByEmployeeId ? authorizedEmpIds.has(todo.CreatedByEmployeeId) : false));

    const isTaskAssigner = todo.CreatedByEmployeeId === currentEmployee.EmployeeId && todo.EmployeeId !== currentEmployee.EmployeeId;
    const isTaskAssignee = todo.EmployeeId === currentEmployee.EmployeeId;

    if (isManagerInHierarchy || isTaskAssigner) {
      return true;
    }

    if (isTaskAssignee) {
      const hasManagerComment = taskCommentsForTodo.some(c => c.AuthorEmployeeId !== currentEmployee.EmployeeId);
      if (hasManagerComment) {
        return true; // Task owner/employee can view and reply once a manager has commented
      }
      if (!isSelfCreated) {
        return true; // Manager-assigned task
      }
      return false; // Self-created task with no manager comment yet
    }

    return false;
  };

  // Filter overdue tasks
  const overdueTodos = dailyTodos.filter(todo => {
    // 1. Task Privacy Enforcement: Personal tasks are private to owner/creator
    if (todo.TaskType === 'Personal') {
      if (todo.EmployeeId !== currentEmployee.EmployeeId && todo.CreatedByEmployeeId !== currentEmployee.EmployeeId) {
        return false;
      }
    } else {
      if (
        todo.EmployeeId !== currentEmployee.EmployeeId &&
        todo.CreatedByEmployeeId !== currentEmployee.EmployeeId &&
        !authorizedEmpIds.has(todo.EmployeeId)
      ) {
        return false;
      }
    }

    if (!isTaskOverdue(todo, selectedDate)) return false;

    const activeCat = !isRegularEmployee ? taskCategoryTab : (taskCategoryTab === 'TEAM_TASKS' ? 'MY_TASKS' : taskCategoryTab);
    if (activeCat === 'MY_TASKS') {
      if (todo.EmployeeId !== currentEmployee.EmployeeId) return false;
    } else if (activeCat === 'ASSIGNED_BY_ME') {
      if (todo.CreatedByEmployeeId !== currentEmployee.EmployeeId || todo.EmployeeId === currentEmployee.EmployeeId) return false;
    } else if (activeCat === 'TEAM_TASKS') {
      if (todo.EmployeeId === currentEmployee.EmployeeId) return false;
      if (!authorizedEmpIds.has(todo.EmployeeId)) return false;
      if (selectedSubordinateId !== 'ALL') {
        if (todo.EmployeeId !== selectedSubordinateId) return false;
      }
    }

    return true;
  });

  // Filter logic
  const filteredTodos = dailyTodos.filter(todo => {
    // 1. Task Privacy Enforcement: Personal tasks are strictly private to creator/owner
    if (todo.TaskType === 'Personal') {
      if (todo.EmployeeId !== currentEmployee.EmployeeId && todo.CreatedByEmployeeId !== currentEmployee.EmployeeId) {
        return false;
      }
    } else {
      // Work & Other tasks: Must belong to current user, created by current user, or assigned/owned by authorized subordinate
      if (
        todo.EmployeeId !== currentEmployee.EmployeeId &&
        todo.CreatedByEmployeeId !== currentEmployee.EmployeeId &&
        !authorizedEmpIds.has(todo.EmployeeId)
      ) {
        return false;
      }
    }

    // 2. Task Category Tabs
    const activeCategoryTab = !isRegularEmployee ? taskCategoryTab : (taskCategoryTab === 'TEAM_TASKS' ? 'MY_TASKS' : taskCategoryTab);
    if (activeCategoryTab === 'MY_TASKS') {
      if (todo.EmployeeId !== currentEmployee.EmployeeId) return false;
    } else if (activeCategoryTab === 'ASSIGNED_BY_ME') {
      if (todo.CreatedByEmployeeId !== currentEmployee.EmployeeId || todo.EmployeeId === currentEmployee.EmployeeId) {
        return false;
      }
    } else if (activeCategoryTab === 'TEAM_TASKS') {
      // Must belong to a subordinate in manager's reporting hierarchy (exclude manager's own tasks)
      if (todo.EmployeeId === currentEmployee.EmployeeId) return false;
      if (!authorizedEmpIds.has(todo.EmployeeId)) return false;

      // Filter by selected subordinate employee (e.g. Hana, Abebe, Meron, Dawit) or All
      if (selectedSubordinateId !== 'ALL') {
        if (todo.EmployeeId !== selectedSubordinateId) return false;
      }
    }

    // 3. Task Type Filter (Work, Personal, Other)
    const tType = todo.TaskType || 'Work';
    if (taskTypeFilter !== 'ALL' && tType !== taskTypeFilter) return false;

    const overdue = isTaskOverdue(todo, selectedDate);

    if (statusFilter === 'OVERDUE') {
      if (!overdue) return false;
    } else if (includeOverdue) {
      if (todo.TodoDate !== selectedDate && !overdue) return false;
    } else {
      if (todo.TodoDate !== selectedDate) return false;
    }

    if (statusFilter !== 'ALL' && statusFilter !== 'OVERDUE' && todo.Status !== statusFilter) return false;

    const details = parseTaskDetails(todo);
    const prio = details.priority;

    if (priorityFilter !== 'ALL') {
      if (priorityFilter === 'Urgent') {
        if (prio !== 'Critical' && prio !== 'High') return false;
      } else if (priorityFilter === 'High') {
        if (prio !== 'High' && prio !== 'Critical') return false;
      } else if (priorityFilter === 'Medium' || priorityFilter === 'Med') {
        if (prio !== 'Medium') return false;
      } else if (priorityFilter === 'Low') {
        if (prio !== 'Low') return false;
      } else if (prio !== priorityFilter) {
        return false;
      }
    }

    if (selectedStreamFilter !== 'ALL') {
      const stTerm = selectedStreamFilter.toLowerCase();
      const titleText = details.title.toLowerCase();
      const descText = details.rawDesc.toLowerCase();
      const commentText = (todo.Comment || '').toLowerCase();
      if (!titleText.includes(stTerm) && !descText.includes(stTerm) && !commentText.includes(stTerm)) {
        return false;
      }
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const titleText = details.title.toLowerCase();
      const descText = details.rawDesc.toLowerCase();
      const emp = getEmployee(todo.EmployeeId);
      const empName = emp?.FullName.toLowerCase() || '';
      const commentText = (todo.Comment || '').toLowerCase();

      return (
        titleText.includes(term) ||
        descText.includes(term) ||
        empName.includes(term) ||
        commentText.includes(term)
      );
    }

    return true;
  });

  const handleCreateAdHoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Personal tasks are always assigned to self
    const targetEmpId = newTaskType === 'Personal' 
      ? currentEmployee.EmployeeId 
      : newAssignedEmpId;
      
    const targetEmp = employees.find(e => e.EmployeeId === targetEmpId) || currentEmployee;

    let sysPriority: PriorityLevel = 'Medium';
    if (newPriority === 'Urgent') sysPriority = 'Critical';
    else if (newPriority === 'High') sysPriority = 'High';
    else if (newPriority === 'Med') sysPriority = 'Medium';
    else if (newPriority === 'Low' || newPriority === 'None') sysPriority = 'Low';

    const targetDate = scheduledDateMode === 'Specific Date' && scheduledDate ? scheduledDate : selectedDate;

    const fullDescParts = [];
    if (newDesc) fullDescParts.push(newDesc);
    if (selectedStreams.length > 0) fullDescParts.push(`[Streams: ${selectedStreams.join(', ')}]`);
    if (timeSlot !== 'Unscheduled (Flexible)') fullDescParts.push(`[Time Slot: ${timeSlot}]`);

    createAdHocDailyTodo({
      EmployeeId: targetEmp.EmployeeId,
      CompanyId: targetEmp.CompanyId,
      TodoDate: targetDate,
      Title: newTitle,
      Description: fullDescParts.join('\n'),
      TaskType: newTaskType,
      Priority: sysPriority,
      Comment: newComment,
      Streams: selectedStreams,
      ScheduledDateMode: scheduledDateMode,
      TimeSlot: timeSlot,
      IsRecurring: isRecurring,
    });

    setIsCreateModalOpen(false);
    setNewTitle('');
    setNewDesc('');
    setNewTaskType('Work');
    setNewComment('');
    setNewPriority('Med');
    setNewAssignedEmpId(currentEmployee.EmployeeId);
  };

  const [statusUpdateError, setStatusUpdateError] = useState('');

  const handleConfirmStatusUpdate = () => {
    if (!statusUpdateTarget) return;

    const isOverdue = statusUpdateTarget.todo.Status !== 'Completed' && statusUpdateTarget.todo.Status !== 'Skipped' && statusUpdateTarget.todo.TodoDate < selectedDate;
    if (isOverdue && !updateCommentText.trim()) {
      setStatusUpdateError('Reason is mandatory for overdue tasks. Please write a reason for the delay.');
      return;
    }

    setStatusUpdateError('');
    updateDailyTodoStatus(
      statusUpdateTarget.todo.DailyTodoId,
      statusUpdateTarget.newStatus,
      updateCommentText
    );

    if (selectedTodoDetail?.DailyTodoId === statusUpdateTarget.todo.DailyTodoId) {
      setSelectedTodoDetail(prev => prev ? { ...prev, Status: statusUpdateTarget.newStatus, Comment: updateCommentText || prev.Comment } : null);
    }

    setStatusUpdateTarget(null);
    setUpdateCommentText('');
  };

  const handleStatusAction = (todo: DailyTodo, newStatus: DailyTodoStatus) => {
    const isOverdue = todo.Status !== 'Completed' && todo.Status !== 'Skipped' && todo.TodoDate < selectedDate;
    if (isOverdue) {
      setStatusUpdateTarget({ todo, newStatus });
    } else {
      updateDailyTodoStatus(todo.DailyTodoId, newStatus, '');
    }
  };

  const renderStatusBadge = (status: DailyTodoStatus, isOverdue?: boolean, todoDate?: string) => {
    if (isOverdue) {
      return (
        <span className="bg-red-100 text-red-800 border border-red-300 px-2 py-0.5 rounded text-[11px] font-bold inline-flex items-center gap-1 shadow-2xs">
          <AlertTriangle className="w-3 h-3 text-red-600 animate-pulse" /> Overdue ({todoDate})
        </span>
      );
    }
    switch (status) {
      case 'Completed':
        return (
          <span className="bg-[#8A4D1F] text-[#FDB913] px-2 py-0.5 rounded text-[11px] font-bold inline-flex items-center gap-1 border border-amber-900/30">
            <CheckCircle2 className="w-3 h-3 text-[#FDB913]" /> Completed
          </span>
        );
      case 'InProgress':
        return (
          <span className="bg-[#FDB913] text-[#1C1917] px-2 py-0.5 rounded text-[11px] font-bold shadow-2xs">
            In Progress
          </span>
        );
      case 'Review':
        return (
          <span className="bg-purple-100 text-purple-900 border border-purple-200 px-2 py-0.5 rounded text-[11px] font-bold shadow-2xs">
            Review
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded text-[11px] font-bold uppercase">
            To Do
          </span>
        );
    }
  };

  const handleExportTasks = () => {
    const exportData = filteredTodos.map(todo => {
      const details = parseTaskDetails(todo);
      const emp = getEmployee(todo.EmployeeId);
      const comp = getCompany(todo.CompanyId);
      return {
        'Task ID': todo.DailyTodoId,
        'Title': details.title,
        'Description': details.cleanDesc || details.rawDesc,
        'Task Type': todo.TaskType || 'Work',
        'Status': todo.Status,
        'Priority': details.uiPriority,
        'Assignee': emp?.FullName || 'Unassigned',
        'Company': comp?.Name || '',
        'Date': todo.TodoDate,
        'Remarks': todo.Comment || '',
      };
    });
    exportToCSV(`Tasks_${selectedDate}`, exportData);
  };

  const statusColumns: DailyTodoStatus[] = ['Pending', 'InProgress', 'Review', 'Completed'];

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#78350F] tracking-tight">
            Tasks & Daily To-Do List
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Daily tasks for <strong className="text-slate-800 font-bold">{currentEmployee.FullName}</strong> on <strong className="text-slate-800 font-bold">{selectedDate}</strong>
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add New Task</span>
          </button>

          <button
            onClick={handleExportTasks}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-all active:scale-95"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>Export</span>
          </button>

          <div className="bg-slate-100/90 p-1 rounded-xl flex items-center gap-1 border border-slate-200/60">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white text-slate-800 shadow-2xs border border-slate-200/60'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Task Board</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-slate-800 shadow-2xs border border-slate-200/60'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status & Stream Filters Bar */}
      <div className="space-y-3">
        {/* Category Tabs & Task Type Filter Bar */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-2xs space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            {/* Category Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'MY_TASKS', label: 'My Tasks', icon: User },
                { id: 'ASSIGNED_BY_ME', label: 'Assigned by Me', icon: CheckCircle2 },
                ...(!isRegularEmployee ? [
                  { id: 'TEAM_TASKS', label: 'Team / Subordinates', icon: Building2 },
                ] : []),
              ].map(cat => {
                const Icon = cat.icon;
                const isActive = taskCategoryTab === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setTaskCategoryTab(cat.id as any)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      isActive
                        ? 'bg-[#8A4D1F] text-white border-[#8A4D1F] shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Task Type Filter - Mobile Dropdown */}
            <div className="flex md:hidden items-center gap-2 w-full pt-1 sm:pt-0">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Type:</span>
              <select
                value={taskTypeFilter}
                onChange={e => setTaskTypeFilter(e.target.value as any)}
                className="w-full bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#8A4D1F] focus:border-transparent cursor-pointer"
              >
                <option value="ALL">All Types</option>
                <option value="Work">💼 Work</option>
                <option value="Personal">🔒 Personal</option>
                <option value="Other">🏷️ Other</option>
              </select>
            </div>

            {/* Task Type Filter - Desktop Buttons */}
            <div className="hidden md:flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Type:</span>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'Work', label: '💼 Work' },
                  { id: 'Personal', label: '🔒 Personal' },
                  { id: 'Other', label: '🏷️ Other' },
                ].map(tt => (
                  <button
                    key={tt.id}
                    onClick={() => setTaskTypeFilter(tt.id as any)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      taskTypeFilter === tt.id
                        ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Subordinates / Team Members Filter Bar - Active when Teams / Subordinates tab is selected */}
          {(!isRegularEmployee && canAssignTasks) && taskCategoryTab === 'TEAM_TASKS' && (
            <div className="bg-amber-50/70 border border-amber-200/90 rounded-xl p-3 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#8A4D1F] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                    <span>Subordinates Filter</span>
                    <span className="text-[10px] font-semibold bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                      {subordinateEmployees.length} Subordinate{subordinateEmployees.length === 1 ? '' : 's'}
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-600 font-medium truncate mt-0.5">
                    Select an employee to view their assigned and self-created tasks.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <span className="text-[11px] font-bold text-[#8A4D1F] uppercase tracking-wider shrink-0 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Select Employee:</span>
                </span>
                <select
                  value={selectedSubordinateId}
                  onChange={e => setSelectedSubordinateId(e.target.value)}
                  className="w-full sm:w-64 bg-white border border-amber-300 text-slate-800 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#8A4D1F] focus:border-transparent cursor-pointer shadow-2xs"
                >
                  <option value="ALL">👥 All Employees ({subordinateEmployees.length})</option>
                  {subordinateEmployees.map(emp => {
                    const empRole = roles.find(r => r.RoleId === emp.RoleId)?.Name || 'Staff';
                    return (
                      <option key={emp.EmployeeId} value={emp.EmployeeId}>
                        👤 {emp.FullName} ({empRole})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          )}

          {/* Status Filter - Mobile Dropdown */}
          <div className="flex md:hidden items-center gap-2 w-full pt-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Status:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#8A4D1F] focus:border-transparent cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Pending">To Do</option>
              <option value="InProgress">In Progress</option>
              <option value="Review">Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Status Pills - Desktop Buttons */}
          <div className="hidden md:flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Status:</span>
            {[
              { id: 'ALL', label: 'All' },
              { id: 'Pending', label: 'To Do' },
              { id: 'InProgress', label: 'In Progress' },
              { id: 'Review', label: 'Review' },
              { id: 'Completed', label: 'Completed' },
            ].map(st => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all border ${
                  statusFilter === st.id
                    ? 'bg-[#8A4D1F] text-white border-[#8A4D1F] shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Filter by Stream + Priority Pills + Streams Tag */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <button
            onClick={() => setIsStreamFilterExpanded(!isStreamFilterExpanded)}
            className="bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs px-4 py-2 rounded-full flex items-center gap-2 shadow-2xs transition-all w-fit"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter by Stream ({registeredStreams.length})</span>
            {isStreamFilterExpanded ? <ChevronUp className="w-3.5 h-3.5 ml-0.5" /> : <ChevronDown className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
            {/* Priority Filter - Mobile Dropdown */}
            <div className="flex md:hidden items-center gap-2 w-full sm:w-auto">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Priority:</span>
              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                className="w-full sm:w-auto bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#8A4D1F] focus:border-transparent cursor-pointer"
              >
                <option value="ALL">All Priorities</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Med">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* Priority Pills - Desktop Buttons */}
            <div className="hidden md:flex bg-slate-100/90 border border-slate-200/60 rounded-full px-3 py-1 items-center gap-1 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
              {[
                { id: 'ALL', label: 'All' },
                { id: 'Urgent', label: 'Urgent' },
                { id: 'High', label: 'High' },
                { id: 'Med', label: 'Medium' },
                { id: 'Low', label: 'Low' },
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => setPriorityFilter(p.id)}
                  className={`px-3 py-0.5 rounded-full text-xs font-bold transition-all ${
                    priorityFilter === p.id
                      ? 'bg-[#8A4D1F] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsRegisterStreamsModalOpen(true)}
              className="border-2 border-amber-400 bg-white hover:bg-amber-50/50 text-[#8A4D1F] font-extrabold text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-2xs transition-all w-fit"
            >
              <Tag className="w-3.5 h-3.5 text-[#8A4D1F]" />
              <span>Streams</span>
            </button>
          </div>
        </div>
      </div>

      {/* Streams Selection Box */}
      {isStreamFilterExpanded && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
              <Tag className="w-4 h-4 text-[#8A4D1F]" />
              <span>SELECT STREAM</span>
            </div>
            <span className="text-xs font-medium text-slate-400">
              {registeredStreams.length} streams available
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap pt-1">
            <button
              onClick={() => setSelectedStreamFilter('ALL')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border flex items-center gap-1.5 ${
                selectedStreamFilter === 'ALL'
                  ? 'bg-[#8A4D1F] text-white border-[#8A4D1F] shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>All Streams</span>
              {selectedStreamFilter === 'ALL' && <Check className="w-3.5 h-3.5" />}
            </button>

            {registeredStreams.map(stream => {
              const isSelected = selectedStreamFilter === stream.name;
              return (
                <button
                  key={stream.id}
                  onClick={() => setSelectedStreamFilter(isSelected ? 'ALL' : stream.name)}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    isSelected
                      ? 'bg-[#8A4D1F] text-white border-[#8A4D1F] font-bold shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: stream.color }}
                  ></span>
                  <span>{stream.name}</span>
                  {isSelected && <Check className="w-3 h-3 text-white ml-0.5" />}
                </button>
              );
            })}
          </div>
        </div>
      )}





      {/* Main Task List Display */}
      {viewMode === 'kanban' ? (
        filteredTodos.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-500 font-medium space-y-2 shadow-2xs">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No tasks found</p>
            <p className="text-xs text-slate-400">Click "Add New Task" to create your operational tasks.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
            {filteredTodos.map(todo => {
              const details = parseTaskDetails(todo);
              const emp = getEmployee(todo.EmployeeId);
              const comp = getCompany(todo.CompanyId);
              const isOwnedByMe = todo.EmployeeId === currentEmployee.EmployeeId;
              const isOverdue = isTaskOverdue(todo, selectedDate);

              return (
                <div
                  key={todo.DailyTodoId}
                  onClick={() => setSelectedTodoDetail(todo)}
                  className={`bg-white border rounded-2xl p-5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 overflow-hidden ${
                    isOverdue
                      ? 'border-red-300 bg-gradient-to-b from-red-50/30 to-white ring-1 ring-red-300/80'
                      : 'border-slate-200/90 hover:border-[#8A4D1F]'
                  }`}
                >
                  {/* Main Content Area */}
                  <div className="space-y-3.5">
                    {/* Header: Title on Top, Badges Below in Horizontal Row */}
                    <div className="space-y-2">
                      <h4 className="font-bold text-sm text-slate-900 leading-snug w-full break-words [word-break:normal] [overflow-wrap:break-word]">
                        {details.title}
                      </h4>

                      {/* Status Badges Row */}
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Status Badge */}
                        <span className={`inline-flex items-center h-6 px-2.5 rounded-md text-[10px] font-extrabold uppercase border tracking-wider shrink-0 whitespace-nowrap ${
                          todo.Status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : todo.Status === 'InProgress'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : todo.Status === 'Review'
                            ? 'bg-purple-50 text-purple-800 border-purple-200'
                            : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}>
                          {todo.Status === 'InProgress' ? 'In Progress' : todo.Status === 'Pending' ? 'To Do' : todo.Status}
                        </span>

                        {/* Overdue Badge */}
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-md text-[10px] font-bold bg-red-100 text-red-800 border border-red-300 uppercase tracking-wider shrink-0 whitespace-nowrap">
                            <AlertCircle className="w-3 h-3 text-red-600 shrink-0" />
                            Overdue
                          </span>
                        )}

                        {/* Priority Badge */}
                        <span className="inline-flex items-center h-6 px-2.5 rounded-md text-[10px] font-bold bg-amber-50 text-[#8A4D1F] border border-amber-200 uppercase tracking-wider shrink-0 whitespace-nowrap">
                          {details.uiPriority}
                        </span>

                        {/* Comments Badge */}
                        {(() => {
                          const cmtCount = todoComments.filter(c => c.DailyTodoId === todo.DailyTodoId).length;
                          if (cmtCount === 0) return null;
                          return (
                            <span className="inline-flex items-center gap-1 h-6 px-2 rounded-md text-[10px] font-extrabold bg-amber-100 text-[#8A4D1F] border border-amber-300 shrink-0 whitespace-nowrap" title={`${cmtCount} comment(s)`}>
                              <MessageSquare className="w-3 h-3 text-[#8A4D1F]" />
                              <span>{cmtCount}</span>
                            </span>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Task Description */}
                    {(details.cleanDesc || details.rawDesc) && (
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {details.cleanDesc || details.rawDesc}
                      </p>
                    )}

                    {/* Overdue Reason Warning Card */}
                    {todo.Comment && (
                      <div className="p-3 bg-amber-50/90 rounded-xl border border-amber-200/90 text-xs text-slate-700 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-[#8A4D1F] text-xs">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>{isOverdue ? 'Overdue Reason' : 'Remarks'}</span>
                        </div>
                        <p className="italic text-slate-600 text-[11px] leading-relaxed pl-5">
                          "{todo.Comment}"
                        </p>
                      </div>
                    )}

                    {/* Task Information Section */}
                    <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                      {/* Business Stream & Due Date */}
                      <div className="flex items-center justify-between text-slate-500">
                        <span className={`inline-flex items-center gap-1 h-5 px-2 rounded-md font-bold text-[10px] uppercase border ${
                          todo.TaskType === 'Personal'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : todo.TaskType === 'Other'
                            ? 'bg-slate-100 text-slate-700 border-slate-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}>
                          {todo.TaskType === 'Personal' ? <Lock className="w-3 h-3 text-purple-600" /> : <Briefcase className="w-3 h-3 text-blue-600" />}
                          <span>{todo.TaskType || 'Work'}</span>
                        </span>

                        <span className="font-mono text-[11px] font-medium text-slate-500">
                          Due: {todo.TodoDate}
                        </span>
                      </div>

                      {/* Assignee & Branch Details */}
                      <div className="space-y-1 text-slate-600 text-[11.5px]">
                        <div className="flex items-center gap-1.5 min-w-0 truncate">
                          <User className="w-3.5 h-3.5 text-[#8A4D1F] shrink-0" />
                          <span className="truncate">
                            <span className="text-slate-400 font-medium">Assignee:</span>{' '}
                            <strong className="text-slate-700 font-semibold">
                              {todo.EmployeeId === currentEmployee.EmployeeId ? 'Me' : (emp?.FullName || 'Staff')}
                            </strong>
                          </span>
                        </div>

                        {todo.CreatedByEmployeeId && todo.CreatedByEmployeeId !== todo.EmployeeId && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 min-w-0 truncate">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="truncate">
                              <span className="text-slate-400">Assigned By:</span>{' '}
                              <span className="font-medium text-slate-600">{getEmployee(todo.CreatedByEmployeeId)?.FullName || 'Supervisor'}</span>
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-0.5 min-w-0 truncate">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{comp?.CoCode} - {comp?.Name}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Actions Row */}
                  <div
                    className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2.5"
                    onClick={e => e.stopPropagation()}
                  >
                    {/* Left Side: Edit Reason (if overdue) & Status Dropdown side-by-side */}
                    <div className="flex-1 flex items-center gap-2 min-w-0">
                      {isOverdue && (
                        <button
                          type="button"
                          onClick={() => {
                            setOverdueReasonTarget(todo);
                            setOverdueReasonInput(todo.Comment || '');
                          }}
                          className="flex-1 h-9 px-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl border border-red-200 transition-colors flex items-center justify-center gap-1 min-w-0 shrink-0"
                          title="Add or update reason for overdue delay"
                        >
                          <Edit2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{todo.Comment ? 'Reason' : '+ Reason'}</span>
                        </button>
                      )}

                      {/* Status Select Dropdown */}
                      <select
                        value={todo.Status}
                        onChange={(e) => handleStatusAction(todo, e.target.value as DailyTodoStatus)}
                        className={`flex-1 h-9 text-xs font-bold px-2.5 rounded-xl border transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8A4D1F] min-w-0 ${
                          todo.Status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : todo.Status === 'InProgress'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : todo.Status === 'Review'
                            ? 'bg-purple-50 text-purple-800 border-purple-200'
                            : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}
                      >
                        <option value="Pending" className="bg-white text-slate-800 font-medium">To Do</option>
                        <option value="InProgress" className="bg-white text-slate-800 font-medium">In Progress</option>
                        <option value="Review" className="bg-white text-slate-800 font-medium">Review</option>
                        <option value="Completed" className="bg-white text-slate-800 font-medium">Completed</option>
                      </select>
                    </div>

                    {/* Right Side: Edit & Delete Task Action Icons */}
                    {isTaskOwner(todo) && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(todo)}
                          className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-amber-100 text-[#8A4D1F] transition-colors"
                          title="Edit Task"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(todo.DailyTodoId)}
                          className="h-9 w-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* TABLE VIEW */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Task Title & Notes</th>
                  <th className="px-4 py-3">Task Owner</th>
                  <th className="px-4 py-3">Branch Unit</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTodos.map(todo => {
                  const details = parseTaskDetails(todo);
                  const emp = getEmployee(todo.EmployeeId);
                  const comp = getCompany(todo.CompanyId);

                  return (
                    <tr
                      key={todo.DailyTodoId}
                      onClick={() => setSelectedTodoDetail(todo)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-800">{details.title}</div>
                        <div className="text-[11px] text-slate-500">{details.cleanDesc || details.rawDesc}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {todo.EmployeeId === currentEmployee.EmployeeId ? 'Me (Self-Set)' : emp?.FullName}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                        {comp?.CoCode} - {comp?.Name}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#8A4D1F]">{details.uiPriority}</td>
                      <td className="px-4 py-3">{renderStatusBadge(todo.Status, isTaskOverdue(todo, selectedDate), todo.TodoDate)}</td>
                      <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedTodoDetail(todo)}
                            className="text-[#8A4D1F] font-semibold hover:underline mr-1"
                          >
                            View
                          </button>
                          {isTaskOwner(todo) && (
                            <>
                              <button
                                onClick={() => handleOpenEdit(todo)}
                                className="p-1 hover:bg-amber-100 text-[#8A4D1F] rounded transition-colors"
                                title="Edit Task"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(todo.DailyTodoId)}
                                className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-colors"
                                title="Delete Task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: CREATE NEW TASK */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Brown Header matching sidebar style */}
            <div className="bg-[#8A4D1F] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                CREATE NEW TASK
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-amber-100 hover:text-white p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleCreateAdHoc} className="p-5 overflow-y-auto space-y-4 text-xs font-sans">
              {/* TASK TYPE */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                  TASK TYPE *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Work', 'Personal', 'Other'] as TaskType[]).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setNewTaskType(type);
                        if (type === 'Personal') {
                          setNewAssignedEmpId(currentEmployee.EmployeeId);
                        }
                      }}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        newTaskType === type
                          ? type === 'Personal'
                            ? 'bg-purple-700 text-white border-purple-800 shadow-2xs'
                            : type === 'Work'
                            ? 'bg-[#8A4D1F] text-white border-[#8A4D1F] shadow-2xs'
                            : 'bg-slate-800 text-white border-slate-900 shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {type === 'Personal' && <Lock className="w-3.5 h-3.5 text-purple-200" />}
                      {type === 'Work' && <Briefcase className="w-3.5 h-3.5 text-amber-200" />}
                      {type === 'Other' && <Tag className="w-3.5 h-3.5 text-slate-300" />}
                      <span>{type}</span>
                    </button>
                  ))}
                </div>
                {newTaskType === 'Personal' && (
                  <p className="text-[10px] text-purple-700 font-medium mt-1.5 bg-purple-50 p-2 rounded-lg border border-purple-200 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-purple-600 shrink-0" />
                    <span><strong>Personal Task:</strong> Private to you. Cannot be assigned to others and excluded from manager analytics.</span>
                  </p>
                )}
                {newTaskType === 'Work' && (
                  <p className="text-[10px] text-slate-500 font-medium mt-1.5 flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-[#8A4D1F] shrink-0" />
                    <span><strong>Work Task:</strong> Visible in reporting hierarchy and included in team productivity analytics.</span>
                  </p>
                )}
              </div>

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
                  placeholder="e.g., Review Awash Trading Loan Appraisal"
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
                      className="px-2 py-0.5 hover:bg-slate-200 rounded font-bold"
                      title="Bold"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '*italic*')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded italic"
                      title="Italic"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '<u>underline</u>')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded underline"
                      title="Underline"
                    >
                      U
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '~~strikethrough~~')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded line-through"
                      title="Strikethrough"
                    >
                      S
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '\n> ')}
                      className="px-2 py-0.5 hover:bg-slate-200 rounded font-serif text-sm"
                      title="Quote"
                    >
                      ”
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '\n- ')}
                      className="p-1 hover:bg-slate-200 rounded"
                      title="Bullet List"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '\n1. ')}
                      className="p-1 hover:bg-slate-200 rounded"
                      title="Numbered List"
                    >
                      <ListOrdered className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d + '  ')}
                      className="p-1 hover:bg-slate-200 rounded"
                      title="Indent"
                    >
                      <Indent className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewDesc(d => d.replace(/^  /gm, ''))}
                      className="p-1 hover:bg-slate-200 rounded"
                      title="Outdent"
                    >
                      <Outdent className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-slate-300 mx-0.5">|</span>
                    <button
                      type="button"
                      onClick={() => setNewDesc('')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600"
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
              {newTaskType !== 'Personal' && (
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
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Hierarchy Rule: You can assign tasks to yourself, authorized subordinates in your reporting hierarchy, or your immediate superior (1 level upward).
                  </p>
                </div>
              )}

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
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs"
                      >
                        <option value="Specific Date">Specific Date</option>
                        <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                      </select>

                      {scheduledDateMode === 'Specific Date' && (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="date"
                            required
                            value={scheduledDate}
                            onChange={e => setScheduledDate(e.target.value)}
                            className="flex-1 bg-white border border-slate-200 rounded-lg p-1.5 text-slate-800 font-medium text-xs focus:outline-none focus:border-[#8A4D1F]"
                          />
                          <button
                            type="button"
                            onClick={() => setScheduledDate(selectedDate)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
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
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs"
                    >
                      <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                      <option value="Morning (08:00 - 12:00)">Morning (08:00 - 12:00)</option>
                      <option value="Afternoon (12:00 - 17:00)">Afternoon (12:00 - 17:00)</option>
                      <option value="Evening (17:00 - 20:00)">Evening (17:00 - 20:00)</option>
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
                        onClick={() => setNewPriority(p.key)}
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
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-bold text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-extrabold uppercase text-xs rounded-2xl shadow-md transition-all active:scale-95 tracking-wider"
                >
                  SAVE TASK
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Daily Task Details View */}
      {selectedTodoDetail && (() => {
        const details = parseTaskDetails(selectedTodoDetail);
        const ownerEmp = getEmployee(selectedTodoDetail.EmployeeId);
        const ownerComp = getCompany(selectedTodoDetail.CompanyId);
        const isOwnedByMe = selectedTodoDetail.EmployeeId === currentEmployee.EmployeeId;
        const ownerRole = roles.find(r => r.RoleId === ownerEmp?.RoleId);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
              {/* Brown Header matching sidebar style */}
              <div className="bg-[#8A4D1F] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-300" />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    DAILY TASK DETAILS
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTodoDetail(null)}
                  className="text-amber-100 hover:text-white p-1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Details Body */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs font-sans">
                {/* TASK TITLE */}
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    TASK TITLE
                  </label>
                  <p className="text-base font-bold text-slate-900 leading-snug">
                    {details.title}
                  </p>
                </div>

                {/* TASK DETAILS & DESCRIPTION */}
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    TASK DETAILS
                  </label>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-700 whitespace-pre-wrap leading-relaxed text-xs">
                    {details.cleanDesc || 'No additional details provided.'}
                  </div>
                </div>

                {/* GRID OF TASK ATTRIBUTES */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200">
                  {/* TASK TYPE */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Task Type
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold text-[11px] uppercase border ${
                      selectedTodoDetail.TaskType === 'Personal'
                        ? 'bg-purple-100 text-purple-800 border-purple-300'
                        : selectedTodoDetail.TaskType === 'Other'
                        ? 'bg-slate-100 text-slate-800 border-slate-300'
                        : 'bg-blue-100 text-blue-800 border-blue-300'
                    }`}>
                      {selectedTodoDetail.TaskType === 'Personal' ? <Lock className="w-3 h-3 text-purple-700" /> : <Briefcase className="w-3 h-3 text-blue-700" />}
                      <span>{selectedTodoDetail.TaskType || 'Work'}</span>
                    </span>
                  </div>

                  {/* ASSIGNED BY */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Assigned By
                    </span>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">
                      {getEmployee(selectedTodoDetail.CreatedByEmployeeId || selectedTodoDetail.EmployeeId)?.FullName || 'Self'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {selectedTodoDetail.CreatedByEmployeeId === currentEmployee.EmployeeId ? 'Created by you' : 'Task Creator'}
                    </p>
                  </div>

                  {/* ASSIGNEE (TASK OWNER) */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Assignee (Task Owner)
                    </span>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">
                      {isOwnedByMe ? `${currentEmployee.FullName} (Self)` : ownerEmp?.FullName || 'Unassigned'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {ownerRole?.Name || 'Staff'} • {ownerComp?.CoCode || ''} {ownerComp?.Name || ''}
                    </p>
                  </div>

                  {/* SCHEDULE DATE & TIME */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Scheduled Date & Time
                    </span>
                    <p className="font-mono font-bold text-slate-800 text-xs mt-0.5">
                      {selectedTodoDetail.TodoDate}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Slot: {details.timeSlot} ({details.scheduledDateMode})
                    </p>
                  </div>

                  {/* PRIORITY LEVEL */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Priority Level
                    </span>
                    <span className={`inline-block px-2.5 py-0.5 rounded-md font-bold text-[11px] uppercase ${
                      details.uiPriority === 'Urgent'
                        ? 'bg-pink-100 text-pink-800 border border-pink-300'
                        : details.uiPriority === 'High'
                        ? 'bg-orange-100 text-orange-800 border border-orange-300'
                        : details.uiPriority === 'Med'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : details.uiPriority === 'Low'
                        ? 'bg-sky-100 text-sky-800 border border-sky-300'
                        : 'bg-slate-100 text-slate-800 border border-slate-300'
                    }`}>
                      {details.uiPriority}
                    </span>
                  </div>

                  {/* STATUS */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Status
                    </span>
                    <div>{renderStatusBadge(selectedTodoDetail.Status, isTaskOverdue(selectedTodoDetail, selectedDate), selectedTodoDetail.TodoDate)}</div>
                  </div>

                  {/* RECURRING TASK */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Recurring Task
                    </span>
                    <p className="font-semibold text-slate-700 text-xs mt-0.5">
                      {details.isRecurring ? 'Yes (Recurring Daily)' : 'No (One-time Task)'}
                    </p>
                  </div>
                </div>

                {/* STREAMS */}
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    STREAMS
                  </label>
                  {details.streams.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {details.streams.map(stName => {
                        const regStream = registeredStreams.find(s => s.name === stName);
                        return (
                          <span
                            key={stName}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-2xs"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: regStream?.color || '#F59E0B' }}
                            ></span>
                            <span>{stName}</span>
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-slate-400 italic text-xs">No stream tags attached.</p>
                  )}
                </div>

                {/* OVERDUE REASON OR TASK REMARKS */}
                {isTaskOverdue(selectedTodoDetail, selectedDate) && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-red-800 font-bold text-xs flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4 text-red-600 animate-pulse" />
                        Reason for Overdue Delay
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedTodoDetail;
                          setOverdueReasonTarget(target);
                          setOverdueReasonInput(target.Comment || '');
                        }}
                        className="text-xs font-bold text-red-700 hover:text-red-900 underline flex items-center gap-1"
                      >
                        <Edit2 className="w-3 h-3" />
                        {selectedTodoDetail.Comment ? 'Edit Reason' : '+ Add Reason'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 italic bg-white p-2.5 rounded-lg border border-red-100">
                      {selectedTodoDetail.Comment || 'No overdue delay reason provided yet.'}
                    </p>
                  </div>
                )}

                {selectedTodoDetail.Comment && !isTaskOverdue(selectedTodoDetail, selectedDate) && (
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                      TASK REMARKS / COMMENTS
                    </label>
                    <p className="bg-amber-50/60 p-3 rounded-xl border border-amber-200/80 text-slate-700 italic">
                      "{selectedTodoDetail.Comment}"
                    </p>
                  </div>
                )}

                {/* TASK COMMENTS & MANAGER FEEDBACK SECTION */}
                {(() => {
                  const currentTaskComments = todoComments.filter(
                    c => c.DailyTodoId === selectedTodoDetail.DailyTodoId && canViewComment(currentEmployee.EmployeeId, c, selectedTodoDetail)
                  );
                  const userCanComment = canUserCommentOnTask(selectedTodoDetail);
                  const isSelfCreatedTask = (selectedTodoDetail.CreatedByEmployeeId || selectedTodoDetail.EmployeeId) === currentEmployee.EmployeeId && selectedTodoDetail.EmployeeId === currentEmployee.EmployeeId;

                  return (
                    <div className="pt-4 border-t border-slate-200/80 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-[#8A4D1F]" />
                          <span>Task Comments & Manager Feedback</span>
                          <span className="bg-amber-100 text-[#8A4D1F] px-2 py-0.5 rounded-full text-[10px] font-bold">
                            {currentTaskComments.length}
                          </span>
                        </label>
                      </div>

                      {/* Comments History */}
                      <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                        {currentTaskComments.length === 0 ? (
                          <div className="text-center py-3.5 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 italic text-xs">
                            No comments yet. Managers and supervisors can leave feedback here.
                          </div>
                        ) : (
                          currentTaskComments.map(cmt => {
                            const isAuthor = cmt.AuthorEmployeeId === currentEmployee.EmployeeId;
                            const commentDate = new Date(cmt.CreatedAt);
                            const formattedTime = isNaN(commentDate.getTime())
                              ? cmt.CreatedAt
                              : `${commentDate.toLocaleDateString()} ${commentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

                            return (
                              <div
                                key={cmt.CommentId}
                                className={`p-3 rounded-xl border text-xs leading-relaxed transition-all ${
                                  isAuthor
                                    ? 'bg-amber-50/80 border-amber-200 text-slate-800'
                                    : 'bg-slate-50 border-slate-200 text-slate-800'
                                }`}
                              >
                                <div className="flex items-center justify-between mb-1 gap-2">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="font-bold text-slate-900 truncate">
                                      {cmt.AuthorName}
                                    </span>
                                    <span className="text-[10px] px-1.5 py-0.2 bg-amber-100/90 text-[#8A4D1F] rounded-md font-semibold shrink-0 border border-amber-200">
                                      {cmt.AuthorRoleName || 'Manager'}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                                    {formattedTime}
                                  </span>
                                </div>
                                <p className="text-slate-700 whitespace-pre-wrap">{cmt.Text}</p>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Submit Comment Input Form */}
                      {userCanComment ? (
                        <form
                          onSubmit={e => {
                            e.preventDefault();
                            if (!taskCommentInput.trim()) return;
                            addTodoComment(selectedTodoDetail.DailyTodoId, taskCommentInput.trim());
                            setTaskCommentInput('');
                          }}
                          className="flex items-center gap-2 pt-1"
                        >
                          <input
                            type="text"
                            value={taskCommentInput}
                            onChange={e => setTaskCommentInput(e.target.value)}
                            placeholder="Type a comment or manager feedback..."
                            className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#8A4D1F] focus:border-transparent placeholder:text-slate-400 shadow-2xs"
                          />
                          <button
                            type="submit"
                            disabled={!taskCommentInput.trim()}
                            className="px-3.5 py-2 bg-[#8A4D1F] hover:bg-[#723E18] disabled:opacity-40 disabled:hover:bg-[#8A4D1F] text-white font-bold text-xs rounded-xl transition-all shrink-0 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Post</span>
                          </button>
                        </form>
                      ) : (
                        <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-center">
                          {isSelfCreatedTask
                            ? '💡 Self-created tasks cannot be commented on until a manager or supervisor posts feedback.'
                            : '🔒 Comments are restricted to authorized task assignees and reporting managers.'}
                        </p>
                      )}
                    </div>
                  );
                })()}

                {/* STATUS ACTIONS SECTION IN DETAILS MODAL */}
                <div className="pt-3.5 border-t border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                      Change Task Status
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      Current Status: <strong className="text-slate-800">{selectedTodoDetail.Status === 'Pending' ? 'To Do' : selectedTodoDetail.Status === 'InProgress' ? 'In Progress' : selectedTodoDetail.Status}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedTodoDetail.Status !== 'Pending' && (
                      <button
                        type="button"
                        onClick={() => handleStatusAction(selectedTodoDetail, 'Pending')}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-colors shadow-2xs"
                      >
                        To Do
                      </button>
                    )}
                    {selectedTodoDetail.Status !== 'InProgress' && (
                      <button
                        type="button"
                        onClick={() => handleStatusAction(selectedTodoDetail, 'InProgress')}
                        className="px-3.5 py-1.5 bg-[#FDB913] hover:bg-[#e2a40f] text-[#1C1917] font-semibold text-xs rounded-xl transition-colors shadow-2xs"
                      >
                        Start (In Progress)
                      </button>
                    )}
                    {selectedTodoDetail.Status !== 'Review' && (
                      <button
                        type="button"
                        onClick={() => handleStatusAction(selectedTodoDetail, 'Review')}
                        className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition-colors shadow-2xs"
                      >
                        Review
                      </button>
                    )}
                    {selectedTodoDetail.Status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => handleStatusAction(selectedTodoDetail, 'Completed')}
                        className="px-3.5 py-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs rounded-xl transition-colors shadow-2xs"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Bar Footer */}
              <div className="flex items-center justify-between p-4 bg-slate-50 border-t border-slate-200 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const targetTodo = selectedTodoDetail;
                      setSelectedTodoDetail(null);
                      setOutlookModalTodo(targetTodo);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-[#0078D4] hover:bg-[#005A9E] text-white font-bold text-xs rounded-xl transition-colors shadow-2xs"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Outlook Email Alert</span>
                  </button>
                  {isTaskOwner(selectedTodoDetail) && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(selectedTodoDetail)}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-100 hover:bg-amber-200 text-[#8A4D1F] font-extrabold text-xs rounded-xl transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit Task</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(selectedTodoDetail.DailyTodoId)}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl transition-colors border border-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Task</span>
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedTodoDetail(null)}
                  className="px-5 py-2 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: EDIT TASK (Identical Layout & Fields to Create Modal) */}
      {editingTodo && (() => {
        const isEditingOverdue = editingTodo.Status !== 'Completed' && editingTodo.Status !== 'Skipped' && editingTodo.TodoDate < selectedDate;
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
              {/* Brown Header matching sidebar style */}
              <div className="bg-[#8A4D1F] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-amber-300" />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
                    <span>EDIT TASK</span>
                    {isEditingOverdue && (
                      <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded border border-red-300">
                        Overdue Task
                      </span>
                    )}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTodo(null);
                    setEditError('');
                  }}
                  className="text-amber-100 hover:text-white p-1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <form onSubmit={handleSaveEdit} className="p-5 overflow-y-auto space-y-4 text-xs font-sans">
                {isEditingOverdue && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-900 text-xs font-medium space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-red-800">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 animate-pulse" />
                      <span>Mandatory Overdue Reason Required</span>
                    </div>
                    <p className="text-[11px] text-red-700">
                      Because this task is overdue (Target Date: {editingTodo.TodoDate}), a reason for the delay is <strong>mandatory</strong> in the Remarks field.
                    </p>
                  </div>
                )}

                {editError && (
                  <div className="p-2.5 bg-red-100 border border-red-300 text-red-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{editError}</span>
                  </div>
                )}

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
                    placeholder="e.g., Review Awash Trading Loan Appraisal"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-slate-800 font-medium focus:outline-none focus:border-[#8A4D1F] focus:bg-white text-xs shadow-2xs"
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
                        onClick={() => setEditDesc(d => d + '**bold**')}
                        className="px-2 py-0.5 hover:bg-slate-200 rounded font-bold"
                        title="Bold"
                      >
                        B
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditDesc(d => d + '*italic*')}
                        className="px-2 py-0.5 hover:bg-slate-200 rounded italic"
                        title="Italic"
                      >
                        I
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditDesc(d => d + '<u>underline</u>')}
                        className="px-2 py-0.5 hover:bg-slate-200 rounded underline"
                        title="Underline"
                      >
                        U
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditDesc(d => d + '~~strikethrough~~')}
                        className="px-2 py-0.5 hover:bg-slate-200 rounded line-through"
                        title="Strikethrough"
                      >
                        S
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditDesc(d => d + '\n> ')}
                        className="px-2 py-0.5 hover:bg-slate-200 rounded font-serif text-sm"
                        title="Quote"
                      >
                        ”
                      </button>
                      <span className="text-slate-300 mx-0.5">|</span>
                      <button
                        type="button"
                        onClick={() => setEditDesc(d => d + '\n- ')}
                        className="p-1 hover:bg-slate-200 rounded"
                        title="Bullet List"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditDesc(d => d + '\n1. ')}
                        className="p-1 hover:bg-slate-200 rounded"
                        title="Numbered List"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-slate-300 mx-0.5">|</span>
                      <button
                        type="button"
                        onClick={() => setEditDesc(d => d + '  ')}
                        className="p-1 hover:bg-slate-200 rounded"
                        title="Indent"
                      >
                        <Indent className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditDesc(d => d.replace(/^  /gm, ''))}
                        className="p-1 hover:bg-slate-200 rounded"
                        title="Outdent"
                      >
                        <Outdent className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-slate-300 mx-0.5">|</span>
                      <button
                        type="button"
                        onClick={() => setEditDesc('')}
                        className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600"
                        title="Clear Formatting"
                      >
                        <RemoveFormatting className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <textarea
                      rows={3}
                      value={editDesc}
                      onChange={e => setEditDesc(e.target.value)}
                      placeholder="Enter task instructions, requirements, or steps..."
                      className="w-full p-3 text-slate-800 placeholder:text-slate-400 focus:outline-none text-xs min-h-[90px]"
                    />
                  </div>
                </div>

                {/* ASSIGN TO (TASK OWNER / HIERARCHY DELEGATION) */}
                {editTaskType !== 'Personal' && (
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
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Hierarchy Rule: You can assign tasks to yourself, authorized subordinates in your reporting hierarchy, or your immediate superior (1 level upward).
                    </p>
                  </div>
                )}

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
                          className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs"
                        >
                          <option value="Specific Date">Specific Date</option>
                          <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                        </select>

                        {editScheduledDateMode === 'Specific Date' && (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="date"
                              required
                              value={editTodoDate}
                              onChange={e => setEditTodoDate(e.target.value)}
                              className="flex-1 bg-white border border-slate-200 rounded-lg p-1.5 text-slate-800 font-medium text-xs focus:outline-none focus:border-[#8A4D1F]"
                            />
                            <button
                              type="button"
                              onClick={() => setEditTodoDate(selectedDate)}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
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
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-[#8A4D1F] text-xs"
                      >
                        <option value="Unscheduled (Flexible)">Unscheduled (Flexible)</option>
                        <option value="Morning (08:00 - 12:00)">Morning (08:00 - 12:00)</option>
                        <option value="Afternoon (12:00 - 17:00)">Afternoon (12:00 - 17:00)</option>
                        <option value="Evening (17:00 - 20:00)">Evening (17:00 - 20:00)</option>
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
                      const isSelected = editSelectedStreams.includes(stream.name);
                      return (
                        <button
                          type="button"
                          key={stream.id}
                          onClick={() => toggleEditStream(stream.name)}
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
                    onClick={() => {
                      setEditingTodo(null);
                      setEditError('');
                    }}
                    className="px-4 py-2 text-slate-600 hover:text-slate-800 font-bold text-xs transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-extrabold uppercase text-xs rounded-2xl shadow-md transition-all active:scale-95 tracking-wider"
                  >
                    SAVE CHANGES
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* MODAL: Register / Manage Streams */}
      {isRegisterStreamsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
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
                onClick={() => setIsRegisterStreamsModalOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg transition-colors"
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
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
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
                              className={`w-5 h-5 rounded-full transition-all ${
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
                    className="w-full py-3 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-black uppercase text-xs tracking-wider rounded-xl shadow-xs transition-all active:scale-98"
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
                        onClick={() => handleDeleteStream(st.id)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-lg transition-colors"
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
                onClick={() => setIsRegisterStreamsModalOpen(false)}
                className="px-6 py-2 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs rounded-xl shadow-2xs transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Status Update Confirmation */}
      {statusUpdateTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-800">
                Mark Task Status as "{statusUpdateTarget.newStatus}"
              </h3>
              <button onClick={() => setStatusUpdateTarget(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {isTaskOverdue(statusUpdateTarget.todo, selectedDate) && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-900 text-xs font-medium space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-red-800">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 animate-pulse" />
                  <span>Overdue Task Delay Reason Mandatory</span>
                </div>
                <p className="text-[11px] text-red-700">
                  This task is overdue. You must provide a justification or comment explaining the delay.
                </p>
              </div>
            )}

            {statusUpdateError && (
              <div className="p-2.5 bg-red-100 border border-red-300 text-red-800 rounded-lg text-xs font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{statusUpdateError}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isTaskOverdue(statusUpdateTarget.todo, selectedDate)
                    ? 'Reason for Delay / Comment *'
                    : 'Add Progress Remark or Voucher Reference'}
                </label>
                <textarea
                  rows={3}
                  required={isTaskOverdue(statusUpdateTarget.todo, selectedDate)}
                  value={updateCommentText}
                  onChange={e => {
                    setUpdateCommentText(e.target.value);
                    if (e.target.value.trim()) setStatusUpdateError('');
                  }}
                  placeholder={
                    isTaskOverdue(statusUpdateTarget.todo, selectedDate)
                      ? 'Mandatory: Enter why this task was delayed...'
                      : 'Optional: Enter remarks, document numbers, or updates...'
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatusUpdateTarget(null);
                    setStatusUpdateError('');
                  }}
                  className="px-4 py-1.5 bg-slate-100 text-slate-600 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmStatusUpdate}
                  className="px-4 py-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Outlook Email Notification Modal */}
      <OutlookModal
        isOpen={!!outlookModalTodo}
        onClose={() => setOutlookModalTodo(null)}
        todo={outlookModalTodo}
      />

      {/* MODAL: Standalone Overdue Reason Quick Editor */}
      {overdueReasonTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-red-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 animate-pulse shrink-0" />
                <span>Overdue Task Delay Reason</span>
              </h3>
              <button
                onClick={() => setOverdueReasonTarget(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-900 space-y-1">
              <p className="font-bold">
                Task: {parseTaskDetails(overdueReasonTarget).title}
              </p>
              <p className="text-[11px] text-red-700">
                Operating Date: <strong>{overdueReasonTarget.TodoDate}</strong> (Status: Overdue)
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block font-bold text-slate-800">
                Reason for Delay / Justification <span className="text-red-600">*</span>
              </label>
              <textarea
                rows={3}
                value={overdueReasonInput}
                onChange={e => setOverdueReasonInput(e.target.value)}
                placeholder="Mandatory: Please state the reason why this task was overdue or delayed..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-red-600"
              />
              <div className="flex flex-wrap gap-1 pt-1 text-[10px]">
                <span className="text-slate-400 font-semibold self-center">Quick reasons:</span>
                {[
                  'Awaiting customer documents',
                  'System network delay',
                  'Core banking system downtime',
                  'Pending manager signoff',
                ].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setOverdueReasonInput(r)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-200"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 text-xs">
              <button
                onClick={() => setOverdueReasonTarget(null)}
                className="px-4 py-1.5 bg-slate-100 text-slate-600 font-semibold rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!overdueReasonInput.trim()) {
                    alert('Delay reason is mandatory for overdue tasks.');
                    return;
                  }
                  updateDailyTodo(overdueReasonTarget.DailyTodoId, {
                    Comment: overdueReasonInput.trim(),
                  });
                  setOverdueReasonTarget(null);
                }}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-xs"
              >
                Submit Delay Reason
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmTodo && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete Task</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Task Title</span>
              <p className="font-bold text-slate-900 text-sm">
                {parseTaskDetails(deleteConfirmTodo).title}
              </p>
            </div>

            <p className="text-xs text-slate-600">
              Are you sure you want to permanently delete this task? It will be removed from your daily task list and audit history.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => setDeleteConfirmTodo(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-2xs"
              >
                Delete Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
