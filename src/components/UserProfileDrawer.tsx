import React from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  User,
  Building2,
  Briefcase,
  Mail,
  Phone,
  UserCheck,
  Shield,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Layers,
  Bell,
  Send,
  LogOut,
} from 'lucide-react';

interface UserProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileDrawer: React.FC<UserProfileDrawerProps> = ({ isOpen, onClose }) => {
  const {
    currentEmployee,
    employees,
    roles,
    companies,
    divisions,
    departments,
    setCurrentEmployeeId,
    resetToDefaults,
    getDirectManager,
    autoOutlookNotifEnabled,
    setAutoOutlookNotifEnabled,
    logout,
  } = useApp();

  if (!isOpen) return null;

  const currentRole = roles.find(r => r.RoleId === currentEmployee.RoleId);
  const currentCompany = companies.find(c => c.CompanyId === currentEmployee.CompanyId);
  const currentDivision = divisions.find(d => d.DivisionId === currentEmployee.DivisionId);
  const currentDepartment = departments.find(d => d.DepartmentId === currentEmployee.DepartmentId);
  const directManager = getDirectManager(currentEmployee.EmployeeId);
  const directManagerRole = directManager ? roles.find(r => r.RoleId === directManager.RoleId) : null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 transition-opacity"
      />

      {/* Slide-over Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-white shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200 border-l border-slate-200">
        {/* Drawer Header */}
        <div className="bg-[#8A4D1F] text-white p-4 flex items-center justify-between border-b border-amber-900/40">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#FDB913] text-[#8A4D1F] font-black flex items-center justify-center text-base shadow-xs border border-amber-300">
              {currentEmployee.FullName.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-sm text-white leading-tight">
                {currentEmployee.FullName}
              </h3>
              <p className="text-xs text-amber-200/90 font-medium">{currentRole?.Name}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#723E18] text-amber-200 hover:text-white hover:bg-[#5D3213] transition-colors border border-amber-900/50"
            title="Close Drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-4 space-y-5 flex-1 text-xs">
          {/* Staff ID & Contact Info */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Staff Profile Details
            </div>

            <div className="space-y-1.5 text-slate-700 font-medium">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Employee ID:</span>
                <span className="font-mono font-bold text-slate-900 bg-slate-200/70 px-2 py-0.5 rounded text-[11px]">
                  {currentEmployee.EmployeeNo}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#8A4D1F]" /> Email:
                </span>
                <span className="font-mono text-slate-800 text-[11px] truncate max-w-[170px]">
                  {currentEmployee.Email}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#8A4D1F]" /> Extension:
                </span>
                <span className="font-mono text-slate-800 text-[11px]">
                  {currentEmployee.Phone}
                </span>
              </div>
            </div>
          </div>

          {/* Outlook Notification Integration Option */}
          <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-[10px] uppercase font-bold text-[#0078D4] tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#0078D4]" />
                Outlook Email Auto-Dispatch
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                autoOutlookNotifEnabled ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-slate-200 text-slate-700'
              }`}>
                {autoOutlookNotifEnabled ? 'Allowed / Active' : 'Disabled'}
              </span>
            </div>

            <p className="text-[11px] text-slate-600">
              When enabled, any overdue tasks or expiring deadline alerts automatically send an email dispatch to your Outlook inbox.
            </p>

            <label className="flex items-center justify-between pt-1 cursor-pointer select-none">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-[#0078D4]" />
                Auto-Send Bell Alerts to Outlook
              </span>
              <input
                type="checkbox"
                checked={autoOutlookNotifEnabled}
                onChange={e => setAutoOutlookNotifEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-[#0078D4] focus:ring-[#0078D4] cursor-pointer"
              />
            </label>
          </div>

          {/* Reporting Manager */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#8A4D1F]" />
              Direct Manager & Supervisor
            </div>

            {directManager ? (
              <div className="flex items-center gap-2.5 pt-1">
                <div className="w-8 h-8 rounded-full bg-[#8A4D1F] text-amber-200 font-bold flex items-center justify-center text-xs">
                  {directManager.FullName.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-slate-900">{directManager.FullName}</div>
                  <div className="text-[10px] text-slate-500">
                    {directManagerRole?.Name} • {directManager.Email}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-slate-500 text-xs italic">
                Direct Supervisor: Head Office Executive / Top Manager
              </p>
            )}
          </div>

          {/* Persona Switcher (Simulate Login) */}
          <div className="space-y-2">
            <div className="text-[10px] uppercase font-bold text-amber-900 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200/80 tracking-wider flex items-center justify-between">
              <span>🛠️ Quick Account Switcher (Dev Mode)</span>
              <span className="text-[9px] bg-amber-200/80 text-amber-950 px-1.5 py-0.5 rounded font-mono font-bold">
                {employees.length} Accounts
              </span>
            </div>

            <div className="max-h-52 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white">
              {employees.map(emp => {
                const r = roles.find(role => role.RoleId === emp.RoleId);
                const comp = companies.find(c => c.CompanyId === emp.CompanyId);
                const isSelected = emp.EmployeeId === currentEmployee.EmployeeId;

                return (
                  <button
                    key={emp.EmployeeId}
                    onClick={() => {
                      setCurrentEmployeeId(emp.EmployeeId);
                      onClose();
                    }}
                    className={`w-full text-left p-2.5 flex items-center justify-between hover:bg-amber-50/60 transition-colors ${
                      isSelected ? 'bg-amber-50 font-bold text-[#8A4D1F]' : 'text-slate-700'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-medium text-xs truncate">{emp.FullName}</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {r?.Name} • {comp?.CoCode}
                      </div>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-[#8A4D1F] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
          <button
            onClick={() => {
              logout();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of Portal</span>
          </button>

          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all system data to initial defaults?')) {
                resetToDefaults();
                onClose();
              }
            }}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-xl font-bold text-xs transition-colors shadow-2xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset System Data</span>
          </button>
        </div>
      </div>
    </>
  );
};
