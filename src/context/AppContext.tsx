import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  Company,
  Division,
  Department,
  SubDivision,
  Role,
  Permission,
  RolePermission,
  Employee,
  OrganizationLeader,
  RecurringTodo,
  DailyTodo,
  DailyTodoStatus,
  AuditLog,
  AuditAction,
  PermissionName,
  TodoComment,
  CommentNotification,
  TodoAttachment,
  TaskType,
} from '../types';
import {
  initialCompanies,
  initialDivisions,
  initialDepartments,
  initialSubDivisions,
  initialRoles,
  initialPermissions,
  initialRolePermissions,
  initialEmployees,
  initialOrganizationLeaders,
  initialRecurringTodos,
  initialDailyTodos,
  initialAuditLogs,
  initialTodoComments,
  initialCommentNotifications,
  initialTodoAttachments,
} from '../mockData';

interface AppContextType {
  companies: Company[];
  divisions: Division[];
  departments: Department[];
  subDivisions: SubDivision[];
  roles: Role[];
  permissions: Permission[];
  rolePermissions: RolePermission[];
  employees: Employee[];
  organizationLeaders: OrganizationLeader[];
  leaderRoles: string[];
  recurringTodos: RecurringTodo[];
  dailyTodos: DailyTodo[];
  auditLogs: AuditLog[];
  todoComments: TodoComment[];
  commentNotifications: CommentNotification[];
  todoAttachments: TodoAttachment[];
  currentEmployee: Employee;
  selectedDate: string;
  activeTab: string;
  selectedEmployeeIdForModal: string | null;
  selectedTodoIdForModal: string | null;
  isSidebarCollapsed: boolean;
  isMobileMenuOpen: boolean;
  autoOutlookNotifEnabled: boolean;
  
  // Navigation & User Context
  setCurrentEmployeeId: (id: string) => void;
  setSelectedDate: (date: string) => void;
  setActiveTab: (tab: string) => void;
  setSelectedEmployeeIdForModal: (id: string | null) => void;
  setSelectedTodoIdForModal: (id: string | null) => void;
  openTaskDetailModal: (dailyTodoId: string) => void;
  markCommentNotifAsRead: (notifId: string) => void;
  markAllCommentNotifsAsRead: () => void;
  toggleSidebarCollapsed: () => void;
  setIsMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  setAutoOutlookNotifEnabled: (enabled: boolean) => void;
  
  // Security / RBAC Helpers
  canAssignTasks: boolean;
  getAssignableEmployees: () => Employee[];
  getImmediateSuperior: (empId?: string) => Employee | null;
  getAuthorizedEmployees: (viewerEmp?: Employee) => Employee[];
  getAuthorizedDailyTodos: (viewerEmp?: Employee) => DailyTodo[];
  getAuthorizedRecurringTodos: (viewerEmp?: Employee) => RecurringTodo[];
  hasPermission: (permissionName: PermissionName) => boolean;
  getEmployeeLeaders: (empId: string) => OrganizationLeader[];
  getDirectManager: (empId: string) => Employee | null;
  canViewUserPerformance: (viewerEmpId: string, targetEmpId: string) => boolean;
  canViewComment: (viewerEmpId: string, comment: TodoComment, dailyTodo: DailyTodo) => boolean;
  isTaskOwner: (todo: DailyTodo | null | undefined, empId?: string) => boolean;
  isRecurringOwner: (rec: RecurringTodo | null | undefined, empId?: string) => boolean;
  
  // Dynamic Leader Roles
  addLeaderRole: (roleName: string) => void;
  deleteLeaderRole: (roleName: string) => void;
  
  // Comments & Attachments
  addTodoComment: (dailyTodoId: string, text: string) => void;
  addTodoAttachment: (dailyTodoId: string, fileName: string, fileType: string, fileSize: string) => void;
  deleteTodoAttachment: (attachmentId: string) => void;
  
  // Audit Logging
  addAuditLog: (entry: {
    tableName: string;
    recordId: string;
    action: AuditAction;
    oldValue?: string | null;
    newValue?: string | null;
  }) => void;
  
  // Daily Todo Operations
  updateDailyTodoStatus: (dailyTodoId: string, status: DailyTodoStatus, comment: string) => void;
  updateDailyTodo: (dailyTodoId: string, updates: {
    Title?: string;
    Description?: string;
    Priority?: 'Low' | 'Medium' | 'High' | 'Critical';
    TodoDate?: string;
    Status?: DailyTodoStatus;
    Comment?: string;
    EmployeeId?: string;
    CompanyId?: string;
    Streams?: string[];
    ScheduledDateMode?: 'Specific Date' | 'Unscheduled (Flexible)';
    TimeSlot?: string;
    IsRecurring?: boolean;
    TargetTime?: string;
  }) => void;
  deleteDailyTodo: (dailyTodoId: string) => void;
  createAdHocDailyTodo: (todo: {
    EmployeeId: string;
    CompanyId: string;
    TodoDate: string;
    TargetTime?: string;
    Title: string;
    Description: string;
    Priority: 'Low' | 'Medium' | 'High' | 'Critical';
    Comment?: string;
    Streams?: string[];
    ScheduledDateMode?: 'Specific Date' | 'Unscheduled (Flexible)';
    TimeSlot?: string;
    IsRecurring?: boolean;
  }) => void;
  sendOutlookNotification: (dailyTodoId: string, customMessage?: string) => { success: boolean; recipientEmail: string; subject: string };
  
  // Recurring Todo Operations
  createRecurringTodo: (todo: Omit<RecurringTodo, 'RecurringTodoId' | 'CreatedAt'>) => void;
  updateRecurringTodo: (todo: RecurringTodo) => void;
  deleteRecurringTodo: (id: string) => void;
  executeCronGenerator: (targetDate?: string) => { generatedCount: number; date: string };
  
  // Org Unit Operations
  addCompany: (comp: Omit<Company, 'CompanyId' | 'CreatedAt'>) => void;
  updateCompany: (comp: Company) => void;
  addDivision: (div: Omit<Division, 'DivisionId' | 'CreatedAt'>) => void;
  addDepartment: (dept: Omit<Department, 'DepartmentId' | 'CreatedAt'>) => void;
  addSubDivision: (sub: Omit<SubDivision, 'SubDivisionId' | 'CreatedAt'>) => void;
  
  // Employee & Leader Operations
  addEmployee: (emp: Omit<Employee, 'EmployeeId' | 'CreatedAt'>) => void;
  updateEmployee: (emp: Employee) => void;
  addOrganizationLeader: (leader: Omit<OrganizationLeader, 'OrganizationLeaderId'>) => void;
  updateOrganizationLeader: (leader: OrganizationLeader) => void;
  deleteOrganizationLeader: (id: string) => void;
  
  // Role & Permissions
  addRole: (roleName: string, description?: string) => string | undefined;
  deleteRole: (roleId: string) => void;
  toggleRolePermission: (roleId: string, permissionId: string) => void;
  
  // Browser Notifications
  browserNotifPermission: NotificationPermission;
  requestBrowserNotificationPermission: () => Promise<NotificationPermission>;
  sendBrowserPushNotification: (title: string, body: string, tag: string, onClick?: () => void) => void;
  
  // Authentication & Session
  isAuthenticated: boolean;
  login: (emailOrEmpNo: string, password?: string) => { success: boolean; error?: string };
  logout: () => void;
  quickSwitchUser: (employeeId: string) => void;

  // Utility
  resetToDefaults: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'NIB_BANK_SYSTEM_STATE_V1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companies, setCompanies] = useState<Company[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_companies`);
    return saved ? JSON.parse(saved) : initialCompanies;
  });

  const [divisions, setDivisions] = useState<Division[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_divisions`);
    return saved ? JSON.parse(saved) : initialDivisions;
  });

  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_departments`);
    return saved ? JSON.parse(saved) : initialDepartments;
  });

  const [subDivisions, setSubDivisions] = useState<SubDivision[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_subDivisions`);
    return saved ? JSON.parse(saved) : initialSubDivisions;
  });

  const [roles, setRoles] = useState<Role[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_roles`);
    if (!saved) return initialRoles;
    const parsed: Role[] = JSON.parse(saved);
    const missing = initialRoles.filter(init => !parsed.some(p => p.RoleId === init.RoleId));
    return missing.length > 0 ? [...parsed, ...missing] : parsed;
  });

  const [permissions] = useState<Permission[]>(initialPermissions);

  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_rolePermissions`);
    if (!saved) return initialRolePermissions;
    const parsed: RolePermission[] = JSON.parse(saved);
    const missing = initialRolePermissions.filter(init => !parsed.some(p => p.RoleId === init.RoleId && p.PermissionId === init.PermissionId));
    return missing.length > 0 ? [...parsed, ...missing] : parsed;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_employees`);
    if (!saved) return initialEmployees;
    const parsed: Employee[] = JSON.parse(saved);
    const missing = initialEmployees.filter(init => !parsed.some(p => p.EmployeeId === init.EmployeeId));
    return missing.length > 0 ? [...missing, ...parsed] : parsed;
  });

  const [organizationLeaders, setOrganizationLeaders] = useState<OrganizationLeader[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_orgLeaders`);
    return saved ? JSON.parse(saved) : initialOrganizationLeaders;
  });

  const [recurringTodos, setRecurringTodos] = useState<RecurringTodo[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_recurring`);
    if (!saved) return initialRecurringTodos;
    const parsed: RecurringTodo[] = JSON.parse(saved);
    return parsed.filter(t => !t.RecurringTodoId.startsWith('rec-00'));
  });

  const [dailyTodos, setDailyTodos] = useState<DailyTodo[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_daily`);
    if (!saved) return initialDailyTodos;
    const parsed: DailyTodo[] = JSON.parse(saved);
    return parsed.filter(t => !t.DailyTodoId.startsWith('daily-00'));
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_audit`);
    return saved ? JSON.parse(saved) : initialAuditLogs;
  });

  const [todoComments, setTodoComments] = useState<TodoComment[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_comments`);
    return saved ? JSON.parse(saved) : initialTodoComments;
  });

  const [commentNotifications, setCommentNotifications] = useState<CommentNotification[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_commentNotifs`);
    return saved ? JSON.parse(saved) : initialCommentNotifications;
  });

  const [todoAttachments, setTodoAttachments] = useState<TodoAttachment[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_attachments`);
    return saved ? JSON.parse(saved) : initialTodoAttachments;
  });

  const [selectedEmployeeIdForModal, setSelectedEmployeeIdForModal] = useState<string | null>(null);
  const [selectedTodoIdForModal, setSelectedTodoIdForModal] = useState<string | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_isAuthenticated`);
    return saved === 'true';
  });

  const [currentEmployeeId, setCurrentEmployeeIdState] = useState<string>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_currentEmployeeId`);
    return saved || 'emp-000'; // Admin User (System Administrator) as default
  });
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState<string>('daily-todos');

  const login = (emailOrEmpNo: string, _password?: string): { success: boolean; error?: string } => {
    const cleanInput = emailOrEmpNo.trim().toLowerCase();
    
    let emp = employees.find(
      e =>
        e.Email.toLowerCase() === cleanInput ||
        e.EmployeeNo.toLowerCase() === cleanInput ||
        e.Email.toLowerCase().split('@')[0] === cleanInput
    );

    // Fallback alias matching for quick demo logins or legacy stored data
    if (!emp) {
      if (cleanInput.includes('alemu') || cleanInput.includes('kebede') || cleanInput.includes('201') || cleanInput.includes('103')) {
        emp = employees.find(e => e.RoleId === 'role-br-mgr') || employees.find(e => e.EmployeeId === 'emp-003');
      } else if (cleanInput.includes('hana') || cleanInput.includes('chala') || cleanInput.includes('203') || cleanInput.includes('107')) {
        emp = employees.find(e => e.EmployeeId === 'emp-007') || employees.find(e => e.RoleId === 'role-employee');
      } else if (cleanInput.includes('admin') || cleanInput.includes('100')) {
        emp = employees.find(e => e.RoleId === 'role-admin') || employees.find(e => e.EmployeeId === 'emp-000');
      } else if (cleanInput.includes('ceo') || cleanInput.includes('abebe') || cleanInput.includes('101')) {
        emp = employees.find(e => e.RoleId === 'role-ceo') || employees.find(e => e.EmployeeId === 'emp-001');
      }
    }

    if (!emp) {
      return { success: false, error: 'Invalid Staff ID or Email Address. Please check your credentials.' };
    }

    if (!emp.IsActive) {
      return { success: false, error: 'This employee account is currently deactivated. Please contact System Administrator.' };
    }

    setCurrentEmployeeIdState(emp.EmployeeId);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_currentEmployeeId`, emp.EmployeeId);
    setIsAuthenticated(true);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_isAuthenticated`, 'true');

    // Audit log
    addAuditLog({
      tableName: 'UserSession',
      recordId: emp.EmployeeId,
      action: 'UPDATE',
      oldValue: 'LOGGED_OUT',
      newValue: `LOGGED_IN: ${emp.FullName} (${emp.EmployeeNo})`,
    });

    // Always route to dashboard on login so user sees their specific Role Dashboard
    setActiveTab('dashboard');

    return { success: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_isAuthenticated`, 'false');
    addAuditLog({
      tableName: 'UserSession',
      recordId: currentEmployeeId,
      action: 'UPDATE',
      oldValue: 'LOGGED_IN',
      newValue: 'LOGGED_OUT',
    });
  };

  const quickSwitchUser = (employeeId: string) => {
    let emp = employees.find(e => e.EmployeeId === employeeId || e.Email.toLowerCase() === employeeId.toLowerCase());
    
    if (!emp) {
      const clean = employeeId.toLowerCase();
      if (clean.includes('branch manager') || clean.includes('alemu') || clean.includes('kebede')) {
        emp = employees.find(e => e.RoleId === 'role-br-mgr');
      } else if (clean.includes('officer') || clean.includes('hana') || clean.includes('chala')) {
        emp = employees.find(e => e.EmployeeId === 'emp-007') || employees.find(e => e.RoleId === 'role-employee');
      } else if (clean.includes('admin')) {
        emp = employees.find(e => e.RoleId === 'role-admin');
      } else if (clean.includes('ceo')) {
        emp = employees.find(e => e.RoleId === 'role-ceo');
      }
    }

    if (!emp) return;

    setCurrentEmployeeIdState(emp.EmployeeId);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_currentEmployeeId`, emp.EmployeeId);
    setIsAuthenticated(true);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_isAuthenticated`, 'true');

    // Route to dashboard on account switch
    setActiveTab('dashboard');
  };

  const setCurrentEmployeeId = (id: string) => {
    quickSwitchUser(id);
  };

  // Navigation Sidebar State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_sidebarCollapsed`);
    return saved ? JSON.parse(saved) : false;
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [autoOutlookNotifEnabled, setAutoOutlookNotifEnabledState] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_autoOutlookNotif`);
    return saved !== null ? JSON.parse(saved) : true;
  });

  const setAutoOutlookNotifEnabled = (enabled: boolean) => {
    setAutoOutlookNotifEnabledState(enabled);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_autoOutlookNotif`, JSON.stringify(enabled));
  };

  // Browser Notifications State & Logic
  const [browserNotifPermission, setBrowserNotifPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const requestBrowserNotificationPermission = async (): Promise<NotificationPermission> => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const res = await Notification.requestPermission();
        setBrowserNotifPermission(res);
        return res;
      } catch (err) {
        console.warn('Browser notification permission request failed:', err);
      }
    }
    return 'denied';
  };

  const sendBrowserPushNotification = (
    title: string,
    body: string,
    tag: string,
    onClick?: () => void
  ) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      try {
        const notif = new Notification(title, {
          body,
          icon: '/favicon.ico',
          tag,
        });
        if (onClick) {
          notif.onclick = (e) => {
            e.preventDefault();
            window.focus();
            onClick();
            notif.close();
          };
        }
      } catch (err) {
        console.warn('Browser push notification failed:', err);
      }
    }
  };

  const notifiedBrowserNotifIdsRef = useRef<Set<string>>(
    new Set(initialCommentNotifications.map(n => n.NotificationId))
  );

  const toggleSidebarCollapsed = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_sidebarCollapsed`, JSON.stringify(next));
      return next;
    });
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(prev => !prev);
  };

  const [leaderRoles, setLeaderRoles] = useState<string[]>(() => {
    return Array.from(new Set(roles.map(r => r.Name)));
  });

  // Keep leaderRoles synchronized with unified system roles
  useEffect(() => {
    const roleNames = Array.from(new Set(roles.map(r => r.Name)));
    setLeaderRoles(roleNames);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_leaderRoles`, JSON.stringify(roleNames));
  }, [roles]);

  const addRole = (roleName: string, description?: string) => {
    const trimmed = roleName.trim();
    if (!trimmed) return;

    const existing = roles.find(r => r.Name.toLowerCase() === trimmed.toLowerCase());
    if (existing) return existing.RoleId;

    const newRoleId = `role-${Date.now()}`;
    const newRole: Role = {
      RoleId: newRoleId,
      Name: trimmed,
      Description: description || `${trimmed} System & Leadership Role`,
    };

    setRoles(prev => [...prev, newRole]);

    // Add default initial permissions for new role (view & update todos, view employee)
    const defaultPermIds = ['perm-1', 'perm-2', 'perm-4'];
    const newRolePerms = defaultPermIds.map(permId => ({
      RoleId: newRoleId,
      PermissionId: permId,
    }));
    setRolePermissions(prev => [...prev, ...newRolePerms]);

    addAuditLog({
      tableName: 'Role',
      recordId: newRoleId,
      action: 'CREATE',
      newValue: JSON.stringify(newRole),
    });

    return newRoleId;
  };

  const deleteRole = (roleId: string) => {
    const roleToDelete = roles.find(r => r.RoleId === roleId);
    if (!roleToDelete) return;

    // Protection for System Admin core role
    if (roleToDelete.Name === 'System Admin') return;

    setRoles(prev => prev.filter(r => r.RoleId !== roleId));
    setRolePermissions(prev => prev.filter(rp => rp.RoleId !== roleId));

    addAuditLog({
      tableName: 'Role',
      recordId: roleId,
      action: 'DELETE',
      oldValue: JSON.stringify(roleToDelete),
    });
  };

  const addLeaderRole = (roleName: string) => {
    addRole(roleName);
  };

  const deleteLeaderRole = (roleName: string) => {
    const role = roles.find(r => r.Name.toLowerCase() === roleName.toLowerCase());
    if (role) {
      deleteRole(role.RoleId);
    }
  };
  // Fetch initial state directly from live PostgreSQL Database tables
  useEffect(() => {
    fetch('/api/bootstrap')
      .then(res => res.json())
      .then(data => {
        if (data && data.payload) {
          const p = data.payload;
          if (Array.isArray(p.companies) && p.companies.length > 0) setCompanies(p.companies);
          if (Array.isArray(p.divisions) && p.divisions.length > 0) setDivisions(p.divisions);
          if (Array.isArray(p.departments) && p.departments.length > 0) setDepartments(p.departments);
          if (Array.isArray(p.subDivisions) && p.subDivisions.length > 0) setSubDivisions(p.subDivisions);
          if (Array.isArray(p.roles) && p.roles.length > 0) setRoles(p.roles);
          if (Array.isArray(p.rolePermissions) && p.rolePermissions.length > 0) setRolePermissions(p.rolePermissions);
          if (Array.isArray(p.employees) && p.employees.length > 0) setEmployees(p.employees);
          if (Array.isArray(p.organizationLeaders) && p.organizationLeaders.length > 0) setOrganizationLeaders(p.organizationLeaders);
          if (Array.isArray(p.recurringTodos) && p.recurringTodos.length > 0) setRecurringTodos(p.recurringTodos);
          if (Array.isArray(p.dailyTodos) && p.dailyTodos.length > 0) setDailyTodos(p.dailyTodos);
          if (Array.isArray(p.auditLogs) && p.auditLogs.length > 0) setAuditLogs(p.auditLogs);
          if (Array.isArray(p.todoComments) && p.todoComments.length > 0) setTodoComments(p.todoComments);
          if (Array.isArray(p.todoAttachments) && p.todoAttachments.length > 0) setTodoAttachments(p.todoAttachments);
        }
      })
      .catch(err => {
        console.warn('Bootstrap fetch fallback:', err);
      });
  }, []);

  // Sync state changes to PostgreSQL Database app_store
  useEffect(() => {
    const timer = setTimeout(() => {
      fetch('/api/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companies,
          divisions,
          departments,
          subDivisions,
          roles,
          rolePermissions,
          employees,
          organizationLeaders,
          recurringTodos,
          dailyTodos,
          auditLogs,
          todoComments,
          todoAttachments,
        }),
      }).catch(() => {});
    }, 1000);
    return () => clearTimeout(timer);
  }, [
    companies,
    divisions,
    departments,
    subDivisions,
    roles,
    rolePermissions,
    employees,
    organizationLeaders,
    recurringTodos,
    dailyTodos,
    auditLogs,
    todoComments,
    todoAttachments,
  ]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_companies`, JSON.stringify(companies));
  }, [companies]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_divisions`, JSON.stringify(divisions));
  }, [divisions]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_departments`, JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_subDivisions`, JSON.stringify(subDivisions));
  }, [subDivisions]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_roles`, JSON.stringify(roles));
  }, [roles]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_rolePermissions`, JSON.stringify(rolePermissions));
  }, [rolePermissions]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_employees`, JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_orgLeaders`, JSON.stringify(organizationLeaders));
  }, [organizationLeaders]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_recurring`, JSON.stringify(recurringTodos));
  }, [recurringTodos]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_daily`, JSON.stringify(dailyTodos));
  }, [dailyTodos]);

  // Auto-transition past due tasks to 'Overdue' status
  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const checkDate = selectedDate > todayStr ? selectedDate : todayStr;
    setDailyTodos(prev => {
      let hasChanges = false;
      const updated = prev.map(todo => {
        if (todo.TodoDate < checkDate && todo.Status !== 'Completed' && todo.Status !== 'Skipped' && todo.Status !== 'Overdue') {
          hasChanges = true;
          return {
            ...todo,
            Status: 'Overdue' as DailyTodoStatus,
            UpdatedAt: new Date().toISOString(),
          };
        }
        return todo;
      });
      return hasChanges ? updated : prev;
    });
  }, [selectedDate]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_audit`, JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_comments`, JSON.stringify(todoComments));
  }, [todoComments]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_commentNotifs`, JSON.stringify(commentNotifications));
  }, [commentNotifications]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_attachments`, JSON.stringify(todoAttachments));
  }, [todoAttachments]);

  // Sync state to PostgreSQL Database backend
  useEffect(() => {
    const syncToPostgres = async () => {
      try {
        const payload = {
          companies,
          divisions,
          departments,
          subDivisions,
          roles,
          rolePermissions,
          employees,
          organizationLeaders,
          leaderRoles,
          recurringTodos,
          dailyTodos,
          auditLogs,
          todoComments,
          todoAttachments,
        };
        await fetch('/api/store/app_state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: payload }),
        });
      } catch (err) {
        console.warn('PostgreSQL sync notice:', err);
      }
    };

    const timer = setTimeout(syncToPostgres, 1000);
    return () => clearTimeout(timer);
  }, [
    companies,
    divisions,
    departments,
    subDivisions,
    roles,
    rolePermissions,
    employees,
    organizationLeaders,
    leaderRoles,
    recurringTodos,
    dailyTodos,
    auditLogs,
    todoComments,
    todoAttachments,
  ]);

  // Load state from PostgreSQL Database on initial mount
  useEffect(() => {
    const fetchPostgresData = async () => {
      try {
        const res = await fetch('/api/store/app_state');
        if (res.ok) {
          const data = await res.json();
          if (data.found && data.value) {
            if (Array.isArray(data.value.companies)) setCompanies(data.value.companies);
            if (Array.isArray(data.value.divisions)) setDivisions(data.value.divisions);
            if (Array.isArray(data.value.departments)) setDepartments(data.value.departments);
            if (Array.isArray(data.value.subDivisions)) setSubDivisions(data.value.subDivisions);
            if (Array.isArray(data.value.roles)) setRoles(data.value.roles);
            if (Array.isArray(data.value.rolePermissions)) setRolePermissions(data.value.rolePermissions);
            if (Array.isArray(data.value.employees)) setEmployees(data.value.employees);
            if (Array.isArray(data.value.organizationLeaders)) setOrganizationLeaders(data.value.organizationLeaders);
            if (Array.isArray(data.value.leaderRoles)) setLeaderRoles(data.value.leaderRoles);
            if (Array.isArray(data.value.recurringTodos)) setRecurringTodos(data.value.recurringTodos);
            if (Array.isArray(data.value.dailyTodos)) setDailyTodos(data.value.dailyTodos);
            if (Array.isArray(data.value.auditLogs)) setAuditLogs(data.value.auditLogs);
            if (Array.isArray(data.value.todoComments)) setTodoComments(data.value.todoComments);
            if (Array.isArray(data.value.todoAttachments)) setTodoAttachments(data.value.todoAttachments);
          }
        }
      } catch (err) {
        console.warn('Initial PostgreSQL fetch notice:', err);
      }
    };
    fetchPostgresData();
  }, []);

  const currentEmployee = employees.find(e => e.EmployeeId === currentEmployeeId) || employees[0];

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (browserNotifPermission !== 'granted') return;

    commentNotifications.forEach(notif => {
      if (
        notif.RecipientEmployeeId === currentEmployee.EmployeeId &&
        !notifiedBrowserNotifIdsRef.current.has(notif.NotificationId)
      ) {
        notifiedBrowserNotifIdsRef.current.add(notif.NotificationId);

        const notifTitle =
          notif.Type === 'REPLY'
            ? '💬 New Reply on Task'
            : notif.Type === 'ASSIGNMENT'
            ? '📋 New Task Assigned'
            : '💬 New Task Comment';

        sendBrowserPushNotification(
          notifTitle,
          `${notif.AuthorName} (${notif.AuthorRoleName}): ${notif.CommentPreview}`,
          notif.NotificationId,
          () => {
            markCommentNotifAsRead(notif.NotificationId);
            openTaskDetailModal(notif.DailyTodoId);
          }
        );
      }
    });
  }, [commentNotifications, currentEmployee.EmployeeId, browserNotifPermission]);

  const getRoleLevel = (roleId: string): number => {
    const role = roles.find(r => r.RoleId === roleId);
    if (!role) return 10;
    switch (role.Name) {
      case 'System Admin': return 100;
      case 'CEO': return 100;
      case 'Board Member': return 100;
      case 'Board': return 100;
      case 'Chief': return 90;
      case 'Division Chief': return 90;
      case 'Deputy Chief': return 80;
      case 'District Division Manager': return 70;
      case 'District Director': return 60;
      case 'District Manager': return 60;
      case 'Director': return 50;
      case 'Department Manager': return 50;
      case 'Department Head': return 50;
      case 'Head Office Manager': return 50;
      case 'Branch Manager': return 40;
      case 'Business Manager': return 30;
      case 'Division Manager': return 20;
      case 'Supervisor': return 20;
      case 'Team Lead': return 20;
      case 'Auditor': return 15;
      case 'Employee': return 10;
      default: return 10;
    }
  };

  const isManagerInChainOf = (managerId: string, employeeId: string): boolean => {
    let currEmp = employees.find(e => e.EmployeeId === employeeId);
    const visited = new Set<string>();
    while (currEmp && currEmp.ManagerId && !visited.has(currEmp.EmployeeId)) {
      visited.add(currEmp.EmployeeId);
      if (currEmp.ManagerId === managerId) return true;
      currEmp = employees.find(e => e.EmployeeId === currEmp!.ManagerId);
    }
    return false;
  };

  const isAdminEmployee = (emp: Employee): boolean => {
    if (!emp) return false;
    const role = roles.find(r => r.RoleId === emp.RoleId);
    const name = role?.Name || '';
    return (
      name === 'System Admin' ||
      name === 'CEO' ||
      name === 'Board Member' ||
      name === 'Board' ||
      emp.RoleId === 'role-admin' ||
      emp.RoleId === 'role-ceo' ||
      emp.RoleId === 'role-board' ||
      emp.EmployeeId === 'emp-000'
    );
  };

  const isEmployeeRole = (emp: Employee): boolean => {
    if (!emp) return false;
    const role = roles.find(r => r.RoleId === emp.RoleId);
    return role?.Name === 'Employee' || emp.RoleId === 'role-employee';
  };

  const getSubordinateIds = (managerId: string): Set<string> => {
    const subordinates = new Set<string>();
    const managerEmp = employees.find(e => e.EmployeeId === managerId);
    if (!managerEmp) return subordinates;

    if (isAdminEmployee(managerEmp)) {
      employees.forEach(e => subordinates.add(e.EmployeeId));
      return subordinates;
    }

    // Always include self
    subordinates.add(managerId);

    const managerLevel = getRoleLevel(managerEmp.RoleId);

    // 1. Direct & indirect ManagerId reports (recursive tree)
    const queue: string[] = [managerId];
    while (queue.length > 0) {
      const currentMId = queue.shift()!;
      for (const emp of employees) {
        if (emp.ManagerId === currentMId && !subordinates.has(emp.EmployeeId)) {
          subordinates.add(emp.EmployeeId);
          queue.push(emp.EmployeeId);
        }
      }
    }

    // 2. Leadership & Unit-level access governed by role hierarchy levels
    const managerRole = roles.find(r => r.RoleId === managerEmp.RoleId)?.Name || '';
    const leaderPositions = organizationLeaders.filter(l => l.EmployeeId === managerId && l.IsActive);

    for (const targetEmp of employees) {
      if (subordinates.has(targetEmp.EmployeeId)) continue;
      if (isAdminEmployee(targetEmp)) continue;

      const targetLevel = getRoleLevel(targetEmp.RoleId);
      // Ensure target's level is strictly below manager's level
      if (targetLevel >= managerLevel) continue;
      // Never include a manager's own supervisors/superiors
      if (isManagerInChainOf(targetEmp.EmployeeId, managerId)) continue;

      let isMatch = false;

      // Chief / Deputy Chief
      if (
        (managerRole === 'Chief' || managerRole === 'Division Chief' || managerRole === 'Deputy Chief') &&
        managerEmp.DivisionId &&
        targetEmp.DivisionId === managerEmp.DivisionId
      ) {
        isMatch = true;
      }

      // District Division Manager / District Director / District Manager
      if (
        managerRole === 'District Division Manager' ||
        managerRole === 'District Director' ||
        managerRole === 'District Manager'
      ) {
        const districtChildCompIds = companies
          .filter(c => c.ParentCompanyId === managerEmp.CompanyId || c.CompanyId === managerEmp.CompanyId)
          .map(c => c.CompanyId);
        if (districtChildCompIds.includes(targetEmp.CompanyId)) {
          isMatch = true;
        }
      }

      // Director / Department Manager / Department Head
      if (
        (managerRole === 'Director' || managerRole === 'Department Manager' || managerRole === 'Department Head' || managerRole === 'Head Office Manager') &&
        managerEmp.DepartmentId &&
        targetEmp.DepartmentId === managerEmp.DepartmentId
      ) {
        isMatch = true;
      }

      // Branch Manager
      if (managerRole === 'Branch Manager' && targetEmp.CompanyId === managerEmp.CompanyId) {
        isMatch = true;
      }

      // Business Manager / Division Manager / Supervisor / Team Lead
      if (
        managerRole === 'Business Manager' ||
        managerRole === 'Division Manager' ||
        managerRole === 'Supervisor' ||
        managerRole === 'Team Lead'
      ) {
        if (managerEmp.SubDivisionId && targetEmp.SubDivisionId === managerEmp.SubDivisionId) {
          isMatch = true;
        } else if (managerEmp.DepartmentId && targetEmp.DepartmentId === managerEmp.DepartmentId) {
          isMatch = true;
        }
      }

      // Organization Leaders mapping
      for (const leaderPos of leaderPositions) {
        if (leaderPos.CompanyId && leaderPos.CompanyId === targetEmp.CompanyId) isMatch = true;
        if (leaderPos.DivisionId && leaderPos.DivisionId === targetEmp.DivisionId) isMatch = true;
        if (leaderPos.DepartmentId && leaderPos.DepartmentId === targetEmp.DepartmentId) isMatch = true;
        if (leaderPos.SubDivisionId && leaderPos.SubDivisionId === targetEmp.SubDivisionId) isMatch = true;
      }

      if (isMatch) {
        subordinates.add(targetEmp.EmployeeId);
        // Recursively add all employees reporting to targetEmp whose level is lower
        const subQueue = [targetEmp.EmployeeId];
        while (subQueue.length > 0) {
          const cMId = subQueue.shift()!;
          for (const subEmp of employees) {
            if (subEmp.ManagerId === cMId && !subordinates.has(subEmp.EmployeeId)) {
              if (getRoleLevel(subEmp.RoleId) < managerLevel) {
                subordinates.add(subEmp.EmployeeId);
                subQueue.push(subEmp.EmployeeId);
              }
            }
          }
        }
      }
    }

    return subordinates;
  };

  const isInReportingHierarchy = (managerId: string, employeeId: string): boolean => {
    if (managerId === employeeId) return true;
    const subSet = getSubordinateIds(managerId);
    return subSet.has(employeeId);
  };

  const canViewUserPerformance = (viewerEmpId: string, targetEmpId: string): boolean => {
    if (viewerEmpId === targetEmpId) return true; // Self
    const viewer = employees.find(e => e.EmployeeId === viewerEmpId);
    const target = employees.find(e => e.EmployeeId === targetEmpId);
    if (!viewer || !target) return false;

    if (isAdminEmployee(viewer)) return true; // Admins have organization-wide visibility
    if (isAdminEmployee(target)) return false; // Admin accounts excluded from operational metrics
    if (isEmployeeRole(viewer)) return false; // Regular employees see only themselves

    return isInReportingHierarchy(viewerEmpId, targetEmpId);
  };

  const canViewComment = (viewerEmpId: string, comment: TodoComment, dailyTodo: DailyTodo): boolean => {
    if (comment.AuthorEmployeeId === viewerEmpId) return true;
    if (dailyTodo.EmployeeId === viewerEmpId) return true;
    return canViewUserPerformance(viewerEmpId, dailyTodo.EmployeeId);
  };

  const getImmediateSuperior = (empId: string = currentEmployee.EmployeeId): Employee | null => {
    const emp = employees.find(e => e.EmployeeId === empId);
    if (!emp) return null;

    // 1. Direct Manager assignment if explicitly configured
    if (emp.ManagerId) {
      const directMgr = employees.find(m => m.EmployeeId === emp.ManagerId && m.IsActive);
      if (directMgr) return directMgr;
    }

    // 2. If ManagerId is not set, resolve the immediate higher-level role based on organizational hierarchy
    const empRoleLevel = getRoleLevel(emp.RoleId);
    if (empRoleLevel >= 100) return null; // Top of hierarchy (CEO / Board / System Admin) has no superior

    // Candidates in same branch/company, department, division with strictly higher role level
    const candidates = employees.filter(e => {
      if (!e.IsActive || e.EmployeeId === emp.EmployeeId) return false;
      const lvl = getRoleLevel(e.RoleId);
      return lvl > empRoleLevel;
    });

    if (candidates.length === 0) return null;

    // Rank candidates by organizational proximity and lowest higher-level (immediate superior)
    const scoredCandidates = candidates.map(cand => {
      let proximityScore = 0;
      if (emp.SubDivisionId && cand.SubDivisionId === emp.SubDivisionId) proximityScore += 40;
      if (emp.DepartmentId && cand.DepartmentId === emp.DepartmentId) proximityScore += 30;
      if (emp.DivisionId && cand.DivisionId === emp.DivisionId) proximityScore += 20;
      if (emp.CompanyId && cand.CompanyId === emp.CompanyId) proximityScore += 10;

      const candLevel = getRoleLevel(cand.RoleId);
      return { cand, proximityScore, candLevel };
    });

    scoredCandidates.sort((a, b) => {
      if (b.proximityScore !== a.proximityScore) {
        return b.proximityScore - a.proximityScore;
      }
      return a.candLevel - b.candLevel;
    });

    return scoredCandidates[0]?.cand || null;
  };

  const getDirectManager = (empId: string): Employee | null => {
    return getImmediateSuperior(empId);
  };

  const canAssignTasks = true;

  const getAssignableEmployees = (assignerEmp: Employee = currentEmployee): Employee[] => {
    // If system administrator (emp-000 or role-admin), allow assigning across active employees
    const assignerRoleName = roles.find(r => r.RoleId === assignerEmp.RoleId)?.Name;
    if (assignerRoleName === 'System Admin' || assignerEmp.EmployeeId === 'emp-000') {
      return employees.filter(emp => emp.IsActive);
    }

    const assignableMap = new Map<string, Employee>();

    // 1. Always include self
    assignableMap.set(assignerEmp.EmployeeId, assignerEmp);

    // 2. Downward assignment (top-to-bottom):
    // Higher-level roles can continue assigning tasks to employees and lower-level users anywhere within their authorized reporting hierarchy (direct + indirect subordinates)
    const subSet = getSubordinateIds(assignerEmp.EmployeeId);
    for (const subId of subSet) {
      const subEmp = employees.find(e => e.EmployeeId === subId && e.IsActive);
      if (subEmp) {
        // Exclude pure technical System Admin accounts unless self
        const subRoleName = roles.find(r => r.RoleId === subEmp.RoleId)?.Name;
        if (subRoleName === 'System Admin' && subEmp.EmployeeId !== assignerEmp.EmployeeId) {
          continue;
        }
        assignableMap.set(subEmp.EmployeeId, subEmp);
      }
    }

    // 3. Upward assignment (reverse assignment):
    // Lower-level users can assign ONLY to the immediate higher-level role directly above them in the organizational hierarchy.
    // Must NOT be able to assign to higher-level users beyond their immediate superior.
    const immediateSuperior = getImmediateSuperior(assignerEmp.EmployeeId);
    if (immediateSuperior && immediateSuperior.IsActive) {
      assignableMap.set(immediateSuperior.EmployeeId, immediateSuperior);
    }

    const result = Array.from(assignableMap.values());

    // Sort: Self first, Immediate Superior second (if present), then subordinates ordered by hierarchy level descending
    return result.sort((a, b) => {
      if (a.EmployeeId === assignerEmp.EmployeeId) return -1;
      if (b.EmployeeId === assignerEmp.EmployeeId) return 1;
      if (immediateSuperior && a.EmployeeId === immediateSuperior.EmployeeId) return -1;
      if (immediateSuperior && b.EmployeeId === immediateSuperior.EmployeeId) return 1;
      return getRoleLevel(b.RoleId) - getRoleLevel(a.RoleId);
    });
  };

  const getAuthorizedEmployees = (viewerEmp: Employee = currentEmployee): Employee[] => {
    if (isAdminEmployee(viewerEmp)) {
      return employees; // Admin users have organization-wide visibility
    }

    if (isEmployeeRole(viewerEmp)) {
      return [viewerEmp]; // Employees see only themselves
    }

    const subSet = getSubordinateIds(viewerEmp.EmployeeId);

    return employees.filter(emp => {
      if (emp.EmployeeId === viewerEmp.EmployeeId) return true;
      if (isAdminEmployee(emp)) return false; // Admin accounts excluded from operational metrics
      return subSet.has(emp.EmployeeId);
    });
  };

  const getAuthorizedDailyTodos = (viewerEmp: Employee = currentEmployee): DailyTodo[] => {
    const authorizedEmpIds = new Set(getAuthorizedEmployees(viewerEmp).map(e => e.EmployeeId));
    return dailyTodos.filter(d => {
      // Personal tasks are private and visible ONLY to the task owner/creator
      if (d.TaskType === 'Personal') {
        return d.EmployeeId === viewerEmp.EmployeeId || d.CreatedByEmployeeId === viewerEmp.EmployeeId;
      }
      // Work or Other tasks:
      if (d.EmployeeId === viewerEmp.EmployeeId || d.CreatedByEmployeeId === viewerEmp.EmployeeId) {
        return true;
      }
      return authorizedEmpIds.has(d.EmployeeId);
    });
  };

  const getAuthorizedRecurringTodos = (viewerEmp: Employee = currentEmployee): RecurringTodo[] => {
    const authorizedEmpIds = new Set(getAuthorizedEmployees(viewerEmp).map(e => e.EmployeeId));
    return recurringTodos.filter(r => {
      if (r.TaskType === 'Personal') {
        return r.AssignedEmployeeId === viewerEmp.EmployeeId || r.CreatedByEmployeeId === viewerEmp.EmployeeId;
      }
      if (r.AssignedEmployeeId === viewerEmp.EmployeeId || r.CreatedByEmployeeId === viewerEmp.EmployeeId) {
        return true;
      }
      return authorizedEmpIds.has(r.AssignedEmployeeId);
    });
  };

  const addTodoComment = (dailyTodoId: string, text: string) => {
    if (!text.trim()) return;
    const authorRole = roles.find(r => r.RoleId === currentEmployee.RoleId);
    const newCmt: TodoComment = {
      CommentId: `cmt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      DailyTodoId: dailyTodoId,
      AuthorEmployeeId: currentEmployee.EmployeeId,
      AuthorName: currentEmployee.FullName,
      AuthorRoleName: authorRole?.Name || 'Manager',
      Text: text.trim(),
      CreatedAt: new Date().toISOString(),
    };
    setTodoComments(prev => [...prev, newCmt]);

    // Dispatch comment / reply notifications to relevant authorized stakeholders
    const todo = dailyTodos.find(t => t.DailyTodoId === dailyTodoId);
    if (todo) {
      const rec = recurringTodos.find(r => r.RecurringTodoId === todo.RecurringTodoId);
      const taskTitle = rec?.Title || todo.Comment || 'Daily Operational Goal';

      const existingCmts = todoComments.filter(c => c.DailyTodoId === dailyTodoId);
      const isReply = existingCmts.length > 0;

      // Determine recipients (excluding current commenter)
      const recipientIds = new Set<string>();

      // 1. Task Assignee
      if (todo.EmployeeId && todo.EmployeeId !== currentEmployee.EmployeeId) {
        recipientIds.add(todo.EmployeeId);
      }
      // 2. Task Creator / Assigner
      if (todo.CreatedByEmployeeId && todo.CreatedByEmployeeId !== currentEmployee.EmployeeId) {
        recipientIds.add(todo.CreatedByEmployeeId);
      }
      // 3. Previous commenters on this task conversation
      existingCmts.forEach(c => {
        if (c.AuthorEmployeeId !== currentEmployee.EmployeeId) {
          recipientIds.add(c.AuthorEmployeeId);
        }
      });

      const preview = text.trim().length > 70 ? text.trim().substring(0, 67) + '...' : text.trim();
      const newNotifs: CommentNotification[] = Array.from(recipientIds).map(recipId => ({
        NotificationId: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}-${recipId}`,
        DailyTodoId: dailyTodoId,
        RecipientEmployeeId: recipId,
        AuthorEmployeeId: currentEmployee.EmployeeId,
        AuthorName: currentEmployee.FullName,
        AuthorRoleName: authorRole?.Name || 'User',
        TaskTitle: taskTitle,
        CommentPreview: preview,
        CreatedAt: new Date().toISOString(),
        IsRead: false,
        Type: isReply ? 'REPLY' : 'COMMENT',
      }));

      if (newNotifs.length > 0) {
        setCommentNotifications(prev => [...newNotifs, ...prev]);
      }
    }

    addAuditLog({
      tableName: 'DailyTodo',
      recordId: dailyTodoId,
      action: 'UPDATE',
      newValue: JSON.stringify({ commentAddedBy: currentEmployee.FullName, text }),
    });
  };

  const markCommentNotifAsRead = (notifId: string) => {
    setCommentNotifications(prev =>
      prev.map(n => (n.NotificationId === notifId ? { ...n, IsRead: true } : n))
    );
  };

  const markAllCommentNotifsAsRead = () => {
    setCommentNotifications(prev => prev.map(n => ({ ...n, IsRead: true })));
  };

  const openTaskDetailModal = (dailyTodoId: string) => {
    setActiveTab('daily-todos');
    setSelectedTodoIdForModal(dailyTodoId);
  };

  const addTodoAttachment = (dailyTodoId: string, fileName: string, fileType: string, fileSize: string) => {
    const newAtt: TodoAttachment = {
      AttachmentId: `att-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      DailyTodoId: dailyTodoId,
      FileName: fileName,
      FileType: fileType || 'application/octet-stream',
      FileSize: fileSize || '1.0 MB',
      UploadedByEmployeeId: currentEmployee.EmployeeId,
      UploadedAt: new Date().toISOString(),
      FileUrl: '#',
    };
    setTodoAttachments(prev => [...prev, newAtt]);

    addAuditLog({
      tableName: 'DailyTodo',
      recordId: dailyTodoId,
      action: 'UPDATE',
      newValue: JSON.stringify({ attachmentUploaded: fileName }),
    });
  };

  const deleteTodoAttachment = (attachmentId: string) => {
    setTodoAttachments(prev => prev.filter(a => a.AttachmentId !== attachmentId));
  };

  const addAuditLog = ({
    tableName,
    recordId,
    action,
    oldValue = null,
    newValue = null,
  }: {
    tableName: string;
    recordId: string;
    action: AuditAction;
    oldValue?: string | null;
    newValue?: string | null;
  }) => {
    const newLog: AuditLog = {
      AuditLogId: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      CompanyId: currentEmployee.CompanyId,
      EmployeeId: currentEmployee.EmployeeId,
      TableName: tableName,
      RecordId: recordId,
      Action: action,
      OldValue: oldValue,
      NewValue: newValue,
      IPAddress: '192.168.10.15',
      Device: 'NIB Enterprise Client / Web Portal',
      CreatedAt: new Date().toISOString(),
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const hasPermission = (permissionName: PermissionName): boolean => {
    // Admin has everything
    const role = roles.find(r => r.RoleId === currentEmployee.RoleId);
    if (role?.Name === 'System Admin') return true;

    const perm = permissions.find(p => p.Name === permissionName);
    if (!perm) return false;

    return rolePermissions.some(
      rp => rp.RoleId === currentEmployee.RoleId && rp.PermissionId === perm.PermissionId
    );
  };

  const getEmployeeLeaders = (empId: string): OrganizationLeader[] => {
    return organizationLeaders.filter(l => l.EmployeeId === empId && l.IsActive);
  };

  const isTaskOwner = (todo: DailyTodo | null | undefined, empId: string = currentEmployee.EmployeeId): boolean => {
    if (!todo) return false;
    const emp = employees.find(e => e.EmployeeId === empId);
    if (emp && (isAdminEmployee(emp) || emp.RoleId === 'role-admin')) return true;
    const creatorId = todo.CreatedByEmployeeId || todo.EmployeeId;
    return creatorId === empId;
  };

  const isRecurringOwner = (rec: RecurringTodo | null | undefined, empId: string = currentEmployee.EmployeeId): boolean => {
    if (!rec) return false;
    const emp = employees.find(e => e.EmployeeId === empId);
    if (emp && (isAdminEmployee(emp) || emp.RoleId === 'role-admin')) return true;
    const creatorId = rec.CreatedByEmployeeId || rec.AssignedEmployeeId;
    return creatorId === empId;
  };

  const updateDailyTodoStatus = (dailyTodoId: string, status: DailyTodoStatus, comment: string) => {
    const existing = dailyTodos.find(d => d.DailyTodoId === dailyTodoId);
    if (!existing) return;

    const oldStatus = existing.Status;
    const nowIso = new Date().toISOString();
    const isCompleted = status === 'Completed';

    setDailyTodos(prev =>
      prev.map(d =>
        d.DailyTodoId === dailyTodoId
          ? {
              ...d,
              Status: status,
              Comment: comment.trim() !== '' ? comment : d.Comment,
              CompletedAt: isCompleted ? nowIso : d.CompletedAt,
              UpdatedAt: nowIso,
            }
          : d
      )
    );

    addAuditLog({
      tableName: 'DailyTodo',
      recordId: dailyTodoId,
      action: 'STATUS_CHANGE',
      oldValue: JSON.stringify({ Status: oldStatus }),
      newValue: JSON.stringify({ Status: status, Comment: comment }),
    });
  };

  const updateDailyTodo = (
    dailyTodoId: string,
    updates: {
      Title?: string;
      Description?: string;
      Priority?: 'Low' | 'Medium' | 'High' | 'Critical';
      TodoDate?: string;
      Status?: DailyTodoStatus;
      Comment?: string;
      EmployeeId?: string;
      CompanyId?: string;
      Streams?: string[];
      ScheduledDateMode?: 'Specific Date' | 'Unscheduled (Flexible)';
      TimeSlot?: string;
      IsRecurring?: boolean;
      TargetTime?: string;
      TaskType?: TaskType;
    }
  ) => {
    const existing = dailyTodos.find(d => d.DailyTodoId === dailyTodoId);
    if (!existing) return;

    // Enforce Task Ownership: Only the task creator (owner) can edit task details
    if (!isTaskOwner(existing, currentEmployee.EmployeeId)) {
      console.warn('Unauthorized task update attempt: Only task creator can edit task details.');
      return;
    }

    const nowIso = new Date().toISOString();
    const updatedTaskType = updates.TaskType ?? existing.TaskType ?? 'Work';
    const updatedEmployeeId = updatedTaskType === 'Personal'
      ? (existing.CreatedByEmployeeId || currentEmployee.EmployeeId)
      : (updates.EmployeeId ?? existing.EmployeeId);

    setDailyTodos(prev =>
      prev.map(d => {
        if (d.DailyTodoId === dailyTodoId) {
          return {
            ...d,
            EmployeeId: updatedEmployeeId,
            CompanyId: updates.CompanyId ?? d.CompanyId,
            TodoDate: updates.TodoDate ?? d.TodoDate,
            Status: updates.Status ?? d.Status,
            Comment: updates.Comment !== undefined ? updates.Comment : d.Comment,
            Title: updates.Title ?? d.Title,
            Description: updates.Description ?? d.Description,
            Priority: updates.Priority ?? d.Priority,
            Streams: updates.Streams ?? d.Streams,
            ScheduledDateMode: updates.ScheduledDateMode ?? d.ScheduledDateMode,
            TimeSlot: updates.TimeSlot ?? d.TimeSlot,
            IsRecurring: updates.IsRecurring ?? d.IsRecurring,
            TargetTime: updates.TargetTime ?? d.TargetTime,
            TaskType: updatedTaskType,
            CompletedAt: updates.Status ? (updates.Status === 'Completed' ? nowIso : undefined) : d.CompletedAt,
            UpdatedAt: nowIso,
          };
        }
        return d;
      })
    );

    if (existing.RecurringTodoId) {
      setRecurringTodos(prev =>
        prev.map(r => {
          if (r.RecurringTodoId === existing.RecurringTodoId) {
            return {
              ...r,
              AssignedEmployeeId: updatedEmployeeId,
              Title: updates.Title ?? r.Title,
              Description: updates.Description ?? r.Description,
              Priority: updates.Priority ?? r.Priority,
              Streams: updates.Streams ?? r.Streams,
              ScheduledDateMode: updates.ScheduledDateMode ?? r.ScheduledDateMode,
              TimeSlot: updates.TimeSlot ?? r.TimeSlot,
              IsRecurring: updates.IsRecurring ?? r.IsRecurring,
              TargetTime: updates.TargetTime ?? r.TargetTime,
              TaskType: updatedTaskType,
            };
          }
          return r;
        })
      );
    }

    addAuditLog({
      tableName: 'DailyTodo',
      recordId: dailyTodoId,
      action: 'UPDATE',
      newValue: JSON.stringify(updates),
    });
  };

  const deleteDailyTodo = (dailyTodoId: string) => {
    const existing = dailyTodos.find(d => d.DailyTodoId === dailyTodoId);
    if (!existing) return;

    // Enforce Task Ownership: Only the task creator (owner) can delete tasks
    if (!isTaskOwner(existing, currentEmployee.EmployeeId)) {
      console.warn('Unauthorized task deletion attempt: Only task creator can delete task.');
      return;
    }

    setDailyTodos(prev => prev.filter(d => d.DailyTodoId !== dailyTodoId));
    if (existing.RecurringTodoId) {
      setRecurringTodos(prev => prev.filter(r => r.RecurringTodoId !== existing.RecurringTodoId));
    }

    addAuditLog({
      tableName: 'DailyTodo',
      recordId: dailyTodoId,
      action: 'DELETE',
      oldValue: JSON.stringify(existing),
    });
  };

  const createAdHocDailyTodo = (todo: {
    EmployeeId: string;
    CompanyId: string;
    TodoDate: string;
    TargetTime?: string;
    Title: string;
    Description: string;
    Priority: 'Low' | 'Medium' | 'High' | 'Critical';
    Comment?: string;
    Streams?: string[];
    ScheduledDateMode?: 'Specific Date' | 'Unscheduled (Flexible)';
    TimeSlot?: string;
    IsRecurring?: boolean;
    TaskType?: TaskType;
  }) => {
    const nowIso = new Date().toISOString();
    const taskType: TaskType = todo.TaskType || 'Work';
    // Personal tasks CANNOT be assigned to another user; creator is automatically assignee
    const assignedEmpId = taskType === 'Personal' ? currentEmployee.EmployeeId : todo.EmployeeId;

    // Create recurring template only if IsRecurring checkbox is enabled
    let recId: string | undefined = undefined;
    if (todo.IsRecurring) {
      recId = `rec-adhoc-${Date.now()}`;
      const newRec: RecurringTodo = {
        RecurringTodoId: recId,
        CompanyId: todo.CompanyId,
        AssignedEmployeeId: assignedEmpId,
        CreatedByEmployeeId: currentEmployee.EmployeeId,
        Title: todo.Title,
        Description: todo.Description,
        Priority: todo.Priority,
        Frequency: 'Daily',
        StartDate: todo.TodoDate,
        EndDate: todo.TodoDate,
        IsActive: true,
        CreatedAt: nowIso,
        Streams: todo.Streams,
        ScheduledDateMode: todo.ScheduledDateMode,
        TimeSlot: todo.TimeSlot,
        IsRecurring: true,
        TargetTime: todo.TargetTime,
        TaskType: taskType,
      };

      setRecurringTodos(prev => [newRec, ...prev]);
    }

    const dailyId = `daily-${Date.now()}`;
    const newDaily: DailyTodo = {
      DailyTodoId: dailyId,
      RecurringTodoId: recId,
      EmployeeId: assignedEmpId,
      CreatedByEmployeeId: currentEmployee.EmployeeId,
      CompanyId: todo.CompanyId,
      TodoDate: todo.TodoDate,
      Status: 'Pending',
      Comment: todo.Comment || '',
      CompletedAt: null,
      CreatedAt: nowIso,
      UpdatedAt: nowIso,
      Title: todo.Title,
      Description: todo.Description,
      Priority: todo.Priority,
      Streams: todo.Streams,
      ScheduledDateMode: todo.ScheduledDateMode,
      TimeSlot: todo.TimeSlot,
      IsRecurring: todo.IsRecurring,
      TargetTime: todo.TargetTime,
      TaskType: taskType,
    };

    setDailyTodos(prev => [newDaily, ...prev]);

    // Dispatch assignment notification if task assigned to another team member
    if (assignedEmpId !== currentEmployee.EmployeeId) {
      const authorRole = roles.find(r => r.RoleId === currentEmployee.RoleId);
      const newNotif: CommentNotification = {
        NotificationId: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}-${assignedEmpId}`,
        DailyTodoId: dailyId,
        RecipientEmployeeId: assignedEmpId,
        AuthorEmployeeId: currentEmployee.EmployeeId,
        AuthorName: currentEmployee.FullName,
        AuthorRoleName: authorRole?.Name || 'Manager',
        TaskTitle: todo.Title,
        CommentPreview: `You have been assigned a new operational task: "${todo.Title}"`,
        CreatedAt: nowIso,
        IsRead: false,
        Type: 'ASSIGNMENT',
      };
      setCommentNotifications(prev => [newNotif, ...prev]);
    }

    addAuditLog({
      tableName: 'DailyTodo',
      recordId: dailyId,
      action: 'CREATE',
      newValue: JSON.stringify({ Title: todo.Title, AssignedTo: todo.EmployeeId }),
    });
  };

  const createRecurringTodo = (todoData: Omit<RecurringTodo, 'RecurringTodoId' | 'CreatedAt'>) => {
    const nowIso = new Date().toISOString();
    const id = `rec-${Date.now()}`;
    const newRec: RecurringTodo = {
      ...todoData,
      RecurringTodoId: id,
      CreatedAt: nowIso,
    };

    setRecurringTodos(prev => [newRec, ...prev]);

    addAuditLog({
      tableName: 'RecurringTodo',
      recordId: id,
      action: 'CREATE',
      newValue: JSON.stringify({ Title: newRec.Title, Priority: newRec.Priority }),
    });
  };

  const updateRecurringTodo = (updated: RecurringTodo) => {
    const existing = recurringTodos.find(r => r.RecurringTodoId === updated.RecurringTodoId);
    if (existing && !isRecurringOwner(existing, currentEmployee.EmployeeId)) {
      console.warn('Unauthorized recurring todo update attempt: Only template creator can edit template.');
      return;
    }
    setRecurringTodos(prev => prev.map(r => (r.RecurringTodoId === updated.RecurringTodoId ? updated : r)));

    addAuditLog({
      tableName: 'RecurringTodo',
      recordId: updated.RecurringTodoId,
      action: 'UPDATE',
      oldValue: JSON.stringify(existing),
      newValue: JSON.stringify(updated),
    });
  };

  const deleteRecurringTodo = (id: string) => {
    const existing = recurringTodos.find(r => r.RecurringTodoId === id);
    if (existing && !isRecurringOwner(existing, currentEmployee.EmployeeId)) {
      console.warn('Unauthorized recurring todo delete attempt: Only template creator can delete template.');
      return;
    }
    setRecurringTodos(prev => prev.filter(r => r.RecurringTodoId !== id));
    addAuditLog({
      tableName: 'RecurringTodo',
      recordId: id,
      action: 'DELETE',
    });
  };

  const executeCronGenerator = (targetDateStr?: string) => {
    const dateToGen = targetDateStr || selectedDate;
    const nowIso = new Date().toISOString();

    let generatedCount = 0;

    // Active templates valid on dateToGen
    const activeTemplates = recurringTodos.filter(r => {
      if (!r.IsActive) return false;
      if (r.StartDate > dateToGen) return false;
      if (r.EndDate && r.EndDate < dateToGen) return false;
      return true;
    });

    const newDailyList = [...dailyTodos];

    activeTemplates.forEach(template => {
      // Check if instance already exists for this date and employee
      const existing = newDailyList.find(
        d => d.RecurringTodoId === template.RecurringTodoId && d.TodoDate === dateToGen
      );

      if (!existing) {
        const dailyId = `daily-cron-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        newDailyList.push({
          DailyTodoId: dailyId,
          RecurringTodoId: template.RecurringTodoId,
          EmployeeId: template.AssignedEmployeeId,
          CreatedByEmployeeId: template.CreatedByEmployeeId,
          CompanyId: template.CompanyId,
          TodoDate: dateToGen,
          Status: 'Pending',
          Comment: 'Auto-generated from Recurring Template cron job',
          CompletedAt: null,
          CreatedAt: nowIso,
          UpdatedAt: nowIso,
          Title: template.Title,
          Description: template.Description,
          Priority: template.Priority,
          Streams: template.Streams,
          ScheduledDateMode: template.ScheduledDateMode,
          TimeSlot: template.TimeSlot,
          IsRecurring: template.IsRecurring,
          TargetTime: template.TargetTime,
          TaskType: template.TaskType || 'Work',
        });
        generatedCount++;
      }
    });

    if (generatedCount > 0) {
      setDailyTodos(newDailyList);
      addAuditLog({
        tableName: 'DailyTodo',
        recordId: `CRON-${dateToGen}`,
        action: 'CREATE',
        newValue: JSON.stringify({ date: dateToGen, generatedCount }),
      });
    }

    return { generatedCount, date: dateToGen };
  };

  const addCompany = (comp: Omit<Company, 'CompanyId' | 'CreatedAt'>) => {
    const id = `comp-${Date.now()}`;
    const newComp: Company = {
      ...comp,
      CompanyId: id,
      CreatedAt: new Date().toISOString(),
    };
    setCompanies(prev => [...prev, newComp]);
    addAuditLog({
      tableName: 'Company',
      recordId: id,
      action: 'CREATE',
      newValue: JSON.stringify({ CoCode: newComp.CoCode, Name: newComp.Name }),
    });
  };

  const updateCompany = (comp: Company) => {
    setCompanies(prev => prev.map(c => (c.CompanyId === comp.CompanyId ? comp : c)));
    addAuditLog({
      tableName: 'Company',
      recordId: comp.CompanyId,
      action: 'UPDATE',
      newValue: JSON.stringify(comp),
    });
  };

  const addDivision = (div: Omit<Division, 'DivisionId' | 'CreatedAt'>) => {
    const id = `div-${Date.now()}`;
    const newDiv: Division = { ...div, DivisionId: id, CreatedAt: new Date().toISOString() };
    setDivisions(prev => [...prev, newDiv]);
    addAuditLog({ tableName: 'Division', recordId: id, action: 'CREATE', newValue: JSON.stringify(newDiv) });
  };

  const addDepartment = (dept: Omit<Department, 'DepartmentId' | 'CreatedAt'>) => {
    const id = `dept-${Date.now()}`;
    const newDept: Department = { ...dept, DepartmentId: id, CreatedAt: new Date().toISOString() };
    setDepartments(prev => [...prev, newDept]);
    addAuditLog({ tableName: 'Department', recordId: id, action: 'CREATE', newValue: JSON.stringify(newDept) });
  };

  const addSubDivision = (sub: Omit<SubDivision, 'SubDivisionId' | 'CreatedAt'>) => {
    const id = `sub-${Date.now()}`;
    const newSub: SubDivision = { ...sub, SubDivisionId: id, CreatedAt: new Date().toISOString() };
    setSubDivisions(prev => [...prev, newSub]);
    addAuditLog({ tableName: 'SubDivision', recordId: id, action: 'CREATE', newValue: JSON.stringify(newSub) });
  };

  const addEmployee = (emp: Omit<Employee, 'EmployeeId' | 'CreatedAt'>) => {
    const id = `emp-${Date.now()}`;
    const newEmp: Employee = { ...emp, EmployeeId: id, CreatedAt: new Date().toISOString() };
    setEmployees(prev => [...prev, newEmp]);
    addAuditLog({ tableName: 'Employee', recordId: id, action: 'CREATE', newValue: JSON.stringify(newEmp) });
  };

  const updateEmployee = (emp: Employee) => {
    setEmployees(prev => prev.map(e => (e.EmployeeId === emp.EmployeeId ? emp : e)));
    addAuditLog({ tableName: 'Employee', recordId: emp.EmployeeId, action: 'UPDATE', newValue: JSON.stringify(emp) });
  };

  const addOrganizationLeader = (leader: Omit<OrganizationLeader, 'OrganizationLeaderId'>) => {
    const id = `lead-${Date.now()}`;
    const newLeader: OrganizationLeader = { ...leader, OrganizationLeaderId: id };
    setOrganizationLeaders(prev => [...prev, newLeader]);
    addAuditLog({ tableName: 'OrganizationLeader', recordId: id, action: 'CREATE', newValue: JSON.stringify(newLeader) });
  };

  const updateOrganizationLeader = (leader: OrganizationLeader) => {
    setOrganizationLeaders(prev => prev.map(l => (l.OrganizationLeaderId === leader.OrganizationLeaderId ? leader : l)));
    addAuditLog({ tableName: 'OrganizationLeader', recordId: leader.OrganizationLeaderId, action: 'UPDATE', newValue: JSON.stringify(leader) });
  };

  const deleteOrganizationLeader = (id: string) => {
    setOrganizationLeaders(prev => prev.filter(l => l.OrganizationLeaderId !== id));
    addAuditLog({ tableName: 'OrganizationLeader', recordId: id, action: 'DELETE' });
  };

  const toggleRolePermission = (roleId: string, permissionId: string) => {
    setRolePermissions(prev => {
      const exists = prev.some(rp => rp.RoleId === roleId && rp.PermissionId === permissionId);
      if (exists) {
        return prev.filter(rp => !(rp.RoleId === roleId && rp.PermissionId === permissionId));
      } else {
        return [...prev, { RoleId: roleId, PermissionId: permissionId }];
      }
    });

    addAuditLog({
      tableName: 'RolePermission',
      recordId: `${roleId}-${permissionId}`,
      action: 'UPDATE',
    });
  };

  const resetToDefaults = () => {
    localStorage.clear();
    setCompanies(initialCompanies);
    setDivisions(initialDivisions);
    setDepartments(initialDepartments);
    setSubDivisions(initialSubDivisions);
    setRoles(initialRoles);
    setRolePermissions(initialRolePermissions);
    setEmployees(initialEmployees);
    setOrganizationLeaders(initialOrganizationLeaders);
    setLeaderRoles(Array.from(new Set(initialRoles.map(r => r.Name))));
    setRecurringTodos(initialRecurringTodos);
    setDailyTodos(initialDailyTodos);
    setAuditLogs(initialAuditLogs);
    setTodoComments(initialTodoComments);
    setTodoAttachments(initialTodoAttachments);
    setSelectedEmployeeIdForModal(null);
    setCurrentEmployeeIdState('emp-001');
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const sendOutlookNotification = (dailyTodoId: string, customMessage?: string) => {
    const todo = dailyTodos.find(t => t.DailyTodoId === dailyTodoId);
    const assignedEmp = employees.find(e => e.EmployeeId === todo?.EmployeeId);
    const recTemplate = recurringTodos.find(r => r.RecurringTodoId === todo?.RecurringTodoId);
    const taskTitle = recTemplate?.Title || 'Daily Bank Goal';
    
    const recipientEmail = assignedEmp?.Email || 'staff@nibbank.et';
    const isOverdue = todo ? todo.TodoDate < selectedDate : false;
    const subject = isOverdue
      ? `[URGENT NIB OVERDUE] Action Required: ${taskTitle}`
      : `[NIB REMINDER] Upcoming Goal Deadline: ${taskTitle}`;

    addAuditLog({
      tableName: 'DailyTodo',
      recordId: dailyTodoId,
      action: 'NOTIFY',
      newValue: JSON.stringify({
        channel: 'Outlook M365 API',
        recipient: recipientEmail,
        subject,
        customMessage: customMessage || 'Overdue alert notification dispatched via Outlook.',
        timestamp: new Date().toISOString(),
      }),
    });

    return {
      success: true,
      recipientEmail,
      subject,
    };
  };

  return (
    <AppContext.Provider
      value={{
        companies,
        divisions,
        departments,
        subDivisions,
        roles,
        permissions,
        rolePermissions,
        employees,
        organizationLeaders,
        leaderRoles,
        recurringTodos,
        dailyTodos,
        auditLogs,
        todoComments,
        commentNotifications,
        todoAttachments,
        currentEmployee,
        selectedDate,
        activeTab,
        selectedEmployeeIdForModal,
        selectedTodoIdForModal,
        isSidebarCollapsed,
        isMobileMenuOpen,
        autoOutlookNotifEnabled,
        setCurrentEmployeeId,
        setSelectedDate,
        setActiveTab,
        setSelectedEmployeeIdForModal,
        setSelectedTodoIdForModal,
        openTaskDetailModal,
        markCommentNotifAsRead,
        markAllCommentNotifsAsRead,
        toggleSidebarCollapsed,
        setIsMobileMenuOpen,
        toggleMobileMenu,
        setAutoOutlookNotifEnabled,
        hasPermission,
        canAssignTasks,
        getAssignableEmployees,
        getImmediateSuperior,
        getAuthorizedEmployees,
        getAuthorizedDailyTodos,
        getAuthorizedRecurringTodos,
        getEmployeeLeaders,
        getDirectManager,
        canViewUserPerformance,
        canViewComment,
        isTaskOwner,
        isRecurringOwner,
        addLeaderRole,
        deleteLeaderRole,
        addTodoComment,
        addTodoAttachment,
        deleteTodoAttachment,
        addAuditLog,
        updateDailyTodoStatus,
        updateDailyTodo,
        deleteDailyTodo,
        createAdHocDailyTodo,
        sendOutlookNotification,
        createRecurringTodo,
        updateRecurringTodo,
        deleteRecurringTodo,
        executeCronGenerator,
        addCompany,
        updateCompany,
        addDivision,
        addDepartment,
        addSubDivision,
        addEmployee,
        updateEmployee,
        addOrganizationLeader,
        updateOrganizationLeader,
        deleteOrganizationLeader,
        addRole,
        deleteRole,
        toggleRolePermission,
        browserNotifPermission,
        requestBrowserNotificationPermission,
        sendBrowserPushNotification,
        isAuthenticated,
        login,
        logout,
        quickSwitchUser,
        resetToDefaults,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
