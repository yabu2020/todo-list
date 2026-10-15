/**
 * Date utility helpers for Calendar Scheduler View
 */

export const isDateInPast = (dateStr: string): boolean => {
  if (!dateStr || dateStr === '' || dateStr === 'Unscheduled') return false;
  const todayStr = new Date().toISOString().split('T')[0];
  return dateStr < todayStr;
};

export const isTimeSlotInPast = (dateStr: string, timeSlot: string): boolean => {
  if (!dateStr || dateStr === '' || dateStr === 'Unscheduled') return false;
  const todayStr = new Date().toISOString().split('T')[0];
  if (dateStr < todayStr) return true;
  if (dateStr > todayStr) return false;

  // If date is today, check current hour/minute against slot end
  try {
    const parts = timeSlot.split('-').map(s => s.trim());
    const endStr = parts[1] || parts[0];
    if (endStr) {
      const timeParts = endStr.split(':').map(Number);
      const endHour = timeParts[0] || 0;
      const endMin = timeParts[1] || 0;

      const now = new Date();
      const currentMinTotal = now.getHours() * 60 + now.getMinutes();
      const slotEndMinTotal = endHour * 60 + endMin;

      return currentMinTotal > slotEndMinTotal;
    }
  } catch {
    // fallback
  }

  return false;
};

export const getDueDateStatusInfo = (dateStr: string, completed?: boolean) => {
  if (completed) {
    return {
      label: 'Completed',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      bgClass: 'bg-emerald-50/80',
      borderClass: 'border-emerald-200',
      textColor: 'text-emerald-950',
      dotColor: '#10B981',
    };
  }

  const todayStr = new Date().toISOString().split('T')[0];

  if (!dateStr || dateStr === '' || dateStr === 'Unscheduled') {
    return {
      label: 'Flexible',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
      bgClass: 'bg-slate-50',
      borderClass: 'border-slate-200',
      textColor: 'text-slate-800',
      dotColor: '#64748B',
    };
  }

  if (dateStr < todayStr) {
    return {
      label: 'Overdue',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
      bgClass: 'bg-rose-50/80',
      borderClass: 'border-rose-200',
      textColor: 'text-rose-950',
      dotColor: '#F43F5E',
    };
  }

  if (dateStr === todayStr) {
    return {
      label: 'Due Today',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
      bgClass: 'bg-amber-50/80',
      borderClass: 'border-amber-300',
      textColor: 'text-amber-950',
      dotColor: '#F59E0B',
    };
  }

  return {
    label: 'Upcoming',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
    bgClass: 'bg-sky-50/80',
    borderClass: 'border-sky-200',
    textColor: 'text-sky-950',
    dotColor: '#0EA5E9',
  };
};
