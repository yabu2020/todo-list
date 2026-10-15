import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Clock,
  Calendar,
  RefreshCw,
  Building2,
  UserCheck,
  ShieldAlert,
  Layers,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    hasPermission,
    roles,
    currentEmployee,
    isSidebarCollapsed,
    toggleSidebarCollapsed,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  } = useApp();

  const currentRole = roles.find(r => r.RoleId === currentEmployee.RoleId);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true, badge: 'Analytics' },
    { id: 'daily-todos', label: 'Daily Todos', icon: Clock, show: true, badge: 'Operations' },
    { id: 'calendar', label: 'Calendar Schedule', icon: Calendar, show: true, badge: 'Schedule' },
    { id: 'recurring', label: 'Recurring Templates', icon: RefreshCw, show: true, badge: 'Routines' },
    {
      id: 'org-hierarchy',
      label: 'Org Structure',
      icon: Building2,
      show: hasPermission('MANAGE_ORG'),
      badge: 'Units',
    },
    {
      id: 'employees',
      label: 'Employees',
      icon: UserCheck,
      show: hasPermission('MANAGE_EMPLOYEE') || (hasPermission('VIEW_EMPLOYEE') && currentRole?.Name !== 'Employee'),
      badge: 'Staff',
    },
    {
      id: 'roles',
      label: 'Admin & Permissions',
      icon: ShieldAlert,
      show: hasPermission('MANAGE_USER'),
      badge: 'Security',
    },
    {
      id: 'audit',
      label: 'Audit Logs',
      icon: Layers,
      show: hasPermission('VIEW_AUDIT'),
      badge: 'Traceability',
    },
  ].filter(item => item.show);

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* Main Left-Edge Fixed Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 z-50 bg-[#8A4D1F] text-white border-r border-[#723E18] flex flex-col justify-between shadow-2xl transition-all duration-300 ease-in-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${isSidebarCollapsed ? 'md:w-16' : 'md:w-64'} w-64`}
      >
        {/* Sidebar Brand Header & Collapse Controls */}
        <div className="bg-[#5D3213] p-3 border-b border-amber-900/60 flex items-center justify-between gap-2 h-16">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-[#FDB913] text-[#8A4D1F] font-black flex items-center justify-center text-sm shadow-xs border border-amber-300 shrink-0">
              NIB
            </div>
            {(!isSidebarCollapsed || isMobileMenuOpen) && (
              <div className="min-w-0">
                <div className="text-xs font-bold text-white tracking-tight leading-tight truncate">
                  NIB TO-DO
                </div>
                <div className="text-[10px] text-amber-200/90 font-medium truncate">
                  Task Management
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Desktop Collapse Toggle */}
            <button
              onClick={toggleSidebarCollapsed}
              className="hidden md:flex p-1.5 rounded-lg bg-[#723E18] text-amber-200 hover:text-white hover:bg-[#8A4D1F] transition-colors border border-amber-900/50"
              title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="w-4 h-4 text-[#FDB913]" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-[#FDB913]" />
              )}
            </button>

            {/* Mobile Close Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden p-1.5 rounded-lg bg-[#723E18] text-amber-200 hover:text-white hover:bg-[#8A4D1F] transition-colors border border-amber-900/50"
              title="Close Mobile Navigation"
            >
              <X className="w-4 h-4 text-[#FDB913]" />
            </button>
          </div>
        </div>

        {/* Navigation Item List */}
        <nav className="p-2 space-y-1.5 overflow-y-auto flex-1 text-xs py-3">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold transition-all group relative ${
                  isActive
                    ? 'bg-[#FDB913] text-[#1C1917] font-extrabold shadow-md'
                    : 'text-amber-100/90 hover:bg-[#723E18] hover:text-white'
                }`}
                title={isSidebarCollapsed && !isMobileMenuOpen ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-[#1C1917]' : 'text-amber-200/80 group-hover:text-[#FDB913]'
                  }`}
                />

                {(!isSidebarCollapsed || isMobileMenuOpen) && (
                  <div className="flex items-center justify-between w-full min-w-0">
                    <span className="truncate">{item.label}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                        isActive
                          ? 'bg-[#1C1917] text-[#FDB913]'
                          : 'bg-[#5D3213] text-amber-200/80 border border-amber-900/40'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                )}

                {/* Floating Tooltip when Collapsed on Desktop */}
                {isSidebarCollapsed && !isMobileMenuOpen && (
                  <div className="absolute left-full ml-2 px-2.5 py-1 bg-slate-900 text-white text-[11px] font-semibold rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 border border-slate-700">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Info */}
        {(!isSidebarCollapsed || isMobileMenuOpen) && (
          <div className="p-3 border-t border-amber-900/60 bg-[#5D3213] text-amber-200/90 text-[10px]">
            <div className="text-[10px] text-amber-100/90 font-medium">
              {currentRole?.Name} • {currentEmployee.FullName}
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
