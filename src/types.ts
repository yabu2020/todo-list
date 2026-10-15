/**
 * NIB Bank Enterprise Todo & Compliance System Data Models
 * Matching the exact ER Schema specification
 */

export type CompanyType = 'HeadOffice' | 'District' | 'Branch';

export interface Company {
  CompanyId: string;
  ParentCompanyId: string | null;
  CoCode: string; // e.g. ET0010001 (Head Office), ET0010002 (District), ET0010003 (Branch)
  Name: string;
  CompanyType: CompanyType;
  Address: string;
  Region: string;
  City: string;
  IsActive: boolean;
  CreatedAt: string;
}

export interface Division {
  DivisionId: string;
  CompanyId: string;
  DivisionCode: string;
  Name: string;
  Description: string;
  IsActive: boolean;
  CreatedAt: string;
}

export interface Department {
  DepartmentId: string;
  DivisionId: string;
  DepartmentCode: string;
  Name: string;
  IsActive: boolean;
  CreatedAt: string;
}

export interface SubDivision {
  SubDivisionId: string;
  DepartmentId: string;
  SubDivisionCode: string;
  Name: string;
  IsActive: boolean;
  CreatedAt: string;
}

export interface Role {
  RoleId: string;
  Name: string;
  Description: string;
}

export type PermissionName =
  | 'CREATE_TODO'
  | 'UPDATE_TODO'
  | 'DELETE_TODO'
  | 'VIEW_EMPLOYEE'
  | 'MANAGE_EMPLOYEE'
  | 'VIEW_REPORT'
  | 'VIEW_AUDIT'
  | 'MANAGE_USER'
  | 'MANAGE_ORG'
  | 'EXECUTE_CRON';

export interface Permission {
  PermissionId: string;
  Name: PermissionName;
  Description: string;
}

export interface RolePermission {
  RoleId: string;
  PermissionId: string;
}

export interface Employee {
  EmployeeId: string;
  CompanyId: string;
  DivisionId: string | null;
  DepartmentId: string | null;
  SubDivisionId: string | null;
  RoleId: string;
  ManagerId: string | null; // Manager reporting hierarchy
  EmployeeNo: string; // e.g., NIB00101
  FullName: string;
  Email: string;
  Phone: string;
  IsActive: boolean;
  CreatedAt: string;
}

export type LeaderType = string;

export interface OrganizationLeader {
  OrganizationLeaderId: string;
  EmployeeId: string;
  DivisionId: string | null;
  DepartmentId: string | null;
  SubDivisionId: string | null;
  LeaderType: LeaderType;
  StartDate: string;
  EndDate: string | null;
  IsActive: boolean;
}

export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Critical' | 'Urgent';
export type FrequencyType = 'Daily' | 'Weekly' | 'Monthly';

export type TaskType = 'Work' | 'Personal' | 'Other';

export interface RecurringTodo {
  RecurringTodoId: string;
  CompanyId: string;
  AssignedEmployeeId: string;
  CreatedByEmployeeId: string;
  Title: string;
  Description: string;
  Priority: PriorityLevel;
  Frequency: FrequencyType;
  TargetTime?: string; // e.g. "17:00" (HH:mm)
  StartDate: string;
  EndDate: string | null;
  IsActive: boolean;
  CreatedAt: string;
  Streams?: string[];
  ScheduledDateMode?: 'Specific Date' | 'Unscheduled (Flexible)';
  TimeSlot?: string;
  IsRecurring?: boolean;
  TaskType?: TaskType;
}

export type DailyTodoStatus = 'Pending' | 'InProgress' | 'Review' | 'Completed' | 'Skipped' | 'Rejected' | 'Overdue';

export interface TodoComment {
  CommentId: string;
  DailyTodoId: string;
  AuthorEmployeeId: string;
  AuthorName: string;
  AuthorRoleName: string;
  Text: string;
  CreatedAt: string;
}

export interface CommentNotification {
  NotificationId: string;
  DailyTodoId: string;
  RecipientEmployeeId: string;
  AuthorEmployeeId: string;
  AuthorName: string;
  AuthorRoleName: string;
  TaskTitle: string;
  CommentPreview: string;
  CreatedAt: string;
  IsRead: boolean;
  Type: 'COMMENT' | 'REPLY' | 'ASSIGNMENT';
}

export interface TodoAttachment {
  AttachmentId: string;
  DailyTodoId: string;
  FileName: string;
  FileType: string;
  FileSize: string;
  UploadedByEmployeeId: string;
  UploadedAt: string;
  FileUrl?: string;
}

export interface DailyTodo {
  DailyTodoId: string;
  RecurringTodoId: string | null; // null if manually created ad-hoc task
  EmployeeId: string; // Assigned To
  CreatedByEmployeeId?: string; // Assigned By / Creator
  CompanyId: string;
  TodoDate: string; // YYYY-MM-DD
  TargetTime?: string; // e.g. "17:30" (HH:mm)
  Status: DailyTodoStatus;
  Comment: string;
  CompletedAt: string | null;
  CreatedAt: string;
  UpdatedAt: string;
  Title?: string;
  Description?: string;
  Priority?: PriorityLevel;
  Streams?: string[];
  ScheduledDateMode?: 'Specific Date' | 'Unscheduled (Flexible)';
  TimeSlot?: string;
  IsRecurring?: boolean;
  TaskType?: TaskType;
}

export type AuditAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'APPROVE'
  | 'VIEW'
  | 'STATUS_CHANGE'
  | 'NOTIFY';

export interface AuditLog {
  AuditLogId: string;
  CompanyId: string;
  EmployeeId: string;
  TableName: string;
  RecordId: string;
  Action: AuditAction;
  OldValue: string | null;
  NewValue: string | null;
  IPAddress: string;
  Device: string;
  CreatedAt: string;
}

export interface CustomLabel {
  id: string;
  name: string;
  color: string;
}

export interface StickyNoteTask {
  id: string;
  title: string;
  contentRich?: string;
  date: string; // YYYY-MM-DD or '' or 'Unscheduled'
  scheduledTimeSlot?: string;
  completed?: boolean;
  status?: DailyTodoStatus;
  priority?: PriorityLevel;
  tags?: string[];
  noteColor?: 'yellow' | 'orange' | 'brown' | 'silver' | 'emerald' | 'cyan' | 'purple';
  isRecurring?: boolean;
  recurringFrequency?: 'none' | 'daily' | 'weekdays' | 'weekly';
  canEditOrDelete?: boolean;
  createdByEmployeeId?: string;
}

