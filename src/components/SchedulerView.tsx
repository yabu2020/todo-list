import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  CalendarDays,
  List,
  ArrowRight,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Minimize2,
  Lock,
  AlertTriangle,
  AlertCircle,
  RotateCcw,
  CheckCircle2,
  Copy,
  Pencil,
  Trash2,
  Check
} from 'lucide-react';
import { StickyNoteTask, CustomLabel, DailyTodoStatus } from '../types';
import { isDateInPast, isTimeSlotInPast, getDueDateStatusInfo } from '../utils/dateUtils';

interface SchedulerViewProps {
  tasks: StickyNoteTask[];
  labels: CustomLabel[];
  onUpdateNoteSlot: (id: string, date: string, timeSlot: string) => void;
  onDuplicateTaskToSlot?: (task: StickyNoteTask, date: string, timeSlot: string) => void;
  onOpenNewNoteModal: (presetDate?: string, presetTimeSlot?: string) => void;
  onEditNote: (note: StickyNoteTask) => void;
  onToggleTaskCompleted?: (id: string) => void;
  onUpdateTaskStatus?: (id: string, status: DailyTodoStatus) => void;
  onDeleteTask?: (id: string) => void;
}

const isTaskInSlot = (taskSlot: string | undefined, hourSlot: string): boolean => {
  if (!taskSlot) return false;
  if (taskSlot === hourSlot) return true;

  try {
    const [tStartStr, tEndStr] = taskSlot.split('-').map((s) => s.trim());
    const [hStartStr, hEndStr] = hourSlot.split('-').map((s) => s.trim());

    if (tStartStr && tEndStr && hStartStr && hEndStr) {
      const parseMin = (str: string) => {
        const parts = str.split(':').map(Number);
        return (parts[0] || 0) * 60 + (parts[1] || 0);
      };

      const tStart = parseMin(tStartStr);
      const tEnd = parseMin(tEndStr);
      const hStart = parseMin(hStartStr);
      const hEnd = parseMin(hEndStr);

      return tStart < hEnd && tEnd > hStart;
    }
  } catch {
    // fallback
  }

  return taskSlot.includes(hourSlot.split(' - ')[0]);
};

const HOURS = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Helper: Check if a task falls on a target date
export const isTaskOnDate = (task: StickyNoteTask, targetDateStr: string): boolean => {
  if (!task.date || task.date === '' || task.date === 'Unscheduled') return false;

  if (task.date === targetDateStr) return true;

  if (task.isRecurring && task.recurringFrequency && task.recurringFrequency !== 'none') {
    if (task.date > targetDateStr) return false;

    const targetDate = new Date(targetDateStr + 'T00:00:00');
    const dayOfWeek = targetDate.getDay();

    if (task.recurringFrequency === 'daily') {
      return true;
    }
    if (task.recurringFrequency === 'weekdays') {
      return dayOfWeek >= 1 && dayOfWeek <= 5;
    }
    if (task.recurringFrequency === 'weekly') {
      const origDate = new Date(task.date + 'T00:00:00');
      return origDate.getDay() === dayOfWeek;
    }
  }

  return false;
};

// Map note paper color to Tailwind classes
const getNoteColorBadgeClass = (color?: StickyNoteTask['noteColor']) => {
  switch (color) {
    case 'orange': return 'bg-orange-100 text-orange-950 border-orange-300';
    case 'brown': return 'bg-amber-100 text-amber-950 border-amber-300';
    case 'silver': return 'bg-stone-200 text-stone-900 border-stone-300';
    case 'emerald': return 'bg-emerald-100 text-emerald-950 border-emerald-300';
    case 'cyan': return 'bg-sky-100 text-sky-950 border-sky-300';
    case 'purple': return 'bg-purple-100 text-purple-950 border-purple-300';
    case 'yellow':
    default:
      return 'bg-yellow-100 text-yellow-950 border-yellow-300';
  }
};

interface TaskCardProps {
  task: StickyNoteTask;
  onEditNote: (note: StickyNoteTask) => void;
  onToggleTaskCompleted?: (id: string) => void;
  onUpdateTaskStatus?: (id: string, status: DailyTodoStatus) => void;
  onDeleteTask?: (id: string) => void;
  onUpdateNoteSlot?: (id: string, date: string, timeSlot: string) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  onClick?: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEditNote,
  onToggleTaskCompleted,
  onUpdateTaskStatus,
  onDeleteTask,
  draggable,
  onDragStart,
  onDragEnd,
  onClick,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);

  const isCompleted = task.completed || task.status === 'Completed';
  const displayStatus = task.status || (isCompleted ? 'Completed' : 'Pending');
  const priorityLabel = task.priority ? task.priority.toUpperCase() : 'NORMAL';
  const tags = task.tags || ['Core Banking', 'Credit Operations'];

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick || (() => onEditNote(task))}
      className={`bg-white border-2 ${
        isCompleted ? 'border-emerald-300 bg-emerald-50/20' : 'border-stone-200 hover:border-amber-400'
      } rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-all relative ${
        draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      }`}
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="w-2 h-2 rounded-full bg-stone-400" />
          <GripVertical className="w-3.5 h-3.5 text-stone-400" />
          <span className="bg-stone-100 border border-stone-200 text-stone-800 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">
            {priorityLabel}
          </span>
          <span className="bg-amber-50 border border-amber-300 text-amber-900 text-[10px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1">
            📅 {task.date && task.date !== 'Unscheduled' ? task.date : new Date().toISOString().split('T')[0]}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="p-1 rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-600 transition-colors cursor-pointer"
            title={isExpanded ? "Collapse task" : "Expand task details"}
          >
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {task.canEditOrDelete !== false && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditNote(task);
                }}
                className="p-1 rounded-lg hover:bg-amber-100 text-stone-600 hover:text-amber-900 transition-colors cursor-pointer"
                title="Edit task"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              {onDeleteTask && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteTask(task.id);
                  }}
                  className="p-1 rounded-lg hover:bg-rose-100 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Main Title Row & Circle Checkbox */}
      <div className="flex items-start justify-between gap-3 my-1">
        <h4 className={`font-extrabold text-stone-900 text-sm sm:text-base leading-snug ${isCompleted ? 'line-through text-stone-400' : ''}`}>
          {task.title}
        </h4>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleTaskCompleted) {
              onToggleTaskCompleted(task.id);
            }
          }}
          className={`w-6 h-6 rounded-full border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer ${
            isCompleted
              ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
              : 'border-stone-400 hover:border-emerald-600 bg-white'
          }`}
          title={isCompleted ? "Mark active (To Do)" : "Mark completed"}
        >
          {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
        </button>
      </div>

      {/* Collapsed Tags */}
      {!isExpanded && (
        <div className="flex items-center gap-1.5 flex-wrap my-2">
          {tags.map((tag, idx) => (
            <span
              key={idx}
              className={`text-[10px] font-black px-2.5 py-1 rounded-xl text-white shadow-2xs flex items-center gap-1 ${
                idx % 2 === 0 ? 'bg-emerald-600' : 'bg-amber-700'
              }`}
            >
              🏷️ {tag}
            </span>
          ))}
        </div>
      )}

      {/* Expanded Details & Tags */}
      {isExpanded && (
        <div className="space-y-3 my-2 animate-fade-in" onClick={(e) => e.stopPropagation()}>
          <div className="bg-amber-50/60 border border-stone-200 rounded-xl p-3 border-l-4 border-l-amber-600 shadow-2xs">
            <p className="text-xs text-stone-700 font-medium italic leading-relaxed">
              • {task.contentRich ? task.contentRich.replace(/<[^>]*>/g, '') : task.title}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-black text-amber-900 uppercase tracking-wider flex items-center gap-1">
              🏷️ TAGS:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {tags.map((tag, idx) => (
                <span
                  key={idx}
                  className={`text-xs font-extrabold px-3 py-1 rounded-xl text-white shadow-2xs flex items-center gap-1 ${
                    idx % 2 === 0 ? 'bg-emerald-600' : 'bg-amber-700'
                  }`}
                >
                  🏷️ {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 mt-2">
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsStatusMenuOpen(!isStatusMenuOpen);
            }}
            className="bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-900 font-extrabold text-xs uppercase tracking-wider px-3 py-1 rounded-xl flex items-center gap-1 shadow-2xs cursor-pointer transition-colors"
          >
            <span>{displayStatus === 'Pending' ? 'TO DO' : displayStatus.toUpperCase()}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {isStatusMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 bottom-full mb-1 z-30 bg-white border border-stone-200 rounded-xl shadow-xl p-1 w-40 text-xs font-sans animate-fade-in"
            >
              <div className="text-[10px] font-black text-stone-400 uppercase tracking-wider px-2 py-1 border-b border-stone-100">
                SET STATUS
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onUpdateTaskStatus) onUpdateTaskStatus(task.id, 'Pending');
                  setIsStatusMenuOpen(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-amber-50 font-bold text-stone-800 flex items-center justify-between cursor-pointer"
              >
                <span>To Do</span>
                {(displayStatus === 'Pending' || displayStatus === 'To Do') && (
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onUpdateTaskStatus) onUpdateTaskStatus(task.id, 'InProgress');
                  setIsStatusMenuOpen(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-amber-50 font-bold text-stone-800 flex items-center justify-between cursor-pointer"
              >
                <span>In Progress</span>
                {displayStatus === 'InProgress' && (
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onUpdateTaskStatus) onUpdateTaskStatus(task.id, 'Review' as any);
                  setIsStatusMenuOpen(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-amber-50 font-bold text-stone-800 flex items-center justify-between cursor-pointer"
              >
                <span>Review</span>
                {displayStatus === 'Review' && (
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onUpdateTaskStatus) onUpdateTaskStatus(task.id, 'Completed');
                  setIsStatusMenuOpen(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-amber-50 font-bold text-stone-800 flex items-center justify-between cursor-pointer"
              >
                <span>Completed</span>
                {displayStatus === 'Completed' && (
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onUpdateTaskStatus) onUpdateTaskStatus(task.id, 'Pending');
                  setIsStatusMenuOpen(false);
                }}
                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-rose-50 font-bold text-rose-600 border-t border-stone-100 cursor-pointer mt-1"
              >
                Clear Status
              </button>
            </div>
          )}
        </div>

        <span className="bg-white border border-stone-200 text-stone-800 font-extrabold text-[11px] px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-2xs">
          🕒 {task.scheduledTimeSlot || 'Unscheduled'}
        </span>
      </div>
    </div>
  );
};

export const AddNewTaskCard: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  return (
    <div
      onClick={onClick}
      className="border-2 border-dashed border-amber-300 bg-stone-50/50 hover:bg-amber-50/60 rounded-2xl p-6 transition-all cursor-pointer text-center flex flex-col items-center justify-center space-y-2 min-h-[160px] shadow-2xs group"
    >
      <div className="w-12 h-12 rounded-full bg-[#8a4d1f] text-[#fdb913] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
        <Plus className="w-6 h-6 stroke-[3]" />
      </div>
      <h4 className="text-base font-extrabold text-stone-900">Add New Task</h4>
      <p className="text-xs text-stone-500 max-w-xs font-medium leading-relaxed">
        Click to pin a new task or drag &amp; drop task notes here to move them to the end of the schedule.
      </p>
    </div>
  );
};

export const SchedulerView: React.FC<SchedulerViewProps> = ({
  tasks = [],
  labels = [],
  onUpdateNoteSlot,
  onDuplicateTaskToSlot,
  onOpenNewNoteModal,
  onEditNote,
  onToggleTaskCompleted,
  onUpdateTaskStatus,
  onDeleteTask,
}) => {
  // View mode: 'month' (Calendar Grid), 'week' (7-day Columns), 'day' (Hourly Timeline)
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');

  // Filter bar state: 'ALL' | 'Pending' | 'InProgress' | 'Review' | 'Completed'
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Pending' | 'InProgress' | 'Review' | 'Completed'>('ALL');

  // Selected date for detailed view
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const todayDateObj = new Date();
  const todayYear = todayDateObj.getFullYear();
  const todayMonth = todayDateObj.getMonth();

  // Month navigation year & month state
  const currentDateObj = new Date(selectedDate + 'T00:00:00');
  const [currentYear, setCurrentYear] = useState(currentDateObj.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(currentDateObj.getMonth());

  // Unscheduled notes assignment state
  const [selectedUnscheduledNoteId, setSelectedUnscheduledNoteId] = useState<string | null>(null);

  // Duplicate Modal state for scheduling task to another slot
  const [duplicateModalTask, setDuplicateModalTask] = useState<StickyNoteTask | null>(null);
  const [duplicateTargetDate, setDuplicateTargetDate] = useState<string>(todayStr);
  const [duplicateTargetSlot, setDuplicateTargetSlot] = useState<string>('09:00 - 10:00');

  // Free time slot merging / extension state
  const [slotSpans, setSlotSpans] = useState<Record<string, number>>({});
  const [slotMinuteOffsets, setSlotMinuteOffsets] = useState<Record<string, number>>({});

  // Mouse drag-to-resize / merge slot state
  const [resizingSlotStartIdx, setResizingSlotStartIdx] = useState<number | null>(null);
  const [hoveredEndIdx, setHoveredEndIdx] = useState<number | null>(null);

  // Past slot warning banner state
  const [pastWarning, setPastWarning] = useState<string | null>(null);

  const showPastWarning = (msg: string) => {
    setPastWarning(msg);
    setTimeout(() => {
      setPastWarning((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  // Global mouse/pointer listener during active slot drag-merging
  useEffect(() => {
    if (resizingSlotStartIdx === null) return;

    const handlePointerUp = () => {
      if (resizingSlotStartIdx !== null && hoveredEndIdx !== null) {
        const minIdx = Math.min(resizingSlotStartIdx, hoveredEndIdx);
        const maxIdx = Math.max(resizingSlotStartIdx, hoveredEndIdx);
        const span = maxIdx - minIdx + 1;
        const startSlot = HOURS[minIdx];
        setSlotSpans((prev) => ({ ...prev, [startSlot]: span }));
      }
      setResizingSlotStartIdx(null);
      setHoveredEndIdx(null);
    };

    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [resizingSlotStartIdx, hoveredEndIdx]);

  // Day view drag and drop / shift state
  const [draggedSchedulerTaskId, setDraggedSchedulerTaskId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);

  // Month view drag and drop / side tab state
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);
  const [monthSideTab, setMonthSideTab] = useState<'agenda' | 'unscheduled'>('unscheduled');

  // Helper: calculate combined slot label
  const getExtendedSlotRange = (startIdx: number, spanHours: number, extraMinutes: number = 0) => {
    const startSlot = HOURS[startIdx];
    const startStr = startSlot.split(' - ')[0];
    const baseEndIdx = Math.min(startIdx + spanHours - 1, HOURS.length - 1);
    const baseEndStr = HOURS[baseEndIdx].split(' - ')[1];

    if (!extraMinutes) {
      return spanHours > 1 ? `${startStr} - ${baseEndStr}` : startSlot;
    }

    const parts = baseEndStr.trim().split(' ');
    const timePart = parts[0];
    const period = parts[1];
    let [h, m] = timePart.split(':').map(Number);
    if (period === 'PM' && h !== 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;

    let totalMinutes = h * 60 + m + extraMinutes;
    let newHours = Math.floor(totalMinutes / 60) % 24;
    let newMins = totalMinutes % 60;

    let newPeriod = newHours >= 12 ? 'PM' : 'AM';
    let displayHour = newHours % 12;
    if (displayHour === 0) displayHour = 12;

    const paddedHour = displayHour < 10 ? `0${displayHour}` : `${displayHour}`;
    const paddedMin = newMins < 10 ? `0${newMins}` : `${newMins}`;

    return `${startStr} - ${paddedHour}:${paddedMin} ${newPeriod}`;
  };

  // Helper: Move or swap task into target slot (or copy if forceCopy set)
  const handleMoveTaskSlot = (taskId: string, targetSlot: string, forceCopy: boolean = false) => {
    if (isTimeSlotInPast(selectedDate, targetSlot)) {
      showPastWarning('Cannot move tasks into past time slots. Please select a current or future time slot.');
      return;
    }

    const currentTask = tasks.find((t) => t.id === taskId);
    if (!currentTask) return;

    if (forceCopy && onDuplicateTaskToSlot) {
      onDuplicateTaskToSlot(currentTask, selectedDate, targetSlot);
      return;
    }

    const currentSlot = currentTask.scheduledTimeSlot;

    const existingTaskInTarget = tasks.find(
      (t) => t.id !== taskId && isTaskOnDate(t, selectedDate) && isTaskInSlot(t.scheduledTimeSlot, targetSlot)
    );

    if (existingTaskInTarget && currentSlot) {
      onUpdateNoteSlot(existingTaskInTarget.id, selectedDate, currentSlot);
    }

    onUpdateNoteSlot(taskId, selectedDate, targetSlot);
  };

  // Helper: Move task to a target date in Month or Week Calendar view (or copy if forceCopy set)
  const handleMoveTaskToDate = (taskId: string, targetDateStr: string, forceCopy: boolean = false) => {
    if (isDateInPast(targetDateStr)) {
      showPastWarning('Cannot move tasks to past dates. Please select today or a future date.');
      return;
    }

    const currentTask = tasks.find((t) => t.id === taskId);
    if (!currentTask) return;

    const timeSlotToUse = currentTask.scheduledTimeSlot || 'Unscheduled';

    if (forceCopy && onDuplicateTaskToSlot) {
      onDuplicateTaskToSlot(currentTask, targetDateStr, timeSlotToUse);
      return;
    }

    onUpdateNoteSlot(taskId, targetDateStr, timeSlotToUse);
  };

  // Navigate Year/Month for Month Calendar View
  const handleMonthShift = (delta: number) => {
    if (delta < 0 && (currentYear < todayYear || (currentYear === todayYear && currentMonth <= todayMonth))) {
      showPastWarning('Cannot view past months. Time scheduling is focused on today and future dates.');
      return;
    }
    let newM = currentMonth + delta;
    let newY = currentYear;
    if (newM < 0) {
      newM = 11;
      newY -= 1;
    } else if (newM > 11) {
      newM = 0;
      newY += 1;
    }
    setCurrentMonth(newM);
    setCurrentYear(newY);
  };

  // Shift Day in Day View
  const handleDayShift = (days: number) => {
    if (days < 0 && selectedDate <= todayStr) {
      showPastWarning('Cannot navigate to past dates. Scheduling is restricted to today and future dates.');
      return;
    }
    const cur = new Date(selectedDate + 'T00:00:00');
    cur.setDate(cur.getDate() + days);
    const updatedStr = cur.toISOString().split('T')[0];
    if (updatedStr < todayStr) return;
    setSelectedDate(updatedStr);
    setCurrentYear(cur.getFullYear());
    setCurrentMonth(cur.getMonth());
  };

  // Shift Week in Week View
  const handleWeekShift = (weeks: number) => {
    const cur = new Date(selectedDate + 'T00:00:00');
    cur.setDate(cur.getDate() + (weeks * 7));
    const updatedStr = cur.toISOString().split('T')[0];
    if (weeks < 0 && updatedStr < todayStr) {
      setSelectedDate(todayStr);
      showPastWarning('Cannot navigate to past weeks. Showing schedule from today onwards.');
      return;
    }
    setSelectedDate(updatedStr);
    setCurrentYear(cur.getFullYear());
    setCurrentMonth(cur.getMonth());
  };

  // Format header strings
  const monthYearLabel = new Date(currentYear, currentMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const formatHeaderDate = (dStr: string) => {
    const d = new Date(dStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Filter tasks by status filter
  const statusFilteredTasks = tasks.filter((t) => {
    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'Pending') return !t.completed && (t.status === 'Pending' || t.status === 'To Do' || !t.status);
    if (statusFilter === 'InProgress') return t.status === 'InProgress';
    if (statusFilter === 'Review') return t.status === 'Review';
    if (statusFilter === 'Completed') return t.completed || t.status === 'Completed';
    return true;
  });

  // Filter tasks for selected date
  const selectedDateTasks = statusFilteredTasks.filter(t => isTaskOnDate(t, selectedDate));

  // Unscheduled notes: Task is unscheduled if it has no date or date is empty/Unscheduled
  const unscheduledTasks = statusFilteredTasks.filter(t => !t.date || t.date === '' || t.date === 'Unscheduled');

  // Generate Month Grid Days
  const firstDayOfMonthIndex = new Date(currentYear, currentMonth, 1).getDay();
  const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  const monthGridCells = [];
  const totalSlots = Math.ceil((firstDayOfMonthIndex + daysInCurrentMonth) / 7) * 7;

  for (let i = 0; i < totalSlots; i++) {
    let cellYear = currentYear;
    let cellMonth = currentMonth;
    let cellDayNumber = 0;
    let isCurrentMonth = true;

    if (i < firstDayOfMonthIndex) {
      isCurrentMonth = false;
      cellDayNumber = daysInPrevMonth - (firstDayOfMonthIndex - 1 - i);
      cellMonth = currentMonth - 1;
      if (cellMonth < 0) {
        cellMonth = 11;
        cellYear -= 1;
      }
    } else if (i >= firstDayOfMonthIndex + daysInCurrentMonth) {
      isCurrentMonth = false;
      cellDayNumber = i - (firstDayOfMonthIndex + daysInCurrentMonth) + 1;
      cellMonth = currentMonth + 1;
      if (cellMonth > 11) {
        cellMonth = 0;
        cellYear += 1;
      }
    } else {
      cellDayNumber = i - firstDayOfMonthIndex + 1;
    }

    const monthStr = String(cellMonth + 1).padStart(2, '0');
    const dayStr = String(cellDayNumber).padStart(2, '0');
    const dateFormatted = `${cellYear}-${monthStr}-${dayStr}`;

    monthGridCells.push({
      dateStr: dateFormatted,
      dayNumber: cellDayNumber,
      isCurrentMonth,
      isToday: dateFormatted === todayStr,
      isSelected: dateFormatted === selectedDate,
    });
  }

  const getWeekDays = () => {
    const cur = new Date(selectedDate + 'T00:00:00');
    const dayOfWeek = cur.getDay();
    const startOfWeek = new Date(cur);
    startOfWeek.setDate(cur.getDate() - dayOfWeek);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const dStr = d.toISOString().split('T')[0];
      days.push({
        dateStr: dStr,
        dayName: WEEKDAYS[i],
        dayNumber: d.getDate(),
        isToday: dStr === todayStr,
        isSelected: dStr === selectedDate,
      });
    }
    return days;
  };

  const weekDays = getWeekDays();

  return (
    <div className="space-y-6 animate-fade-in flex-1 flex flex-col">
      {/* Top Banner & Control Bar */}
      <div className="bg-[#8a4d1f] rounded-2xl p-3 sm:p-4 text-white shadow-xl border-b-4 border-[#fdb913] flex items-center justify-center gap-4">
        {/* View Mode Switcher */}
        <div className="flex items-center bg-[#6e3d18] p-1 rounded-xl border border-amber-600/50 self-start sm:self-auto">
          <button
            onClick={() => setViewMode('month')}
            className={`flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
              viewMode === 'month' ? 'bg-[#fdb913] text-[#5e310f] shadow' : 'text-amber-200 hover:text-white'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Month</span>
          </button>

          <button
            onClick={() => setViewMode('week')}
            className={`flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
              viewMode === 'week' ? 'bg-[#fdb913] text-[#5e310f] shadow' : 'text-amber-200 hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Week</span>
          </button>

          <button
            onClick={() => setViewMode('day')}
            className={`flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
              viewMode === 'day' ? 'bg-[#fdb913] text-[#5e310f] shadow' : 'text-amber-200 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Day Slots</span>
          </button>
        </div>
      </div>



      {/* VIEW 1: MONTH CALENDAR GRID WITH SELECTED DAY SIDE AGENDA */}
      {viewMode === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 flex-1 min-h-[calc(100vh-210px)] sm:min-h-[740px]">
          {/* Main Month Grid */}
          <div className="lg:col-span-3 bg-white rounded-2xl p-3 sm:p-6 shadow-md border border-stone-200 space-y-3 sm:space-y-4 min-w-0 flex flex-col justify-between">
            {/* Month Navigation Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3 sm:pb-4 border-stone-200">
              <div className="flex items-center space-x-2 sm:space-x-3">
                {!(currentYear < todayYear || (currentYear === todayYear && currentMonth <= todayMonth)) && (
                  <button
                    onClick={() => handleMonthShift(-1)}
                    className="p-1.5 sm:p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 transition-colors border border-amber-200 cursor-pointer"
                    title="Previous Month"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                  </button>
                )}

                <h2 className="text-lg sm:text-2xl font-black text-stone-900 tracking-tight">
                  {monthYearLabel}
                </h2>

                <button
                  onClick={() => handleMonthShift(1)}
                  className="p-1.5 sm:p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 transition-colors border border-amber-200 cursor-pointer"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Quick Future Date Picker Input */}
              <div className="flex items-center space-x-1.5 bg-stone-50 border border-stone-300 p-1.5 sm:p-2 rounded-xl text-xs">
                <CalendarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-700 shrink-0" />
                <span className="font-bold text-stone-600 hidden sm:inline">Jump to Date:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      setSelectedDate(val);
                      const d = new Date(val + 'T00:00:00');
                      setCurrentYear(d.getFullYear());
                      setCurrentMonth(d.getMonth());
                    }
                  }}
                  className="bg-transparent text-xs font-extrabold text-stone-900 focus:outline-none cursor-pointer w-full sm:w-auto"
                />
              </div>
            </div>

            {/* Drag and drop helper banner */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-amber-900 text-xs font-bold flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center space-x-2">
                <GripVertical className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>Drag &amp; Drop Enabled:</strong> Drag tasks from the Unscheduled tray or between days to schedule them on any date!
                </span>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-0.5 sm:gap-1 text-center font-black text-[10px] sm:text-xs uppercase text-amber-900 bg-amber-50 py-1.5 sm:py-2.5 rounded-xl border border-amber-200">
              {WEEKDAYS.map((wd) => (
                <div key={wd}>
                  <span className="sm:hidden">{wd.slice(0, 3)}</span>
                  <span className="hidden sm:inline">{wd}</span>
                </div>
              ))}
            </div>

            {/* Month Day Cells Grid */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {monthGridCells.map((cell, idx) => {
                const cellTasks = tasks.filter(t => isTaskOnDate(t, cell.dateStr));
                const isHoveredDrop = dragOverDate === cell.dateStr && !isDateInPast(cell.dateStr);

                return (
                  <div
                    key={`${cell.dateStr}_${idx}`}
                    onClick={() => {
                      setSelectedDate(cell.dateStr);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (isDateInPast(cell.dateStr)) {
                        e.dataTransfer.dropEffect = 'none';
                        return;
                      }
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverDate !== cell.dateStr) setDragOverDate(cell.dateStr);
                    }}
                    onDragLeave={() => {
                      if (dragOverDate === cell.dateStr) setDragOverDate(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (isDateInPast(cell.dateStr)) {
                        showPastWarning('Tasks cannot be moved to past dates.');
                        return;
                      }
                      if (draggedSchedulerTaskId) {
                        handleMoveTaskToDate(draggedSchedulerTaskId, cell.dateStr);
                        setDraggedSchedulerTaskId(null);
                        setDragOverDate(null);
                      }
                    }}
                    className={`min-h-[64px] sm:min-h-[110px] md:min-h-[128px] lg:min-h-[136px] p-1 sm:p-2 rounded-lg sm:rounded-xl border sm:border-2 transition-all flex flex-col justify-between cursor-pointer group relative min-w-0 ${
                      isHoveredDrop
                        ? 'bg-amber-200/95 border-[#8a4d1f] shadow-lg ring-2 ring-amber-500 scale-[1.02] z-20'
                        : cell.isSelected
                        ? 'bg-amber-100/90 border-[#8a4d1f] shadow-md ring-2 ring-amber-500/80'
                        : cell.isToday
                        ? 'bg-yellow-50/90 border-amber-400'
                        : cell.isCurrentMonth
                        ? 'bg-stone-50 border-stone-200 hover:bg-amber-50/60 hover:border-amber-300'
                        : 'bg-stone-100/40 border-stone-200 text-stone-400'
                    }`}
                  >
                    {isHoveredDrop && (
                      <div className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 z-30 pointer-events-none">
                        <span className="text-xs sm:text-sm drop-shadow-xs" title="Drop task here">
                          📥
                        </span>
                      </div>
                    )}

                    {/* Top Cell Row */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] sm:text-sm font-black ${
                          cell.isToday
                            ? 'bg-[#8a4d1f] text-white px-1 sm:px-2 py-0.2 sm:py-0.5 rounded-full shadow-xs'
                            : cell.isSelected
                            ? 'text-[#8a4d1f] underline font-extrabold'
                            : cell.isCurrentMonth
                            ? 'text-stone-900'
                            : 'text-stone-400'
                        }`}
                      >
                        {cell.dayNumber}
                      </span>

                      {/* Quick Add Note Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDate(cell.dateStr);
                          if (isDateInPast(cell.dateStr)) {
                            showPastWarning('Cannot create notes for past dates. Please select today or a future date.');
                            return;
                          }
                          onOpenNewNoteModal(cell.dateStr);
                        }}
                        className={`opacity-0 group-hover:opacity-100 p-0.5 sm:p-1 rounded transition-opacity shadow-xs text-[9px] sm:text-[10px] cursor-pointer ${
                          isDateInPast(cell.dateStr)
                            ? 'bg-stone-300 text-stone-600'
                            : 'bg-amber-600 hover:bg-amber-700 text-white'
                        }`}
                        title={isDateInPast(cell.dateStr) ? 'Past date - note creation restricted' : `Schedule Sticky Note for ${cell.dateStr}`}
                      >
                        {isDateInPast(cell.dateStr) ? <Lock className="w-3 h-3 text-stone-600" /> : <Plus className="w-3 h-3 stroke-[2.5]" />}
                      </button>
                    </div>

                    {/* Cell Task List Chips */}
                    <div className="hidden sm:block space-y-1 my-1 overflow-hidden flex-1">
                      {cellTasks.slice(0, 2).map((t) => {
                        const dueInfo = getDueDateStatusInfo(t.date, t.completed);
                        return (
                          <div
                            key={t.id}
                            draggable={true}
                            onDragStart={(e) => {
                              e.stopPropagation();
                              e.dataTransfer.setData('text/plain', t.id);
                              setDraggedSchedulerTaskId(t.id);
                            }}
                            onDragEnd={(e) => {
                              e.stopPropagation();
                              setDraggedSchedulerTaskId(null);
                              setDragOverDate(null);
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDate(cell.dateStr);
                              onEditNote(t);
                            }}
                            className={`group/chip text-[10px] font-extrabold px-1.5 py-0.5 rounded border shadow-2xs cursor-grab active:cursor-grabbing flex items-center justify-between gap-1 ${dueInfo.badgeClass} hover:scale-[1.02] transition-transform`}
                            title={`${t.title} (${dueInfo.label})`}
                          >
                            <span className="truncate flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: dueInfo.dotColor }} />
                              {t.isRecurring && <span className="text-amber-800">🔁</span>}
                              <span>{t.title}</span>
                            </span>
                            <div className="hidden group-hover/chip:flex items-center space-x-0.5 shrink-0">
                              {onDuplicateTaskToSlot && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDuplicateModalTask(t);
                                    setDuplicateTargetDate(cell.dateStr);
                                    setDuplicateTargetSlot(t.scheduledTimeSlot || '09:00 - 10:00');
                                  }}
                                  className="p-0.5 hover:bg-amber-300 text-amber-950 rounded transition-colors"
                                  title="Schedule copy to another date/slot"
                                >
                                  <Copy className="w-2.5 h-2.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateNoteSlot(t.id, '', 'Unscheduled');
                                }}
                                className="p-0.5 hover:bg-stone-300 text-stone-700 rounded transition-colors"
                                title="Unschedule task"
                              >
                                <RotateCcw className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {cellTasks.length > 2 && (
                        <div className="text-[10px] font-black text-amber-900 bg-amber-200/90 px-1 py-0.5 rounded text-center border border-amber-300">
                          +{cellTasks.length - 2} more notes
                        </div>
                      )}
                    </div>

                    {/* Mobile View */}
                    <div className="sm:hidden my-0.5 flex flex-wrap items-center gap-0.5 overflow-hidden">
                      {cellTasks.length > 0 && (
                        <span className="text-[9px] font-extrabold bg-amber-200 text-amber-900 px-1 py-0.2 rounded leading-tight border border-amber-300/80">
                          {cellTasks.length} {cellTasks.length === 1 ? 'note' : 'notes'}
                        </span>
                      )}
                    </div>

                    {/* Bottom Cell Status Indicator */}
                    <div className="hidden sm:flex items-center justify-between text-[10px] font-bold text-stone-500">
                      {cellTasks.length > 0 && (
                        <span className="text-amber-900 font-extrabold bg-amber-100/70 px-1.5 py-0.2 rounded">
                          {cellTasks.length} note(s)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SIDE PANEL */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (draggedSchedulerTaskId) {
                onUpdateNoteSlot(draggedSchedulerTaskId, selectedDate, 'Unscheduled');
                setDraggedSchedulerTaskId(null);
                setDragOverDate(null);
              }
            }}
            className="lg:col-span-1 bg-white rounded-2xl p-4 sm:p-5 shadow-md border border-stone-200 flex flex-col justify-between space-y-4 min-w-0 h-full min-h-[580px] lg:min-h-[720px]"
          >
            <div className="space-y-3">
              {/* Tab Switcher: Unscheduled Tray vs Day Agenda */}
              <div className="flex bg-stone-100 p-1 rounded-xl border border-stone-300">
                <button
                  type="button"
                  onClick={() => setMonthSideTab('unscheduled')}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    monthSideTab === 'unscheduled'
                      ? 'bg-[#8a4d1f] text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <span>📌 Unscheduled</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    monthSideTab === 'unscheduled' ? 'bg-amber-400 text-amber-950' : 'bg-stone-200 text-stone-700'
                  }`}>
                    {unscheduledTasks.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMonthSideTab('agenda')}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    monthSideTab === 'agenda'
                      ? 'bg-[#8a4d1f] text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <span>📅 Day Agenda</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    monthSideTab === 'agenda' ? 'bg-amber-400 text-amber-950' : 'bg-stone-200 text-stone-700'
                  }`}>
                    {selectedDateTasks.length}
                  </span>
                </button>
              </div>

              {/* TAB 1: UNSCHEDULED TRAY */}
              {monthSideTab === 'unscheduled' && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b pb-2.5 border-stone-200">
                    <h3 className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-700" />
                      Unscheduled Tasks Tray
                    </h3>
                    <p className="text-[11px] text-stone-500 font-medium mt-1">
                      Drag any card below onto a day in the calendar grid, or click assign.
                    </p>
                  </div>

                  <div className="space-y-2.5 max-h-[580px] lg:max-h-[640px] overflow-y-auto pr-1">
                    {unscheduledTasks.length > 0 ? (
                      unscheduledTasks.map((t) => (
                        <div
                          key={t.id}
                          draggable={true}
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', t.id);
                            setDraggedSchedulerTaskId(t.id);
                          }}
                          onDragEnd={() => {
                            setDraggedSchedulerTaskId(null);
                            setDragOverDate(null);
                          }}
                          onClick={() => onEditNote(t)}
                          className={`p-3 rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing hover:shadow-md hover:scale-[1.01] ${getNoteColorBadgeClass(
                            t.noteColor
                          )}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-extrabold text-xs text-stone-950 leading-snug">
                              {t.title}
                            </span>
                            <span className="text-[10px] font-bold bg-amber-200/90 text-amber-900 px-1.5 py-0.5 rounded border border-amber-300">
                              Drag me 📅
                            </span>
                          </div>

                          {t.contentRich && (
                            <p className="text-[11px] text-stone-700 line-clamp-2 mt-1.5 font-serif border-t border-stone-300/40 pt-1">
                              {t.contentRich.replace(/<[^>]*>/g, '')}
                            </p>
                          )}

                          <div className="mt-2.5 pt-2 border-t border-stone-300/60 flex items-center justify-between gap-1">
                            <span className="text-[10px] text-stone-600 font-semibold">
                              Selected: {selectedDate}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveTaskToDate(t.id, selectedDate);
                              }}
                              className="bg-[#8a4d1f] hover:bg-[#6e3d18] text-white font-extrabold text-[10px] px-2 py-1 rounded-lg transition-colors cursor-pointer shadow-2xs"
                            >
                              Assign to {formatHeaderDate(selectedDate).split(',')[0]}
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10 bg-stone-50 rounded-xl border border-dashed border-stone-200 space-y-2 p-4">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                        <p className="text-xs font-bold text-stone-700">All Tasks Scheduled!</p>
                        <p className="text-[11px] text-stone-400">
                          Great job! No unscheduled notes waiting in the tray.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: DAY AGENDA */}
              {monthSideTab === 'agenda' && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b pb-3 border-stone-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-amber-900 tracking-wider flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-amber-700" />
                        Day Notes Agenda
                      </span>
                      <span className="text-xs font-black bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-200">
                        {selectedDateTasks.length}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-stone-900 mt-1">
                      {formatHeaderDate(selectedDate)}
                    </h3>
                  </div>

                  <button
                    onClick={() => {
                      if (isDateInPast(selectedDate)) {
                        showPastWarning('Goal setting and note creation is restricted to today and future dates.');
                        return;
                      }
                      onOpenNewNoteModal(selectedDate);
                    }}
                    className={`w-full font-black py-2.5 rounded-xl text-xs uppercase tracking-wider shadow flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                      isDateInPast(selectedDate)
                        ? 'bg-stone-300 text-stone-600 cursor-not-allowed'
                        : 'bg-[#fdb913] hover:bg-amber-400 text-[#5e310f]'
                    }`}
                  >
                    {isDateInPast(selectedDate) ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4 stroke-[3]" />}
                    <span>{isDateInPast(selectedDate) ? 'Past Date (Restricted)' : 'Add New Task'}</span>
                  </button>

                  <div className="space-y-3 max-h-[540px] lg:max-h-[600px] overflow-y-auto pr-1">
                    {selectedDateTasks.length > 0 ? (
                      selectedDateTasks.map((t) => (
                        <TaskCard
                          key={t.id}
                          task={t}
                          onEditNote={onEditNote}
                          onToggleTaskCompleted={onToggleTaskCompleted}
                          onUpdateTaskStatus={onUpdateTaskStatus}
                          onDeleteTask={onDeleteTask}
                          onUpdateNoteSlot={onUpdateNoteSlot}
                          draggable={true}
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', t.id);
                            setDraggedSchedulerTaskId(t.id);
                          }}
                          onDragEnd={() => {
                            setDraggedSchedulerTaskId(null);
                            setDragOverDate(null);
                          }}
                        />
                      ))
                    ) : (
                      <AddNewTaskCard onClick={() => onOpenNewNoteModal(selectedDate)} />
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setViewMode('day')}
              className="w-full bg-[#8a4d1f] hover:bg-[#6e3d18] text-white font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider shadow flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
            >
              <span>View Hourly Time Slots</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* VIEW 2: WEEK OVERVIEW */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="lg:col-span-3 bg-white rounded-2xl p-4 sm:p-6 shadow-md border border-stone-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-stone-200">
              <div className="flex items-center space-x-3">
                {weekDays[0]?.dateStr > todayStr && (
                  <button
                    onClick={() => handleWeekShift(-1)}
                    className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 transition-colors border border-amber-200 cursor-pointer"
                    title="Previous Week"
                  >
                    <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                  </button>
                )}

                <div>
                  <h2 className="text-lg sm:text-xl font-black text-stone-900">
                    Weekly Schedule Overview
                  </h2>
                  <p className="text-xs text-stone-500 font-bold">
                    {weekDays[0]?.dateStr} to {weekDays[6]?.dateStr}
                  </p>
                </div>

                <button
                  onClick={() => handleWeekShift(1)}
                  className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 transition-colors border border-amber-200 cursor-pointer"
                  title="Next Week"
                >
                  <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            </div>

            <p className="text-xs text-stone-500 font-medium">
              💡 <strong>Drag &amp; Drop:</strong> Drag any task card to a day column to schedule it, or drag to the <strong>Unscheduled Tray</strong> on the right to remove its date.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-2.5">
              {weekDays.map((day) => {
                const dayTasks = tasks.filter((t) => isTaskOnDate(t, day.dateStr));
                const isHovered = dragOverDate === day.dateStr;
                const isPast = isDateInPast(day.dateStr);

                return (
                  <div
                    key={day.dateStr}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (!isPast) {
                        e.dataTransfer.dropEffect = 'move';
                        setDragOverDate(day.dateStr);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverDate === day.dateStr) setDragOverDate(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggedSchedulerTaskId && !isPast) {
                        const isCopy = e.altKey || e.ctrlKey;
                        handleMoveTaskToDate(draggedSchedulerTaskId, day.dateStr, isCopy);
                        setDraggedSchedulerTaskId(null);
                        setDragOverDate(null);
                      }
                    }}
                    onClick={() => setSelectedDate(day.dateStr)}
                    className={`p-2.5 rounded-2xl border-2 transition-all flex flex-col justify-between cursor-pointer relative min-h-[220px] ${
                      isHovered
                        ? 'bg-amber-100 border-amber-600 ring-4 ring-amber-400/60 scale-[1.02] shadow-lg'
                        : day.isSelected
                        ? 'bg-amber-50 border-[#8a4d1f] ring-2 ring-amber-500/50'
                        : day.isToday
                        ? 'bg-yellow-50/90 border-amber-400'
                        : 'bg-stone-50 border-stone-200 hover:bg-amber-50/40'
                    }`}
                  >
                    {isHovered && (
                      <div className="absolute inset-0 bg-amber-500/10 rounded-2xl border-2 border-dashed border-amber-600 flex items-center justify-center pointer-events-none z-10">
                        <span className="bg-amber-600 text-white font-black text-[11px] px-2 py-1 rounded-lg shadow-md animate-bounce">
                          📥 Drop to Schedule ({day.dayName})
                        </span>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between border-b pb-1.5 border-stone-200 mb-2">
                        <div>
                          <span className="text-[11px] font-black uppercase text-amber-900 block leading-none">
                            {day.dayName}
                          </span>
                          <span className="text-base font-black text-stone-900 leading-none">
                            {day.dayNumber}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isPast) {
                              showPastWarning('Cannot create notes for past dates.');
                              return;
                            }
                            onOpenNewNoteModal(day.dateStr);
                          }}
                          className={`p-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                            isPast
                              ? 'bg-stone-300 text-stone-600 cursor-not-allowed'
                              : 'bg-amber-600 hover:bg-amber-700 text-white'
                          }`}
                          title={isPast ? 'Past date restricted' : 'Add Note to Day'}
                        >
                          {isPast ? <Lock className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      <div className="space-y-1.5 min-h-[120px]">
                        {dayTasks.map((t) => {
                          const dueInfo = getDueDateStatusInfo(t.date, t.completed);
                          return (
                            <div
                              key={t.id}
                              draggable={!isPast}
                              onDragStart={(e) => {
                                e.dataTransfer.setData('text/plain', t.id);
                                setDraggedSchedulerTaskId(t.id);
                              }}
                              onDragEnd={() => setDraggedSchedulerTaskId(null)}
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditNote(t);
                              }}
                              className={`p-2 rounded-xl border text-xs cursor-grab active:cursor-grabbing transition-all hover:shadow-md group/weekcard ${dueInfo.bgClass} ${dueInfo.borderClass}`}
                            >
                              <div className="font-extrabold text-stone-950 flex items-center justify-between gap-1">
                                <span className="truncate">{t.title}</span>
                                <span className={`text-[9px] px-1 py-0.2 rounded border font-black shrink-0 ${dueInfo.badgeClass}`}>
                                  {dueInfo.label}
                                </span>
                              </div>
                              {t.scheduledTimeSlot && (
                                <div className="text-[10px] text-stone-600 font-mono mt-0.5 truncate">
                                  ⏰ {t.scheduledTimeSlot}
                                </div>
                              )}

                              {/* Card hover action buttons */}
                              <div className="mt-1.5 pt-1 border-t border-stone-300/50 flex items-center justify-end space-x-1 opacity-90 sm:opacity-0 group-hover/weekcard:opacity-100 transition-opacity">
                                {onDuplicateTaskToSlot && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDuplicateModalTask(t);
                                      setDuplicateTargetDate(day.dateStr);
                                      setDuplicateTargetSlot(t.scheduledTimeSlot || '09:00 - 10:00');
                                    }}
                                    className="p-1 rounded bg-amber-100 hover:bg-amber-600 hover:text-white text-amber-900 transition-colors"
                                    title="Schedule copy in another slot"
                                  >
                                    <Copy className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onUpdateNoteSlot(t.id, '', 'Unscheduled');
                                  }}
                                  className="p-1 rounded bg-stone-200 hover:bg-amber-600 hover:text-white text-stone-700 transition-colors"
                                  title="Unschedule task (remove date)"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {dayTasks.length === 0 && (
                          <div className="text-center py-6 text-stone-400 text-[11px] font-medium italic">
                            No notes
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDate(day.dateStr);
                        setViewMode('day');
                      }}
                      className="w-full mt-2 py-1 bg-stone-200 hover:bg-amber-200 text-stone-800 font-bold rounded-lg text-[10px] text-center cursor-pointer transition-colors"
                    >
                      Hourly Slots →
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Week View Unscheduled Notes Sidebar */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (draggedSchedulerTaskId) {
                onUpdateNoteSlot(draggedSchedulerTaskId, '', 'Unscheduled');
                setDraggedSchedulerTaskId(null);
                setDragOverDate(null);
              }
            }}
            className="lg:col-span-1 bg-white rounded-2xl p-4 sm:p-5 shadow-md border border-stone-200 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between border-b pb-3 border-stone-200">
                <h3 className="font-black text-stone-900 text-sm uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  Unscheduled Notes
                </h3>
                <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                  {unscheduledTasks.length}
                </span>
              </div>

              <p className="text-xs text-stone-500 font-medium my-3">
                Drag cards onto any week column to schedule, or assign using the dropdown.
              </p>

              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {unscheduledTasks.map((t) => (
                  <div
                    key={t.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', t.id);
                      setDraggedSchedulerTaskId(t.id);
                    }}
                    onDragEnd={() => setDraggedSchedulerTaskId(null)}
                    onClick={() => onEditNote(t)}
                    className="p-3 rounded-xl border-2 bg-stone-50 border-stone-200 hover:bg-amber-50 hover:border-amber-300 transition-all cursor-grab active:cursor-grabbing group/unsched"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-stone-900 leading-tight truncate">
                        {t.title}
                      </span>
                      <span className="text-[10px] font-bold text-stone-400 group-hover/unsched:text-amber-800 shrink-0">
                        Drag to Day ↗
                      </span>
                    </div>
                    {t.contentRich && (
                      <p className="text-[11px] text-stone-600 line-clamp-1 mt-1 font-serif">
                        {t.contentRich.replace(/<[^>]*>/g, '')}
                      </p>
                    )}

                    <div className="mt-2 pt-2 border-t border-stone-200 flex items-center justify-between gap-1 text-[11px]">
                      <span className="text-stone-500 font-bold text-[10px]">Quick Assign:</span>
                      <select
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          const dateStr = e.target.value;
                          if (dateStr) {
                            onUpdateNoteSlot(t.id, dateStr, t.scheduledTimeSlot || 'Unscheduled');
                          }
                        }}
                        className="bg-white border border-stone-300 rounded px-1.5 py-0.5 text-[11px] font-extrabold text-amber-900 focus:outline-none cursor-pointer"
                        defaultValue=""
                      >
                        <option value="" disabled>Select Date ▾</option>
                        {weekDays.map((w) => (
                          <option key={w.dateStr} value={w.dateStr}>
                            {w.dayName} ({w.dateStr})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}

                {unscheduledTasks.length === 0 && (
                  <div className="text-center py-8 text-stone-400 text-xs font-bold italic">
                    All notes are scheduled!
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => onOpenNewNoteModal(selectedDate)}
              className="w-full bg-[#8a4d1f] hover:bg-[#6e3d18] text-white font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider shadow transition-all cursor-pointer"
            >
              + Add New Task
            </button>
          </div>
        </div>
      )}

      {/* VIEW 3: HOURLY DAY PLANNER SLOTS */}
      {viewMode === 'day' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-md border border-stone-200 space-y-4">
            {/* Day Slots Header & Date Navigation Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 border-stone-200">
              {/* Date Navigation & Titles */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center space-x-1.5 bg-stone-100 p-1.5 rounded-xl border border-stone-300 shadow-2xs">
                  <button
                    onClick={() => handleDayShift(-1)}
                    disabled={selectedDate <= todayStr}
                    className={`p-1.5 rounded-lg transition-all ${
                      selectedDate <= todayStr
                        ? 'text-stone-300 cursor-not-allowed'
                        : 'bg-white hover:bg-amber-100 text-amber-900 shadow-xs cursor-pointer'
                    }`}
                    title={selectedDate <= todayStr ? 'Past date navigation restricted' : 'Previous Day'}
                  >
                    <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  <button
                    onClick={() => handleDayShift(1)}
                    className="p-1.5 rounded-lg bg-white hover:bg-amber-100 text-amber-900 shadow-xs transition-all cursor-pointer"
                    title="Next Day"
                  >
                    <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>

                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-xl font-black text-stone-900">
                      Workday Hourly Schedule
                    </h2>
                    {selectedDate === todayStr ? (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-emerald-300">
                        Today
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-900 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-amber-300">
                        Future Day
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 font-bold mt-0.5 flex items-center gap-1">
                    <CalendarIcon className="w-3.5 h-3.5 text-amber-700 inline" />
                    {formatHeaderDate(selectedDate)}
                  </p>
                </div>
              </div>

              {/* Day Quick Presets, Date Picker & New Note Button */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Quick Presets */}
                <div className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-300 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(todayStr);
                      const d = new Date(todayStr + 'T00:00:00');
                      setCurrentYear(d.getFullYear());
                      setCurrentMonth(d.getMonth());
                    }}
                    className={`px-2.5 py-1 rounded-lg font-black transition-all cursor-pointer ${
                      selectedDate === todayStr ? 'bg-[#8a4d1f] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
                    }`}
                  >
                    Today
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const tom = new Date();
                      tom.setDate(tom.getDate() + 1);
                      const tomStr = tom.toISOString().split('T')[0];
                      setSelectedDate(tomStr);
                      setCurrentYear(tom.getFullYear());
                      setCurrentMonth(tom.getMonth());
                    }}
                    className={`px-2.5 py-1 rounded-lg font-black transition-all cursor-pointer ${
                      selectedDate > todayStr && selectedDate <= new Date(Date.now() + 86400000 * 1.5).toISOString().split('T')[0]
                        ? 'bg-[#8a4d1f] text-white shadow-xs'
                        : 'text-stone-700 hover:text-stone-950'
                    }`}
                  >
                    Tomorrow
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDayShift(7)}
                    className="px-2 py-1 rounded-lg font-bold text-stone-700 hover:text-amber-900 hover:bg-white transition-all cursor-pointer"
                    title="Jump 7 days ahead"
                  >
                    +7 Days
                  </button>
                </div>

                {/* Direct Future Date Picker Input */}
                <div className="flex items-center space-x-1 bg-amber-50 border border-amber-300 px-2.5 py-1 rounded-xl text-xs font-bold text-amber-950 shadow-2xs">
                  <CalendarIcon className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span className="hidden sm:inline">Jump:</span>
                  <input
                    type="date"
                    min={todayStr}
                    value={selectedDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val) {
                        setSelectedDate(val);
                        const d = new Date(val + 'T00:00:00');
                        setCurrentYear(d.getFullYear());
                        setCurrentMonth(d.getMonth());
                      }
                    }}
                    className="bg-transparent text-xs font-black text-amber-950 focus:outline-none cursor-pointer"
                  />
                </div>

                <button
                  onClick={() => {
                    if (isDateInPast(selectedDate)) {
                      showPastWarning('Cannot create notes for past dates. Please select today or a future date.');
                      return;
                    }
                    onOpenNewNoteModal(selectedDate);
                  }}
                  className="px-3.5 py-1.5 bg-[#fdb913] hover:bg-amber-400 text-[#5e310f] font-black rounded-xl text-xs uppercase shadow flex items-center space-x-1 cursor-pointer transition-all"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Add New Task</span>
                </button>
              </div>
            </div>

            {pastWarning && (
              <div className="bg-red-100 border-2 border-red-300 rounded-xl p-3 text-red-950 text-xs font-bold flex items-center space-x-2 shadow-sm animate-shake">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                <span>{pastWarning}</span>
              </div>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 text-xs font-bold flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center space-x-2">
                <GripVertical className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>Schedule for Future Days:</strong> Navigate using the Next Day arrow, Tomorrow button, or Date selector above. Assign unscheduled notes directly into any slot below.
                </span>
              </div>
            </div>

            <div className="divide-y divide-stone-200 select-none">
              {(() => {
                let skipUntilIndex = 0;
                const isDraggingMerge = resizingSlotStartIdx !== null;
                const minDragIdx = isDraggingMerge ? Math.min(resizingSlotStartIdx, hoveredEndIdx ?? resizingSlotStartIdx) : 0;
                const maxDragIdx = isDraggingMerge ? Math.max(resizingSlotStartIdx, hoveredEndIdx ?? resizingSlotStartIdx) : 0;
                const activeDragSpan = isDraggingMerge ? maxDragIdx - minDragIdx + 1 : 1;
                const activeDragLabel = isDraggingMerge ? getExtendedSlotRange(minDragIdx, activeDragSpan, 0) : '';

                return HOURS.map((slot, idx) => {
                  if (!isDraggingMerge && idx < skipUntilIndex) {
                    return null;
                  }

                  const span = slotSpans[slot] || 1;
                  const minuteOffset = slotMinuteOffsets[slot] || 0;

                  if (!isDraggingMerge && span > 1) {
                    skipUntilIndex = idx + span;
                  }

                  const extendedSlotLabel = getExtendedSlotRange(idx, span, minuteOffset);
                  const slotTasks = selectedDateTasks.filter((t) => isTaskInSlot(t.scheduledTimeSlot, extendedSlotLabel));
                  const isHovered = dragOverSlot === extendedSlotLabel;
                  const isInDragRange = isDraggingMerge && idx >= minDragIdx && idx <= maxDragIdx;
                  const isPastSlot = isTimeSlotInPast(selectedDate, extendedSlotLabel);

                  return (
                    <div
                      key={slot}
                      onMouseEnter={() => {
                        if (isDraggingMerge) {
                          setHoveredEndIdx(idx);
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (isPastSlot) {
                          e.dataTransfer.dropEffect = 'none';
                          return;
                        }
                        e.dataTransfer.dropEffect = 'move';
                        if (dragOverSlot !== extendedSlotLabel) setDragOverSlot(extendedSlotLabel);
                      }}
                      onDragLeave={() => {
                        if (dragOverSlot === extendedSlotLabel) setDragOverSlot(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (isPastSlot) {
                          showPastWarning('Tasks cannot be moved into past time slots.');
                          return;
                        }
                        if (draggedSchedulerTaskId) {
                          handleMoveTaskSlot(draggedSchedulerTaskId, extendedSlotLabel);
                          setDraggedSchedulerTaskId(null);
                          setDragOverSlot(null);
                        }
                      }}
                      className={`relative group/row py-3.5 flex flex-col md:flex-row md:items-center gap-3 p-3 rounded-2xl transition-all ${
                        isInDragRange
                          ? 'bg-amber-200/95 border-2 border-amber-600 shadow-xl ring-2 ring-amber-500 my-1 animate-pulse'
                          : isHovered
                          ? 'bg-amber-100/90 border-2 border-amber-500 shadow-md ring-2 ring-amber-400'
                          : isPastSlot
                          ? 'bg-stone-100/80 border border-stone-300 opacity-75'
                          : span > 1 || minuteOffset > 0
                          ? 'bg-amber-50/80 border-2 border-amber-300 my-1 shadow-2xs'
                          : 'hover:bg-stone-50/80'
                      }`}
                    >
                      <div className={`w-full md:w-60 flex-shrink-0 flex flex-col justify-center space-y-1.5 text-xs font-extrabold p-3 rounded-xl border shadow-2xs ${
                        isPastSlot ? 'bg-stone-200/70 border-stone-300 text-stone-700' : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-1.5">
                            <Clock className={`w-4 h-4 shrink-0 ${isPastSlot ? 'text-stone-500' : 'text-amber-700'}`} />
                            <span className="font-black text-xs tracking-tight text-stone-900">{extendedSlotLabel}</span>
                          </div>
                          {isPastSlot && (
                            <span className="flex items-center space-x-0.5 text-[10px] font-black uppercase text-stone-600 bg-stone-300 px-1.5 py-0.5 rounded border border-stone-400">
                              <Lock className="w-3 h-3 text-stone-600 mr-0.5" />
                              Past
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {isInDragRange && (
                            <span className="text-[10px] font-black uppercase text-amber-950 bg-amber-300 px-2 py-0.5 rounded border border-amber-400">
                              Merging {activeDragSpan} Slots ({activeDragLabel})
                            </span>
                          )}
                          {!isInDragRange && span > 1 && (
                            <span className="text-[10px] font-black uppercase text-amber-900 bg-amber-200/90 px-2 py-0.5 rounded border border-amber-300">
                              Merged {span} Hrs
                            </span>
                          )}
                          {minuteOffset > 0 && (
                            <span className="text-[10px] font-black uppercase text-amber-950 bg-amber-300 px-2 py-0.5 rounded border border-amber-400">
                              +{minuteOffset} mins
                            </span>
                          )}
                        </div>

                        {!isPastSlot && (
                          <div className="pt-1.5 border-t border-amber-200/80 flex flex-wrap items-center justify-between gap-1 text-[10px]">
                            <span className="text-amber-900 font-extrabold text-[10px] uppercase">Add Mins:</span>
                            <div className="flex items-center space-x-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSlotMinuteOffsets((prev) => ({
                                    ...prev,
                                    [slot]: (prev[slot] || 0) + 10,
                                  }));
                                }}
                                className="px-1.5 py-0.5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded border border-amber-700 shadow-2xs transition-colors cursor-pointer"
                                title="Add +10 minutes"
                              >
                                +10m
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSlotMinuteOffsets((prev) => ({
                                    ...prev,
                                    [slot]: Math.max(0, (prev[slot] || 0) - 10),
                                  }));
                                }}
                                className="px-1.5 py-0.5 bg-white hover:bg-stone-100 text-stone-800 font-black rounded border border-stone-300 transition-colors cursor-pointer"
                                title="Remove -10 minutes"
                              >
                                -10m
                              </button>
                              <input
                                type="number"
                                min="0"
                                max="240"
                                step="5"
                                placeholder="0m"
                                value={minuteOffset || ''}
                                onChange={(e) => {
                                  const val = Math.max(0, parseInt(e.target.value) || 0);
                                  setSlotMinuteOffsets((prev) => ({
                                    ...prev,
                                    [slot]: val,
                                  }));
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-14 px-1 py-0.5 text-[10px] font-black text-stone-900 bg-white border border-amber-300 rounded text-center focus:ring-1 focus:ring-amber-500"
                                title="Enter custom minute duration"
                              />
                              {minuteOffset > 0 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSlotMinuteOffsets((prev) => {
                                      const next = { ...prev };
                                      delete next[slot];
                                      return next;
                                    });
                                  }}
                                  className="px-1.5 py-0.5 bg-red-100 hover:bg-red-600 hover:text-white text-red-800 font-black rounded border border-red-300 transition-colors cursor-pointer"
                                  title="Reset minute additions"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 flex flex-wrap items-center gap-3 min-h-[52px]">
                        {slotTasks.length > 0 ? (
                          slotTasks.map((t) => (
                            <div key={t.id} className="w-full sm:w-80">
                              <TaskCard
                                task={t}
                                onEditNote={onEditNote}
                                onToggleTaskCompleted={onToggleTaskCompleted}
                                onUpdateTaskStatus={onUpdateTaskStatus}
                                onDeleteTask={onDeleteTask}
                                onUpdateNoteSlot={onUpdateNoteSlot}
                                draggable={!isPastSlot}
                                onDragStart={(e) => {
                                  if (isPastSlot) return;
                                  e.dataTransfer.setData('text/plain', t.id);
                                  setDraggedSchedulerTaskId(t.id);
                                }}
                                onDragEnd={() => {
                                  setDraggedSchedulerTaskId(null);
                                  setDragOverSlot(null);
                                }}
                              />
                            </div>
                          ))
                        ) : isPastSlot ? (
                          <div
                            onClick={() => showPastWarning('Tasks cannot be created or scheduled for past time slots.')}
                            className="flex-1 border border-stone-300 bg-stone-100/60 rounded-xl p-3 text-stone-500 text-xs font-bold flex items-center justify-between cursor-not-allowed opacity-80"
                          >
                            <span className="flex items-center space-x-2">
                              <Lock className="w-4 h-4 text-stone-400 shrink-0" />
                              <span>Past Time Slot ({extendedSlotLabel}) — Creation Disabled</span>
                            </span>
                            <span className="text-[10px] bg-stone-200 text-stone-600 font-extrabold px-2 py-0.5 rounded border border-stone-300">
                              Locked
                            </span>
                          </div>
                        ) : (
                          <div
                            onClick={() => onOpenNewNoteModal(selectedDate, extendedSlotLabel)}
                            className="flex-1 border-2 border-dashed border-stone-300 hover:border-amber-500 hover:bg-amber-50/70 rounded-xl p-3 text-stone-600 hover:text-stone-900 text-xs font-medium flex flex-wrap items-center justify-between gap-2 cursor-pointer transition-all group shadow-2xs"
                            title={`Click to schedule task for ${extendedSlotLabel}`}
                          >
                            <span className="flex items-center space-x-2 font-extrabold group-hover:text-amber-900">
                              <Plus className="w-4 h-4 text-amber-600 group-hover:scale-125 transition-transform stroke-[2.5]" />
                              <span>Free Slot ({extendedSlotLabel}) — Click to add or pick task</span>
                            </span>

                            <div className="flex flex-wrap items-center gap-2">
                              {/* Quick Unscheduled Task Direct Assignment Dropdown */}
                              {unscheduledTasks.length > 0 && (
                                <select
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    const taskId = e.target.value;
                                    if (taskId) {
                                      onUpdateNoteSlot(taskId, selectedDate, extendedSlotLabel);
                                      setSelectedUnscheduledNoteId(null);
                                    }
                                  }}
                                  className="bg-white border-2 border-amber-400 text-amber-950 font-extrabold text-xs px-2.5 py-1 rounded-lg hover:border-amber-600 transition-colors cursor-pointer shadow-2xs"
                                  defaultValue=""
                                >
                                  <option value="" disabled>
                                    + Assign Unscheduled Task ({unscheduledTasks.length})
                                  </option>
                                  {unscheduledTasks.map((u) => (
                                    <option key={u.id} value={u.id}>
                                      📌 {u.title}
                                    </option>
                                  ))}
                                </select>
                              )}

                              {span > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSlotSpans((prev) => ({
                                      ...prev,
                                      [slot]: Math.max((prev[slot] || 1) - 1, 1),
                                    }));
                                  }}
                                  className="bg-stone-200 hover:bg-stone-300 text-stone-800 font-black px-2 py-1 rounded-lg text-[11px] border border-stone-300 transition-all flex items-center space-x-1 cursor-pointer"
                                  title="Shrink slot back"
                                >
                                  <Minimize2 className="w-3 h-3" />
                                  <span>- Shrink</span>
                                </button>
                              )}

                              {selectedUnscheduledNoteId && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onUpdateNoteSlot(selectedUnscheduledNoteId, selectedDate, extendedSlotLabel);
                                    setSelectedUnscheduledNoteId(null);
                                  }}
                                  className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold px-3 py-1 rounded-lg text-xs shadow-sm cursor-pointer animate-pulse"
                                >
                                  Assign Selected Note
                                </button>
                              )}

                              <span className="text-[11px] bg-amber-200/90 text-amber-950 font-black px-2.5 py-1 rounded-lg border border-amber-300 group-hover:bg-amber-500 group-hover:text-white transition-all shadow-xs">
                                + Add New Task
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {idx < HOURS.length - 1 && !isPastSlot && (
                        <div
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            setResizingSlotStartIdx(idx);
                            setHoveredEndIdx(idx);
                          }}
                          className="absolute bottom-0 left-0 right-0 h-3.5 cursor-ns-resize hover:bg-amber-500/40 rounded-b flex items-center justify-center group/resize transition-colors z-10"
                          title="Press mouse down & drag down across lower rows to merge slots"
                        >
                          <div className="w-16 h-1.5 bg-amber-400 rounded-full group-hover/resize:bg-amber-600 group-hover/resize:w-28 transition-all shadow-xs opacity-0 group-hover/row:opacity-100" />
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>
          </div>

          {/* Unscheduled Notes Sidebar Panel */}
          <div 
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (draggedSchedulerTaskId) {
                onUpdateNoteSlot(draggedSchedulerTaskId, '', 'Unscheduled');
                setDraggedSchedulerTaskId(null);
                setDragOverSlot(null);
              }
            }}
            className="bg-white rounded-2xl p-5 shadow-md border border-stone-200 space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between border-b pb-3 border-stone-200">
                <h3 className="font-black text-stone-900 text-sm uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  Unscheduled Notes
                </h3>
                <span className="text-xs font-bold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full">
                  {unscheduledTasks.length}
                </span>
              </div>

              <p className="text-xs text-stone-500 font-medium my-3">
                Drag and drop onto a slot, pick a target slot from the dropdown below, or click to assign on <strong>{selectedDate}</strong>.
              </p>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {unscheduledTasks.map((t) => {
                  const isSelected = selectedUnscheduledNoteId === t.id;
                  const dueInfo = getDueDateStatusInfo(t.date, t.completed);
                  return (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', t.id);
                        setDraggedSchedulerTaskId(t.id);
                      }}
                      onDragEnd={() => setDraggedSchedulerTaskId(null)}
                      onClick={() => setSelectedUnscheduledNoteId(isSelected ? null : t.id)}
                      className={`p-3 rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing ${
                        isSelected
                          ? 'bg-amber-100 border-amber-600 shadow-md ring-2 ring-amber-500'
                          : `${dueInfo.bgClass} ${dueInfo.borderClass} hover:shadow-xs`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="font-extrabold text-xs text-stone-900 leading-tight">
                            {t.title}
                          </span>
                          <span className={`text-[9px] font-black px-1 py-0.2 rounded border ${dueInfo.badgeClass}`}>
                            {dueInfo.label}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          {onDuplicateTaskToSlot && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDuplicateModalTask(t);
                                setDuplicateTargetDate(selectedDate);
                                setDuplicateTargetSlot('09:00 - 10:00');
                              }}
                              className="p-1 rounded hover:bg-amber-200 text-stone-600 transition-colors"
                              title="Schedule copy to another slot"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {isSelected ? (
                            <span className="text-xs font-bold text-amber-800 bg-amber-200 px-1.5 py-0.5 rounded">
                              Selected
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-stone-400">
                              Drag to Slot
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-stone-600 line-clamp-1 mt-1 font-serif">
                        {t.contentRich ? t.contentRich.replace(/<[^>]*>/g, '') : ''}
                      </p>

                      {/* Direct Slot Assignment Select on Unscheduled Card */}
                      <div className="mt-2.5 pt-2 border-t border-stone-200/80 flex items-center justify-between gap-1 text-[11px]">
                        <span className="text-stone-500 font-bold text-[10px] tracking-wider uppercase">SELECT STREAM:</span>
                        <select
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const timeSlot = e.target.value;
                            if (timeSlot) {
                              onUpdateNoteSlot(t.id, selectedDate, timeSlot);
                              setSelectedUnscheduledNoteId(null);
                            }
                          }}
                          className="bg-white border border-stone-300 rounded px-1.5 py-0.5 text-[11px] font-extrabold text-amber-900 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                          defaultValue=""
                        >
                          <option value="" disabled>SELECT STREAM ▾</option>
                          {HOURS.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}

                {unscheduledTasks.length === 0 && (
                  <div className="text-center py-8 text-stone-400 text-xs font-bold">
                    All sticky notes are scheduled!
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => onOpenNewNoteModal(selectedDate)}
              className="w-full bg-[#8a4d1f] hover:bg-[#6e3d18] text-white font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider shadow transition-all cursor-pointer"
            >
              + Add New Task
            </button>
          </div>
        </div>
      )}

      {/* MULTI-SLOT DUPLICATE MODAL */}
      {duplicateModalTask && (
        <div
          className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDuplicateModalTask(null);
          }}
        >
          <div className="bg-white rounded-2xl p-5 sm:p-6 max-w-md w-full my-auto shadow-2xl border border-stone-200 space-y-4 max-h-[90vh] overflow-y-auto relative">
            <div className="flex items-center justify-between border-b pb-3 border-stone-200 sticky top-0 bg-white z-10">
              <div className="flex items-center space-x-2">
                <Copy className="w-5 h-5 text-amber-700" />
                <h3 className="text-base font-black text-stone-900">
                  Schedule Copy to Another Slot
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDuplicateModalTask(null)}
                className="text-stone-400 hover:text-stone-700 p-1 rounded-lg text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1">
              <div className="text-xs font-black text-amber-950">
                Task: {duplicateModalTask.title}
              </div>
              {duplicateModalTask.contentRich && (
                <div className="text-[11px] text-stone-600 line-clamp-2 font-serif">
                  {duplicateModalTask.contentRich.replace(/<[^>]*>/g, '')}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-stone-700 mb-1">
                  Target Date
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="date"
                    min={todayStr}
                    value={duplicateTargetDate}
                    onChange={(e) => setDuplicateTargetDate(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setDuplicateTargetDate(todayStr)}
                    className="px-2.5 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Today
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-stone-700 mb-1">
                  Target Time Slot
                </label>
                <select
                  value={duplicateTargetSlot}
                  onChange={(e) => setDuplicateTargetSlot(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                >
                  <option value="Unscheduled">📌 Unscheduled Slot</option>
                  {HOURS.map((h) => (
                    <option key={h} value={h}>
                      ⏰ {h}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setDuplicateModalTask(null)}
                className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl text-xs font-extrabold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDuplicateTaskToSlot && duplicateModalTask) {
                    onDuplicateTaskToSlot(duplicateModalTask, duplicateTargetDate, duplicateTargetSlot);
                  }
                  setDuplicateModalTask(null);
                }}
                className="px-4 py-2 bg-[#8a4d1f] hover:bg-[#6e3d18] text-white rounded-xl text-xs font-black cursor-pointer shadow-md flex items-center space-x-1.5"
              >
                <Copy className="w-4 h-4" />
                <span>Add Schedule Instance</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
