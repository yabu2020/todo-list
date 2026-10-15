import { pgTable, varchar, jsonb, timestamp, boolean, text } from "drizzle-orm/pg-core";

// 1. Key-Value App State Store
export const appStore = pgTable("app_store", {
  key: varchar("key", { length: 255 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 2. Companies Table
export const companies = pgTable("companies", {
  companyId: varchar("company_id", { length: 255 }).primaryKey(),
  code: varchar("code", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 3. Divisions Table
export const divisions = pgTable("divisions", {
  divisionId: varchar("division_id", { length: 255 }).primaryKey(),
  companyId: varchar("company_id", { length: 255 }).notNull(),
  code: varchar("code", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 4. Departments Table
export const departments = pgTable("departments", {
  departmentId: varchar("department_id", { length: 255 }).primaryKey(),
  divisionId: varchar("division_id", { length: 255 }).notNull(),
  code: varchar("code", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 5. Sub-Divisions Table
export const subDivisions = pgTable("sub_divisions", {
  subDivisionId: varchar("sub_division_id", { length: 255 }).primaryKey(),
  departmentId: varchar("department_id", { length: 255 }).notNull(),
  code: varchar("code", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 6. System Roles Table
export const roles = pgTable("roles", {
  roleId: varchar("role_id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 7. System Permissions Catalog Table
export const permissions = pgTable("permissions", {
  permissionId: varchar("permission_id", { length: 255 }).primaryKey(),
  code: varchar("code", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  module: varchar("module", { length: 100 }).notNull(),
  description: text("description"),
});

// 8. Role Permissions Junction Table
export const rolePermissions = pgTable("role_permissions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  roleId: varchar("role_id", { length: 255 }).notNull(),
  permissionId: varchar("permission_id", { length: 255 }).notNull(),
  data: jsonb("data"),
});

// 9. Employee Directory Table
export const employees = pgTable("employees", {
  employeeId: varchar("employee_id", { length: 255 }).primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  roleId: varchar("role_id", { length: 255 }),
  companyId: varchar("company_id", { length: 255 }),
  divisionId: varchar("division_id", { length: 255 }),
  departmentId: varchar("department_id", { length: 255 }),
  subDivisionId: varchar("sub_division_id", { length: 255 }),
  status: varchar("status", { length: 50 }).default("Active"),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 10. Organization Leaders Table
export const organizationLeaders = pgTable("organization_leaders", {
  id: varchar("id", { length: 255 }).primaryKey(),
  leaderTitle: varchar("leader_title", { length: 255 }).notNull(),
  leaderName: varchar("leader_name", { length: 255 }).notNull(),
  levelType: varchar("level_type", { length: 100 }).notNull(),
  entityId: varchar("entity_id", { length: 255 }).notNull(),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 11. Recurring Todos Template Table
export const recurringTodos = pgTable("recurring_todos", {
  recurringTodoId: varchar("recurring_todo_id", { length: 255 }).primaryKey(),
  title: text("title").notNull(),
  frequency: varchar("frequency", { length: 50 }).notNull(),
  assignedRoleId: varchar("assigned_role_id", { length: 255 }),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 12. Daily Executable Todos Table
export const dailyTodos = pgTable("daily_todos", {
  dailyTodoId: varchar("daily_todo_id", { length: 255 }).primaryKey(),
  employeeId: varchar("employee_id", { length: 255 }).notNull(),
  recurringTodoId: varchar("recurring_todo_id", { length: 255 }),
  todoDate: varchar("todo_date", { length: 50 }).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  comment: text("comment"),
  targetTime: varchar("target_time", { length: 20 }),
  data: jsonb("data").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// 13. System Audit Logs Table
export const auditLogs = pgTable("audit_logs", {
  logId: varchar("log_id", { length: 255 }).primaryKey(),
  employeeId: varchar("employee_id", { length: 255 }).notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  recordType: varchar("record_type", { length: 100 }).notNull(),
  recordId: varchar("record_id", { length: 255 }).notNull(),
  details: text("details"),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow(),
});

// 14. Todo Task Comments Table
export const todoComments = pgTable("todo_comments", {
  commentId: varchar("comment_id", { length: 255 }).primaryKey(),
  dailyTodoId: varchar("daily_todo_id", { length: 255 }).notNull(),
  employeeId: varchar("employee_id", { length: 255 }).notNull(),
  text: text("text").notNull(),
  data: jsonb("data"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// 15. Todo File Attachments Table
export const todoAttachments = pgTable("todo_attachments", {
  attachmentId: varchar("attachment_id", { length: 255 }).primaryKey(),
  dailyTodoId: varchar("daily_todo_id", { length: 255 }).notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileUrl: text("file_url"),
  data: jsonb("data"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});
