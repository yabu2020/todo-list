import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DailyTodoView } from './components/DailyTodoView';
import { CalendarView } from './components/CalendarView';
import { RecurringTodoView } from './components/RecurringTodoView';
import { OrgHierarchyView } from './components/OrgHierarchyView';
import { EmployeeDirectoryView } from './components/EmployeeDirectoryView';
import { RolesPermissionsView } from './components/RolesPermissionsView';
import { AuditLogView } from './components/AuditLogView';
import { DashboardView } from './components/DashboardView';
import { UserDetailModal } from './components/UserDetailModal';
import { LoginPage } from './components/LoginPage';

const AppContent: React.FC = () => {
  const { activeTab, selectedEmployeeIdForModal, setSelectedEmployeeIdForModal, isSidebarCollapsed } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-[#FDB913] selection:text-[#1C1917] flex flex-col justify-between">
      {/* Fixed Left Sidebar */}
      <Sidebar />

      {/* Main Content Wrapper (shifted dynamically on desktop based on sidebar collapsed state) */}
      <div
        className={`flex-1 flex flex-col justify-between transition-all duration-300 ${
          isSidebarCollapsed ? 'md:ml-16' : 'md:ml-64'
        } ml-0`}
      >
        <div>
          <Header />
          <main className="max-w-7xl mx-auto py-3 sm:py-6 px-3 sm:px-6">
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'daily-todos' && <DailyTodoView />}
            {activeTab === 'calendar' && <CalendarView />}
            {activeTab === 'recurring' && <RecurringTodoView />}
            {activeTab === 'org-hierarchy' && <OrgHierarchyView />}
            {activeTab === 'employees' && <EmployeeDirectoryView />}
            {activeTab === 'roles' && <RolesPermissionsView />}
            {activeTab === 'audit' && <AuditLogView />}

            {selectedEmployeeIdForModal && (
              <UserDetailModal
                employeeId={selectedEmployeeIdForModal}
                onClose={() => setSelectedEmployeeIdForModal(null)}
              />
            )}
          </main>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white py-4 mt-12 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#8A4D1F]">Nib International Bank S.C.</span>
              <span>• Task Management</span>
            </div>
            <div className="text-[11px] text-slate-400">
              CoCode Branch Hierarchy • Role Permissions • Automated Daily Generator
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

const MainAppRouter: React.FC = () => {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <AppContent />;
};

export default function App() {
  return (
    <AppProvider>
      <MainAppRouter />
    </AppProvider>
  );
}

