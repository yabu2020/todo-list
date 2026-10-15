import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Employee } from '../types';
import { UserDetailModal } from './UserDetailModal';
import {
  Users,
  Search,
  Plus,
  GitFork,
  Crown,
  Building2,
  Mail,
  Phone,
  Edit2,
  X,
  Eye,
} from 'lucide-react';

export const EmployeeDirectoryView: React.FC = () => {
  const {
    employees,
    roles,
    companies,
    divisions,
    departments,
    subDivisions,
    organizationLeaders,
    currentEmployee,
    addEmployee,
    updateEmployee,
    hasPermission,
    getAuthorizedEmployees,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [divisionFilter, setDivisionFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [selectedEmployeeIdForModal, setSelectedEmployeeIdForModal] = useState<string | null>(null);

  // Form State
  const [empNo, setEmpNo] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyId, setCompanyId] = useState(companies[0]?.CompanyId || '');
  const [divisionId, setDivisionId] = useState<string | null>(null);
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [subDivisionId, setSubDivisionId] = useState<string | null>(null);
  const [roleId, setRoleId] = useState(roles[0]?.RoleId || '');
  const [managerId, setManagerId] = useState<string | null>(null);

  const authorizedEmployees = getAuthorizedEmployees();
  const authorizedEmpIds = new Set(authorizedEmployees.map(e => e.EmployeeId));

  const filtered = employees.filter(emp => {
    // Restrict employee visibility strictly to the user's reporting hierarchy
    if (!authorizedEmpIds.has(emp.EmployeeId)) return false;

    if (companyFilter !== 'ALL' && emp.CompanyId !== companyFilter) return false;
    if (divisionFilter !== 'ALL' && emp.DivisionId !== divisionFilter) return false;
    if (departmentFilter !== 'ALL' && emp.DepartmentId !== departmentFilter) return false;
    if (roleFilter !== 'ALL' && emp.RoleId !== roleFilter) return false;

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      return (
        emp.FullName.toLowerCase().includes(term) ||
        emp.EmployeeNo.toLowerCase().includes(term) ||
        emp.Email.toLowerCase().includes(term)
      );
    }
    return true;
  });

  const getComp = (id: string) => companies.find(c => c.CompanyId === id);
  const getRole = (id: string) => roles.find(r => r.RoleId === id);
  const getDiv = (id: string | null) => divisions.find(d => d.DivisionId === id);
  const getDept = (id: string | null) => departments.find(d => d.DepartmentId === id);
  const getSub = (id: string | null) => subDivisions.find(s => s.SubDivisionId === id);
  const getManager = (id: string | null) => employees.find(e => e.EmployeeId === id);

  const handleOpenAdd = () => {
    setEditingEmp(null);
    setEmpNo(`NIB0010${employees.length + 1}`);
    setFullName('');
    setEmail('');
    setPhone('+251 911 000 000');
    setCompanyId(companies[0]?.CompanyId || '');
    setDivisionId(null);
    setDepartmentId(null);
    setSubDivisionId(null);
    setRoleId(roles[0]?.RoleId || '');
    setManagerId(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setEmpNo(emp.EmployeeNo);
    setFullName(emp.FullName);
    setEmail(emp.Email);
    setPhone(emp.Phone);
    setCompanyId(emp.CompanyId);
    setDivisionId(emp.DivisionId);
    setDepartmentId(emp.DepartmentId);
    setSubDivisionId(emp.SubDivisionId);
    setRoleId(emp.RoleId);
    setManagerId(emp.ManagerId);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !empNo) return;

    if (editingEmp) {
      updateEmployee({
        ...editingEmp,
        EmployeeNo: empNo,
        FullName: fullName,
        Email: email,
        Phone: phone,
        CompanyId: companyId,
        DivisionId: divisionId,
        DepartmentId: departmentId,
        SubDivisionId: subDivisionId,
        RoleId: roleId,
        ManagerId: managerId,
      });
    } else {
      addEmployee({
        EmployeeNo: empNo,
        FullName: fullName,
        Email: email,
        Phone: phone,
        CompanyId: companyId,
        DivisionId: divisionId,
        DepartmentId: departmentId,
        SubDivisionId: subDivisionId,
        RoleId: roleId,
        ManagerId: managerId,
        IsActive: true,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#8A4D1F]">
            Employee Directory & Goal Responsibilities
          </h2>
          <p className="text-xs text-slate-500">
            NIB Bank employee directory, manager assignments, and staff goal tracking.
          </p>
        </div>

        {hasPermission('MANAGE_EMPLOYEE') && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4 text-[#FDB913]" />
            <span>Add Employee</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search employee name, ID, or email..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#8A4D1F]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={companyFilter}
            onChange={e => setCompanyFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8A4D1F]"
          >
            <option value="ALL">All Branch Units</option>
            {companies.map(c => (
              <option key={c.CompanyId} value={c.CompanyId}>
                {c.CoCode} - {c.Name}
              </option>
            ))}
          </select>

          <select
            value={divisionFilter}
            onChange={e => setDivisionFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8A4D1F]"
          >
            <option value="ALL">All Divisions</option>
            {divisions.map(d => (
              <option key={d.DivisionId} value={d.DivisionId}>
                {d.Name}
              </option>
            ))}
          </select>

          <select
            value={departmentFilter}
            onChange={e => setDepartmentFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8A4D1F]"
          >
            <option value="ALL">All Departments</option>
            {departments.map(d => (
              <option key={d.DepartmentId} value={d.DepartmentId}>
                {d.Name}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8A4D1F]"
          >
            <option value="ALL">All Roles</option>
            {roles.map(r => (
              <option key={r.RoleId} value={r.RoleId}>
                {r.Name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee Table View */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Branch / Unit</th>
                <th className="px-4 py-3">Division & Department</th>
                <th className="px-4 py-3">Reports To</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(emp => {
                const comp = getComp(emp.CompanyId);
                const role = getRole(emp.RoleId);
                const div = getDiv(emp.DivisionId);
                const dept = getDept(emp.DepartmentId);
                const manager = getManager(emp.ManagerId);

                return (
                  <tr key={emp.EmployeeId} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800">{emp.FullName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{emp.EmployeeNo}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#8A4D1F]">{role?.Name}</td>
                    <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">
                      {comp?.CoCode} - {comp?.Name}
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-[11px]">
                      {div ? (
                        <div>
                          <span className="font-semibold text-slate-800">{div.Name}</span>
                          {dept && <div className="text-[10px] text-slate-500">{dept.Name}</div>}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Not Assigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-medium">
                      {manager ? manager.FullName : 'Top Level / Self'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-[11px] font-mono">{emp.Email}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedEmployeeIdForModal(emp.EmployeeId)}
                          className="flex items-center gap-1 text-[#8A4D1F] hover:text-[#723E18] font-bold text-xs bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200/70 transition-colors shadow-2xs"
                          title="View Employee Performance Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                        {hasPermission('MANAGE_EMPLOYEE') && (
                          <button
                            onClick={() => handleOpenEdit(emp)}
                            className="p-1 hover:bg-amber-50 text-[#8A4D1F] rounded transition-colors"
                            title="Edit Employee Profile"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* MODAL: Add / Edit Employee */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-[#8A4D1F]">
                {editingEmp ? 'Edit Employee Profile' : 'Add New Bank Employee'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Employee No *</label>
                  <input
                    type="text"
                    required
                    value={empNo}
                    onChange={e => setEmpNo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Role *</label>
                  <select
                    value={roleId}
                    onChange={e => setRoleId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  >
                    {roles.map(r => (
                      <option key={r.RoleId} value={r.RoleId}>
                        {r.Name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Reporting Manager</label>
                  <select
                    value={managerId || ''}
                    onChange={e => setManagerId(e.target.value || null)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  >
                    <option value="">-- None (Self / Top Manager) --</option>
                    {employees
                      .filter(e => e.EmployeeId !== editingEmp?.EmployeeId)
                      .map(e => (
                        <option key={e.EmployeeId} value={e.EmployeeId}>
                          {e.FullName} ({e.EmployeeNo})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Branch Unit / District *</label>
                <select
                  value={companyId}
                  onChange={e => setCompanyId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                >
                  {companies.map(c => (
                    <option key={c.CompanyId} value={c.CompanyId}>
                      {c.CoCode} - {c.Name} ({c.CompanyType})
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Org Structure Levels */}
              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Division (Optional)</label>
                  <select
                    value={divisionId || ''}
                    onChange={e => {
                      const val = e.target.value || null;
                      setDivisionId(val);
                      setDepartmentId(null);
                      setSubDivisionId(null);
                    }}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  >
                    <option value="">-- Unassigned --</option>
                    {divisions.map(d => (
                      <option key={d.DivisionId} value={d.DivisionId}>
                        {d.Name} ({d.DivisionCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Department (Optional)</label>
                  <select
                    value={departmentId || ''}
                    onChange={e => {
                      const val = e.target.value || null;
                      setDepartmentId(val);
                      setSubDivisionId(null);
                    }}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  >
                    <option value="">-- Unassigned --</option>
                    {departments
                      .filter(d => !divisionId || d.DivisionId === divisionId)
                      .map(d => (
                        <option key={d.DepartmentId} value={d.DepartmentId}>
                          {d.Name} ({d.DepartmentCode})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Sub-Division (Optional)</label>
                  <select
                    value={subDivisionId || ''}
                    onChange={e => setSubDivisionId(e.target.value || null)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  >
                    <option value="">-- Unassigned --</option>
                    {subDivisions
                      .filter(s => !departmentId || s.DepartmentId === departmentId)
                      .map(s => (
                        <option key={s.SubDivisionId} value={s.SubDivisionId}>
                          {s.Name} ({s.SubDivisionCode})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Detail Performance Modal */}
      {selectedEmployeeIdForModal && (
        <UserDetailModal
          employeeId={selectedEmployeeIdForModal}
          onClose={() => setSelectedEmployeeIdForModal(null)}
        />
      )}
    </div>
  );
};
