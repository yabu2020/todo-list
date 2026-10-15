import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Check, X, Shield, UserCheck, Plus, Trash2 } from 'lucide-react';

export const RolesPermissionsView: React.FC = () => {
  const {
    roles,
    permissions,
    rolePermissions,
    toggleRolePermission,
    currentEmployee,
    employees,
    companies,
    updateEmployee,
    addRole,
    deleteRole,
  } = useApp();

  const [isAddRoleModalOpen, setIsAddRoleModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const currentRole = roles.find(r => r.RoleId === currentEmployee.RoleId);
  const isAdmin =
    currentRole?.Name === 'System Admin' ||
    currentRole?.Name === 'CEO' ||
    currentRole?.Name === 'Board Member' ||
    currentRole?.Name === 'Board' ||
    currentEmployee.RoleId === 'role-admin' ||
    currentEmployee.RoleId === 'role-ceo' ||
    currentEmployee.RoleId === 'role-board';

  const handleRoleChange = (employeeId: string, newRoleId: string) => {
    const emp = employees.find(e => e.EmployeeId === employeeId);
    if (!emp) return;
    updateEmployee({
      ...emp,
      RoleId: newRoleId,
    });
  };

  const handleCreateRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    addRole(newRoleName.trim(), newRoleDesc.trim());
    setNewRoleName('');
    setNewRoleDesc('');
    setIsAddRoleModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#8A4D1F] flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#FDB913]" />
            <span>Admin & Role-Based Access Control (RBAC)</span>
          </h2>
          <p className="text-xs text-slate-500">
            Configure permissions for system roles and assign roles to bank employees.
          </p>
        </div>

        {!isAdmin && (
          <div className="bg-amber-50 border border-amber-200 text-[#8A4D1F] text-xs px-3 py-1.5 rounded-lg font-semibold">
            Viewing Mode: Editing permissions is restricted to System Administrators.
          </div>
        )}
      </div>

      {/* Role Descriptions Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
        {roles.map(r => (
          <div
            key={r.RoleId}
            className="bg-white border border-slate-200 rounded-lg p-2.5 text-center space-y-0.5"
          >
            <div className="font-bold text-xs text-[#8A4D1F] truncate">{r.Name}</div>
            <div className="text-[10px] text-slate-500 line-clamp-2">{r.Description}</div>
          </div>
        ))}
      </div>

      {/* Matrix Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="font-bold text-xs text-[#8A4D1F] uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#8A4D1F]" />
              <span>Unified System Roles & Permission Matrix</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Single unified roles list for security access, employee profiles, and organizational leadership titles.
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setIsAddRoleModalOpen(true)}
              className="flex items-center gap-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#FDB913]" />
              <span>Add System Role</span>
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 min-w-[220px]">Permission Name & Description</th>
                {roles.map(role => (
                  <th key={role.RoleId} className="px-3 py-3 text-center min-w-[120px]">
                    <div className="flex flex-col items-center justify-center gap-1">
                      <span className="font-bold text-[#8A4D1F] normal-case text-xs">{role.Name}</span>
                      {isAdmin && role.Name !== 'System Admin' && (
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete system role "${role.Name}"?`)) {
                              deleteRole(role.RoleId);
                            }
                          }}
                          className="text-slate-400 hover:text-red-600 transition-colors p-0.5"
                          title={`Delete role ${role.Name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {permissions.map(perm => (
                <tr key={perm.PermissionId} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#8A4D1F] font-mono text-xs">{perm.Name}</div>
                    <div className="text-[11px] text-slate-500">{perm.Description}</div>
                  </td>

                  {roles.map(role => {
                    const hasPerm = rolePermissions.some(
                      rp => rp.RoleId === role.RoleId && rp.PermissionId === perm.PermissionId
                    );
                    const isSystemAdminRole = role.Name === 'System Admin';

                    return (
                      <td key={role.RoleId} className="px-3 py-3 text-center">
                        <button
                          disabled={!isAdmin || isSystemAdminRole}
                          onClick={() => toggleRolePermission(role.RoleId, perm.PermissionId)}
                          className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-all ${
                            hasPerm
                              ? 'bg-[#8A4D1F] text-white font-bold'
                              : 'bg-slate-100 text-slate-300 border border-slate-200'
                          } ${!isAdmin || isSystemAdminRole ? 'cursor-not-allowed opacity-90' : 'cursor-pointer hover:scale-105'}`}
                          title={`${hasPerm ? 'Revoke' : 'Grant'} ${perm.Name} for ${role.Name}`}
                        >
                          {hasPerm ? <Check className="w-4 h-4 text-[#FDB913]" /> : <X className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Staff Role Assignments Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs space-y-0">
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="font-bold text-xs text-[#8A4D1F] uppercase tracking-wider flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-[#8A4D1F]" />
            <span>Staff Member Role Assignments</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Total Staff: {employees.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Staff Name & ID</th>
                <th className="px-4 py-2.5">Branch / Unit</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Assigned System Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map(emp => {
                const comp = companies.find(c => c.CompanyId === emp.CompanyId);
                const empRole = roles.find(r => r.RoleId === emp.RoleId);

                return (
                  <tr key={emp.EmployeeId} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-2.5">
                      <div className="font-bold text-slate-800">{emp.FullName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{emp.EmployeeNo}</div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {comp ? `${comp.Name} (${comp.CompanyType})` : 'N/A'}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 text-[11px] font-mono">{emp.Email}</td>
                    <td className="px-4 py-2.5">
                      {isAdmin ? (
                        <select
                          value={emp.RoleId}
                          onChange={e => handleRoleChange(emp.EmployeeId, e.target.value)}
                          className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold text-[#8A4D1F] focus:outline-none focus:border-[#8A4D1F]"
                        >
                          {roles.map(r => (
                            <option key={r.RoleId} value={r.RoleId}>
                              {r.Name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="inline-block px-2.5 py-1 bg-amber-50 text-[#8A4D1F] border border-amber-200 rounded-md font-semibold text-[11px]">
                          {empRole?.Name || 'Unknown'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add New System Role */}
      {isAddRoleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#8A4D1F]" />
                <h3 className="text-base font-bold text-[#8A4D1F]">Create New System Role</h3>
              </div>
              <button onClick={() => setIsAddRoleModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRoleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">System Role Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Compliance Officer, Regional Auditor, Chief Executive"
                  value={newRoleName}
                  onChange={e => setNewRoleName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Role Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe key duties or governance scope for this role..."
                  value={newRoleDesc}
                  onChange={e => setNewRoleDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddRoleModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 font-semibold rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold rounded-lg shadow-xs"
                >
                  Create System Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
