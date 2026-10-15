import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CompanyType, LeaderType } from '../types';
import {
  Building2,
  Crown,
  Plus,
  Trash2,
  X,
  Layers,
  Users,
  TrendingUp,
  CheckCircle2,
  Briefcase,
  ChevronRight,
  ChevronDown,
  MapPin,
  UserCheck,
  Tag,
  Settings,
} from 'lucide-react';

export const OrgHierarchyView: React.FC = () => {
  const {
    companies,
    divisions,
    departments,
    subDivisions,
    employees,
    organizationLeaders,
    leaderRoles,
    dailyTodos,
    roles,
    addCompany,
    addDivision,
    addDepartment,
    addSubDivision,
    addOrganizationLeader,
    deleteOrganizationLeader,
    addLeaderRole,
    deleteLeaderRole,
    hasPermission,
    setSelectedEmployeeIdForModal,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'company' | 'division' | 'leaders'>('analytics');

  // Collapsible Hierarchy Tree State
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'head-office': true,
    'div-div-001': true,
    'dist-comp-002': true,
  });

  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const expandAllNodes = () => {
    const allState: Record<string, boolean> = {
      'head-office': true,
    };
    divisions.forEach(d => {
      allState[`div-${d.DivisionId}`] = true;
      departments.filter(dept => dept.DivisionId === d.DivisionId).forEach(dept => {
        allState[`dept-${dept.DepartmentId}`] = true;
      });
    });
    companies.forEach(c => {
      allState[`comp-${c.CompanyId}`] = true;
      allState[`dist-${c.CompanyId}`] = true;
    });
    setExpandedNodes(allState);
  };

  const collapseAllNodes = () => {
    setExpandedNodes({});
  };

  // Modals state
  const [isCompModalOpen, setIsCompModalOpen] = useState(false);
  const [isDivModalOpen, setIsDivModalOpen] = useState(false);
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [isSubDivModalOpen, setIsSubDivModalOpen] = useState(false);
  const [isLeaderModalOpen, setIsLeaderModalOpen] = useState(false);
  const [isManageRolesModalOpen, setIsManageRolesModalOpen] = useState(false);

  // Form states
  const [coCode, setCoCode] = useState('');
  const [coName, setCoName] = useState('');
  const [coType, setCoType] = useState<CompanyType>('Branch');
  const [parentCoId, setParentCoId] = useState<string | null>(companies[0]?.CompanyId || null);

  // Leader Form
  const [leaderEmpId, setLeaderEmpId] = useState(employees[0]?.EmployeeId || '');
  const [leaderOrgLevel, setLeaderOrgLevel] = useState<'division' | 'department' | 'subdivision' | 'company'>('division');
  const [leaderCompanyId, setLeaderCompanyId] = useState<string | null>(companies[0]?.CompanyId || null);
  const [leaderDivId, setLeaderDivId] = useState<string | null>(divisions[0]?.DivisionId || null);
  const [leaderDeptId, setLeaderDeptId] = useState<string | null>(null);
  const [leaderSubDivId, setLeaderSubDivId] = useState<string | null>(null);
  const [leaderType, setLeaderType] = useState<string>(leaderRoles[0] || 'Chief');
  const [customLeaderType, setCustomLeaderType] = useState<string>('');
  const [newRoleInput, setNewRoleInput] = useState<string>('');
  const [leaderLevelFilter, setLeaderLevelFilter] = useState<'ALL' | 'company' | 'division' | 'department' | 'subdivision'>('ALL');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('ALL');

  // Division Form
  const [divCode, setDivCode] = useState('');
  const [divName, setDivName] = useState('');

  // Department Form
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [deptDivId, setDeptDivId] = useState(divisions[0]?.DivisionId || '');

  // SubDivision Form
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subDeptId, setSubDeptId] = useState(departments[0]?.DepartmentId || '');

  const getEmp = (id: string) => employees.find(e => e.EmployeeId === id);

  const handleCreateCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coCode || !coName) return;

    addCompany({
      CoCode: coCode,
      Name: coName,
      CompanyType: coType,
      ParentCompanyId: coType === 'HeadOffice' ? null : parentCoId,
      Address: 'Addis Ababa',
      City: 'Addis Ababa',
      Region: 'Central',
      IsActive: true,
    });

    setIsCompModalOpen(false);
    setCoCode('');
    setCoName('');
  };

  const handleCreateLeader = (e: React.FormEvent) => {
    e.preventDefault();
    const finalRole = leaderType === 'CUSTOM' ? customLeaderType.trim() : leaderType;
    if (!finalRole) return;

    if (leaderType === 'CUSTOM' && customLeaderType.trim()) {
      addLeaderRole(customLeaderType.trim());
    }

    addOrganizationLeader({
      EmployeeId: leaderEmpId,
      DivisionId: leaderOrgLevel === 'division' ? leaderDivId : null,
      DepartmentId: leaderOrgLevel === 'department' ? leaderDeptId : null,
      SubDivisionId: leaderOrgLevel === 'subdivision' ? leaderSubDivId : null,
      LeaderType: finalRole,
      StartDate: new Date().toISOString().split('T')[0],
      EndDate: null,
      IsActive: true,
    });

    setIsLeaderModalOpen(false);
    setCustomLeaderType('');
  };

  const handleCreateDivision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!divCode || !divName) return;
    addDivision({
      CompanyId: companies[0].CompanyId,
      DivisionCode: divCode,
      Name: divName,
      Description: '',
      IsActive: true,
    });
    setIsDivModalOpen(false);
    setDivCode('');
    setDivName('');
  };

  const handleCreateDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptCode || !deptName) return;
    addDepartment({
      DivisionId: deptDivId,
      DepartmentCode: deptCode,
      Name: deptName,
      IsActive: true,
    });
    setIsDeptModalOpen(false);
    setDeptCode('');
    setDeptName('');
  };

  const handleCreateSubDivision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subCode || !subName) return;
    addSubDivision({
      DepartmentId: subDeptId,
      SubDivisionCode: subCode,
      Name: subName,
      IsActive: true,
    });
    setIsSubDivModalOpen(false);
    setSubCode('');
    setSubName('');
  };

  const headOffice = companies.find(c => c.CompanyType === 'HeadOffice');
  const childUnits = companies.filter(c => c.CompanyType !== 'HeadOffice');

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#8A4D1F]">
            Organizational Architecture & Leadership Structure
          </h2>
          <p className="text-xs text-slate-500">
            NIB Bank Head Office, Districts, Branches, Divisions, and Leader Assignments.
          </p>
        </div>

        {/* Sub Navigation */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1 ${
              activeSubTab === 'analytics' ? 'bg-[#8A4D1F] text-white font-bold' : 'text-slate-600'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-[#FDB913]" />
            <span>Unit Hierarchy & Analytics</span>
          </button>
          <button
            onClick={() => setActiveSubTab('company')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
              activeSubTab === 'company' ? 'bg-[#8A4D1F] text-white font-bold' : 'text-slate-600'
            }`}
          >
            Branch Units
          </button>
          <button
            onClick={() => setActiveSubTab('division')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
              activeSubTab === 'division' ? 'bg-[#8A4D1F] text-white font-bold' : 'text-slate-600'
            }`}
          >
            Divisions & Depts
          </button>
          <button
            onClick={() => setActiveSubTab('leaders')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
              activeSubTab === 'leaders' ? 'bg-[#8A4D1F] text-white font-bold' : 'text-slate-600'
            }`}
          >
            Leader Assignments
          </button>
        </div>
      </div>

      {/* SUB TAB 0: ORGANIZATIONAL HIERARCHY & UNIT ANALYTICS */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-6">
          {/* Top Metric Summary Cards across Org Levels */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Enterprise Divisions</div>
              <div className="text-xl font-black text-[#8A4D1F] mt-1">{divisions.length} Divisions</div>
              <p className="text-[10px] text-slate-500 mt-0.5">Head office units</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Departments</div>
              <div className="text-xl font-black text-[#8A4D1F] mt-1">{departments.length} Depts</div>
              <p className="text-[10px] text-slate-500 mt-0.5">Operational depts</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Districts</div>
              <div className="text-xl font-black text-[#8A4D1F] mt-1">
                {companies.filter(c => c.CompanyType === 'District').length} Districts
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Regional hubs</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Branches</div>
              <div className="text-xl font-black text-[#8A4D1F] mt-1">
                {companies.filter(c => c.CompanyType === 'Branch').length} Branches
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Active retail branches</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs col-span-2 sm:col-span-1">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Total Staff</div>
              <div className="text-xl font-black text-slate-900 mt-1">{employees.length} Staff</div>
              <p className="text-[10px] text-slate-500 mt-0.5">{organizationLeaders.length} Unit Chiefs</p>
            </div>
          </div>

          {/* Organizational Breakdown Tree */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-5">
            {/* Header & Expand/Collapse Controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#8A4D1F] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>Collapsible Organizational Hierarchy</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Interactive top-to-bottom tree view from Head Office down to Divisions, Departments, Districts, Branches & Staff.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={expandAllNodes}
                  className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-[#8A4D1F] border border-amber-200 text-xs font-bold rounded-lg transition-colors"
                >
                  Expand All
                </button>
                <button
                  onClick={collapseAllNodes}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors"
                >
                  Collapse All
                </button>
              </div>
            </div>

            {/* LEVEL 1: HEAD OFFICE ROOT NODE */}
            {(() => {
              const headOfficeComp = companies.find(c => c.CompanyType === 'HeadOffice') || companies[0];
              const isHOExpanded = !!expandedNodes['head-office'];
              const hoLeaders = organizationLeaders.filter(l => l.CompanyId === headOfficeComp.CompanyId);

              return (
                <div className="border-2 border-[#8A4D1F]/30 rounded-2xl bg-amber-50/20 overflow-hidden shadow-xs">
                  {/* Head Office Banner / Bar */}
                  <div
                    onClick={() => toggleNode('head-office')}
                    className="p-4 bg-[#8A4D1F] text-white flex items-center justify-between cursor-pointer hover:bg-[#723E18] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#FDB913] text-[#8A4D1F] font-black flex items-center justify-center text-sm shadow-xs shrink-0">
                        HO
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm sm:text-base tracking-tight text-white">
                            {headOfficeComp.Name}
                          </span>
                          <span className="bg-[#FDB913] text-[#1C1917] font-mono text-[10px] font-black px-2 py-0.5 rounded uppercase">
                            Level 1: Head Office
                          </span>
                        </div>
                        <p className="text-xs text-amber-200/90 mt-0.5">
                          {headOfficeComp.Address} • {employees.length} Total Enterprise Staff
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="hidden sm:inline-block text-xs text-amber-200 font-medium">
                        {isHOExpanded ? 'Click to collapse' : 'Click to expand'}
                      </span>
                      {isHOExpanded ? (
                        <ChevronDown className="w-5 h-5 text-[#FDB913]" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-[#FDB913]" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Head Office Body */}
                  {isHOExpanded && (
                    <div className="p-4 sm:p-5 space-y-6 bg-white">
                      {/* SECTION 1: DIVISIONS & DEPARTMENTS */}
                      <div className="space-y-4">
                        <div
                          onClick={() => toggleNode('divisions-section')}
                          className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-xl cursor-pointer hover:bg-amber-100/70 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <Layers className="w-4 h-4 text-[#8A4D1F]" />
                            <h4 className="font-bold text-xs sm:text-sm text-[#8A4D1F] uppercase tracking-wider">
                              Level 2: Head Office Divisions & Departments ({divisions.length} Divisions)
                            </h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-amber-800">
                              {divisions.length} Divisions • {departments.length} Depts
                            </span>
                            {expandedNodes['divisions-section'] !== false ? (
                              <ChevronDown className="w-4 h-4 text-[#8A4D1F]" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#8A4D1F]" />
                            )}
                          </div>
                        </div>

                        {expandedNodes['divisions-section'] !== false && (
                          <div className="pl-2 sm:pl-4 border-l-2 border-amber-300 space-y-3">
                            {divisions.map(div => {
                              const isDivExpanded = !!expandedNodes[`div-${div.DivisionId}`];
                              const divEmps = employees.filter(e => e.DivisionId === div.DivisionId);
                              const divEmpIds = divEmps.map(e => e.EmployeeId);
                              const divTodos = dailyTodos.filter(t => divEmpIds.includes(t.EmployeeId));
                              const divDone = divTodos.filter(t => t.Status === 'Completed').length;
                              const divRate = divTodos.length > 0 ? Math.round((divDone / divTodos.length) * 100) : 0;

                              const divLeaderRel = organizationLeaders.find(l => l.DivisionId === div.DivisionId);
                              const divLeaderEmp = divLeaderRel ? employees.find(e => e.EmployeeId === divLeaderRel.EmployeeId) : null;
                              const childDepts = departments.filter(d => d.DivisionId === div.DivisionId);

                              return (
                                <div
                                  key={div.DivisionId}
                                  className="border border-slate-200 rounded-xl bg-slate-50/80 overflow-hidden shadow-2xs"
                                >
                                  {/* Division Header Bar */}
                                  <div
                                    onClick={() => toggleNode(`div-${div.DivisionId}`)}
                                    className="p-3 bg-white hover:bg-slate-50 flex items-center justify-between cursor-pointer border-b border-slate-100 transition-colors"
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <span className="font-mono text-xs bg-[#8A4D1F] text-white px-2 py-0.5 rounded font-extrabold">
                                        {div.DivisionCode}
                                      </span>
                                      <div>
                                        <h5 className="font-bold text-slate-900 text-xs sm:text-sm">{div.Name}</h5>
                                        <p className="text-[10px] text-slate-500">
                                          Chief: {divLeaderEmp ? divLeaderEmp.FullName : 'Unassigned'} • {divEmps.length} Staff
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                        {divRate}% Completed
                                      </span>
                                      {isDivExpanded ? (
                                        <ChevronDown className="w-4 h-4 text-slate-600" />
                                      ) : (
                                        <ChevronRight className="w-4 h-4 text-slate-600" />
                                      )}
                                    </div>
                                  </div>

                                  {/* Expanded Division Body (Departments & Staff) */}
                                  {isDivExpanded && (
                                    <div className="p-3 sm:p-4 space-y-3 bg-slate-50">
                                      {childDepts.length > 0 ? (
                                        <div className="space-y-2">
                                          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                            Level 3: Departments in {div.Name} ({childDepts.length}):
                                          </div>

                                          {childDepts.map(dept => {
                                            const isDeptExpanded = !!expandedNodes[`dept-${dept.DepartmentId}`];
                                            const deptEmps = employees.filter(e => e.DepartmentId === dept.DepartmentId);
                                            const deptEmpIds = deptEmps.map(e => e.EmployeeId);
                                            const deptTodos = dailyTodos.filter(t => deptEmpIds.includes(t.EmployeeId));
                                            const deptDone = deptTodos.filter(t => t.Status === 'Completed').length;
                                            const deptRate = deptTodos.length > 0 ? Math.round((deptDone / deptTodos.length) * 100) : 0;

                                            return (
                                              <div
                                                key={dept.DepartmentId}
                                                className="border border-slate-200 rounded-lg bg-white overflow-hidden"
                                              >
                                                {/* Department Header */}
                                                <div
                                                  onClick={() => toggleNode(`dept-${dept.DepartmentId}`)}
                                                  className="p-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                                                >
                                                  <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold border border-slate-200">
                                                      {dept.DepartmentCode}
                                                    </span>
                                                    <span className="font-semibold text-slate-800 text-xs">{dept.Name}</span>
                                                  </div>

                                                  <div className="flex items-center gap-2 text-[11px]">
                                                    <span className="text-slate-500 font-medium">
                                                      {deptEmps.length} staff • {deptRate}% done
                                                    </span>
                                                    {isDeptExpanded ? (
                                                      <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                                                    ) : (
                                                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                                                    )}
                                                  </div>
                                                </div>

                                                {/* Level 4: Department Staff List */}
                                                {isDeptExpanded && (
                                                  <div className="p-2.5 bg-slate-50/70 border-t border-slate-100 space-y-1.5">
                                                    <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                                      Level 4: Assigned Department Staff ({deptEmps.length}):
                                                    </div>
                                                    {deptEmps.length > 0 ? (
                                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {deptEmps.map(emp => {
                                                          const empRole = roles.find(r => r.RoleId === emp.RoleId);
                                                          const empTodos = dailyTodos.filter(t => t.EmployeeId === emp.EmployeeId);
                                                          const empDone = empTodos.filter(t => t.Status === 'Completed').length;

                                                          return (
                                                            <div
                                                              key={emp.EmployeeId}
                                                              onClick={() => setSelectedEmployeeIdForModal(emp.EmployeeId)}
                                                              className="p-2 bg-white rounded-md border border-slate-200 hover:border-[#8A4D1F] cursor-pointer transition-colors flex items-center justify-between text-xs"
                                                            >
                                                              <div className="flex items-center gap-2 truncate">
                                                                <div className="w-6 h-6 rounded-full bg-[#8A4D1F] text-amber-200 font-bold flex items-center justify-center text-[10px] shrink-0">
                                                                  {emp.FullName.charAt(0)}
                                                                </div>
                                                                <div className="truncate">
                                                                  <div className="font-bold text-slate-800 text-xs truncate">
                                                                    {emp.FullName}
                                                                  </div>
                                                                  <div className="text-[10px] text-slate-500">{empRole?.Name}</div>
                                                                </div>
                                                              </div>

                                                              <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 shrink-0">
                                                                {empDone}/{empTodos.length} Tasks
                                                              </span>
                                                            </div>
                                                          );
                                                        })}
                                                      </div>
                                                    ) : (
                                                      <p className="text-[11px] text-slate-400 italic p-1">No staff directly assigned to this department</p>
                                                    )}
                                                  </div>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      ) : (
                                        <p className="text-xs text-slate-400 italic">No departments under this division</p>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* SECTION 2: DISTRICTS & BRANCH NETWORK */}
                      <div className="space-y-4 pt-3 border-t border-slate-200">
                        <div
                          onClick={() => toggleNode('districts-section')}
                          className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-xl cursor-pointer hover:bg-amber-100/70 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-[#8A4D1F]" />
                            <h4 className="font-bold text-xs sm:text-sm text-[#8A4D1F] uppercase tracking-wider">
                              Level 2: Regional Districts & Branch Network ({companies.filter(c => c.CompanyType === 'District').length} Districts)
                            </h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-amber-800">
                              {companies.filter(c => c.CompanyType === 'District').length} Districts • {companies.filter(c => c.CompanyType === 'Branch').length} Branches
                            </span>
                            {expandedNodes['districts-section'] !== false ? (
                              <ChevronDown className="w-4 h-4 text-[#8A4D1F]" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#8A4D1F]" />
                            )}
                          </div>
                        </div>

                        {expandedNodes['districts-section'] !== false && (
                          <div className="pl-2 sm:pl-4 border-l-2 border-amber-300 space-y-3">
                            {companies
                              .filter(c => c.CompanyType === 'District')
                              .map(district => {
                                const isDistExpanded = !!expandedNodes[`dist-${district.CompanyId}`];
                                const childBranches = companies.filter(
                                  c => c.CompanyType === 'Branch' && c.ParentCompanyId === district.CompanyId
                                );
                                const distEmps = employees.filter(e => e.CompanyId === district.CompanyId || childBranches.some(b => b.CompanyId === e.CompanyId));

                                return (
                                  <div
                                    key={district.CompanyId}
                                    className="border border-slate-200 rounded-xl bg-slate-50/80 overflow-hidden shadow-2xs"
                                  >
                                    {/* District Header */}
                                    <div
                                      onClick={() => toggleNode(`dist-${district.CompanyId}`)}
                                      className="p-3 bg-white hover:bg-slate-50 flex items-center justify-between cursor-pointer border-b border-slate-100 transition-colors"
                                    >
                                      <div className="flex items-center gap-2.5">
                                        <span className="font-mono text-xs bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded font-extrabold">
                                          {district.CoCode}
                                        </span>
                                        <div>
                                          <h5 className="font-bold text-slate-900 text-xs sm:text-sm">{district.Name}</h5>
                                          <p className="text-[10px] text-slate-500">
                                            {district.City} • {childBranches.length} Branches • {distEmps.length} Total Staff
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-3">
                                        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                          {childBranches.length} Branches
                                        </span>
                                        {isDistExpanded ? (
                                          <ChevronDown className="w-4 h-4 text-slate-600" />
                                        ) : (
                                          <ChevronRight className="w-4 h-4 text-slate-600" />
                                        )}
                                      </div>
                                    </div>

                                    {/* Expanded District Body (Branches) */}
                                    {isDistExpanded && (
                                      <div className="p-3 sm:p-4 space-y-3 bg-slate-50">
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                          Level 3: Branches in {district.Name} ({childBranches.length}):
                                        </div>

                                        {childBranches.length > 0 ? (
                                          <div className="space-y-2">
                                            {childBranches.map(branch => {
                                              const isBranchExpanded = !!expandedNodes[`branch-${branch.CompanyId}`];
                                              const branchEmps = employees.filter(e => e.CompanyId === branch.CompanyId);
                                              const branchTodos = dailyTodos.filter(t => t.CompanyId === branch.CompanyId);
                                              const branchDone = branchTodos.filter(t => t.Status === 'Completed').length;
                                              const branchRate = branchTodos.length > 0 ? Math.round((branchDone / branchTodos.length) * 100) : 0;

                                              return (
                                                <div
                                                  key={branch.CompanyId}
                                                  className="border border-slate-200 rounded-lg bg-white overflow-hidden"
                                                >
                                                  {/* Branch Header */}
                                                  <div
                                                    onClick={() => toggleNode(`branch-${branch.CompanyId}`)}
                                                    className="p-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                                                  >
                                                    <div className="flex items-center gap-2">
                                                      <span className="font-mono text-[10px] bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded font-bold border border-amber-200">
                                                        {branch.CoCode}
                                                      </span>
                                                      <div>
                                                        <span className="font-semibold text-slate-800 text-xs block">{branch.Name}</span>
                                                        <span className="text-[10px] text-slate-400 block">{branch.Address}</span>
                                                      </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 text-[11px]">
                                                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                                        {branchRate}% Done
                                                      </span>
                                                      <span className="text-slate-500 font-medium">
                                                        {branchEmps.length} Staff
                                                      </span>
                                                      {isBranchExpanded ? (
                                                        <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                                                      ) : (
                                                        <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                                                      )}
                                                    </div>
                                                  </div>

                                                  {/* Level 4: Branch Staff List */}
                                                  {isBranchExpanded && (
                                                    <div className="p-2.5 bg-slate-50/70 border-t border-slate-100 space-y-1.5">
                                                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                                        Level 4: Branch Staff Personnel ({branchEmps.length}):
                                                      </div>

                                                      {branchEmps.length > 0 ? (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                          {branchEmps.map(emp => {
                                                            const empRole = roles.find(r => r.RoleId === emp.RoleId);
                                                            const empTodos = dailyTodos.filter(t => t.EmployeeId === emp.EmployeeId);
                                                            const empDone = empTodos.filter(t => t.Status === 'Completed').length;

                                                            return (
                                                              <div
                                                                key={emp.EmployeeId}
                                                                onClick={() => setSelectedEmployeeIdForModal(emp.EmployeeId)}
                                                                className="p-2 bg-white rounded-md border border-slate-200 hover:border-[#8A4D1F] cursor-pointer transition-colors flex items-center justify-between text-xs"
                                                              >
                                                                <div className="flex items-center gap-2 truncate">
                                                                  <div className="w-6 h-6 rounded-full bg-[#8A4D1F] text-amber-200 font-bold flex items-center justify-center text-[10px] shrink-0">
                                                                    {emp.FullName.charAt(0)}
                                                                  </div>
                                                                  <div className="truncate">
                                                                    <div className="font-bold text-slate-800 text-xs truncate">
                                                                      {emp.FullName}
                                                                    </div>
                                                                    <div className="text-[10px] text-slate-500">{empRole?.Name}</div>
                                                                  </div>
                                                                </div>

                                                                <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 shrink-0">
                                                                  {empDone}/{empTodos.length} Tasks
                                                                </span>
                                                              </div>
                                                            );
                                                          })}
                                                        </div>
                                                      ) : (
                                                        <p className="text-[11px] text-slate-400 italic p-1">No staff directly assigned to this branch</p>
                                                      )}
                                                    </div>
                                                  )}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        ) : (
                                          <p className="text-xs text-slate-400 italic">No branches under this district</p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* SUB TAB 1: COMPANY UNITS */}
      {activeSubTab === 'company' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#8A4D1F]">Branch & District Hierarchy</h3>
            {hasPermission('MANAGE_ORG') && (
              <button
                onClick={() => setIsCompModalOpen(true)}
                className="flex items-center gap-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs"
              >
                <Plus className="w-4 h-4 text-[#FDB913]" />
                <span>Add Company Unit</span>
              </button>
            )}
          </div>

          {/* Head Office Card */}
          {headOffice && (
            <div className="bg-white border-2 border-[#8A4D1F] rounded-xl p-4 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-[#8A4D1F] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                    {headOffice.CoCode}
                  </span>
                  <h4 className="text-base font-bold text-slate-800 mt-1">{headOffice.Name}</h4>
                </div>
                <span className="bg-[#8A4D1F] text-[#FDB913] text-xs font-bold px-2.5 py-1 rounded">
                  HEAD OFFICE
                </span>
              </div>
              <p className="text-xs text-slate-500">Parent node for all Districts, Branches, and Divisions.</p>
            </div>
          )}

          {/* Child Units List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {childUnits.map(unit => (
              <div key={unit.CompanyId} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#8A4D1F] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                    {unit.CoCode}
                  </span>
                  <span className="bg-amber-50 text-[#8A4D1F] border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                    {unit.CompanyType}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-800">{unit.Name}</h4>
                <div className="text-xs text-slate-500 font-mono pt-2 border-t border-slate-100">
                  {unit.Address}, {unit.City}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB TAB 2: DIVISIONS & DEPTS */}
      {activeSubTab === 'division' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <h3 className="text-sm font-bold text-[#8A4D1F]">Head Office Divisions & Sub-Units</h3>
            {hasPermission('MANAGE_ORG') && (
              <div className="flex gap-2 text-xs">
                <button
                  onClick={() => setIsDivModalOpen(true)}
                  className="bg-[#8A4D1F] text-white font-bold px-3 py-1.5 rounded-lg shadow-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#FDB913]" /> Division
                </button>
                <button
                  onClick={() => setIsDeptModalOpen(true)}
                  className="bg-slate-100 hover:bg-slate-200 text-[#8A4D1F] font-semibold px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#8A4D1F]" /> Department
                </button>
                <button
                  onClick={() => setIsSubDivModalOpen(true)}
                  className="bg-slate-100 hover:bg-slate-200 text-[#8A4D1F] font-semibold px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#8A4D1F]" /> Sub-Division
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {divisions.map(div => {
              const divDepts = departments.filter(d => d.DivisionId === div.DivisionId);

              return (
                <div key={div.DivisionId} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#FDB913] bg-[#8A4D1F] px-2 py-0.5 rounded">
                        {div.DivisionCode}
                      </span>
                      <h4 className="font-bold text-sm text-slate-800">{div.Name}</h4>
                    </div>
                    <span className="text-xs text-slate-500 font-semibold">{divDepts.length} Departments</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-2">
                    {divDepts.map(dept => {
                      const deptSubs = subDivisions.filter(s => s.DepartmentId === dept.DepartmentId);

                      return (
                        <div key={dept.DepartmentId} className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#8A4D1F]">{dept.Name}</span>
                            <span className="font-mono text-[10px] text-slate-500">({dept.DepartmentCode})</span>
                          </div>

                          {deptSubs.length > 0 && (
                            <div className="pl-3 border-l-2 border-[#FDB913] space-y-1 pt-1">
                              {deptSubs.map(sub => (
                                <div key={sub.SubDivisionId} className="text-[11px] text-slate-600 font-medium">
                                  • {sub.Name} <code className="text-[10px] text-slate-400">({sub.SubDivisionCode})</code>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB TAB 3: LEADER ASSIGNMENTS */}
      {activeSubTab === 'leaders' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#8A4D1F]">Multi-Level Enterprise Leaders & Chiefs</h3>
              <p className="text-[11px] text-slate-500">Manage dynamic leadership assignments across Divisions, Departments, Sub-Divisions, and Branch/District Companies.</p>
            </div>
            {hasPermission('MANAGE_ORG') && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsManageRolesModalOpen(true)}
                  className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-[#8A4D1F] border border-amber-200 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
                >
                  <Tag className="w-3.5 h-3.5 text-[#8A4D1F]" />
                  <span>Manage System & Leader Roles</span>
                </button>
                <button
                  onClick={() => setIsLeaderModalOpen(true)}
                  className="flex items-center gap-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs"
                >
                  <Plus className="w-4 h-4 text-[#FDB913]" />
                  <span>Assign Leader Role</span>
                </button>
              </div>
            )}
          </div>

          {/* Level Filter & Dynamic Role Filter Tabs */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {[
                { id: 'ALL', label: 'All Levels' },
                { id: 'division', label: 'Division Level' },
                { id: 'department', label: 'Department Level' },
                { id: 'subdivision', label: 'Sub-Division Level' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setLeaderLevelFilter(f.id as any)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                    leaderLevelFilter === f.id
                      ? 'bg-[#8A4D1F] text-white shadow-2xs font-bold'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 pr-1">
                Dynamic Role:
              </span>
              <button
                onClick={() => setSelectedRoleFilter('ALL')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  selectedRoleFilter === 'ALL'
                    ? 'bg-amber-100 text-[#8A4D1F] font-bold border border-amber-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All Roles ({organizationLeaders.length})
              </button>
              {leaderRoles.map(r => {
                const count = organizationLeaders.filter(l => l.LeaderType.toLowerCase() === r.toLowerCase()).length;
                return (
                  <button
                    key={r}
                    onClick={() => setSelectedRoleFilter(r)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      selectedRoleFilter === r
                        ? 'bg-amber-100 text-[#8A4D1F] font-bold border border-amber-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {r} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Leader Employee</th>
                  <th className="px-4 py-3">Leader Title</th>
                  <th className="px-4 py-3">Org Scope / Level</th>
                  <th className="px-4 py-3">Assigned Target Unit</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {organizationLeaders
                  .filter(leader => {
                    if (leaderLevelFilter === 'division') return !!leader.DivisionId;
                    if (leaderLevelFilter === 'department') return !!leader.DepartmentId;
                    if (leaderLevelFilter === 'subdivision') return !!leader.SubDivisionId;
                    return true;
                  })
                  .filter(leader => {
                    if (selectedRoleFilter === 'ALL') return true;
                    return leader.LeaderType.toLowerCase() === selectedRoleFilter.toLowerCase();
                  })
                  .map(leader => {
                    const emp = getEmp(leader.EmployeeId);
                    const div = divisions.find(d => d.DivisionId === leader.DivisionId);
                    const dept = departments.find(d => d.DepartmentId === leader.DepartmentId);
                    const sub = subDivisions.find(s => s.SubDivisionId === leader.SubDivisionId);

                    let levelBadge = 'Enterprise';
                    let unitName = 'All Enterprise Units';

                    if (div) {
                      levelBadge = 'Division Level';
                      unitName = `${div.DivisionCode} - ${div.Name}`;
                    } else if (dept) {
                      levelBadge = 'Department Level';
                      unitName = `${dept.DepartmentCode} - ${dept.Name}`;
                    } else if (sub) {
                      levelBadge = 'Sub-Division Level';
                      unitName = `${sub.SubDivisionCode} - ${sub.Name}`;
                    }

                    return (
                      <tr key={leader.OrganizationLeaderId} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-800">{emp?.FullName}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{emp?.EmployeeNo}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="bg-[#FDB913] text-[#1C1917] font-bold text-[10px] px-2 py-0.5 rounded shadow-2xs">
                            {leader.LeaderType}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 font-mono text-[10px]">
                          <span className="px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
                            {levelBadge}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{unitName}</td>
                        <td className="px-4 py-3 text-right">
                          {hasPermission('MANAGE_ORG') && (
                            <button
                              onClick={() => deleteOrganizationLeader(leader.OrganizationLeaderId)}
                              className="text-slate-400 hover:text-red-600 p-1 transition-colors"
                              title="Revoke Leader Role"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: Company Unit Form */}
      {isCompModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-[#8A4D1F]">Add Company Unit</h3>
              <button onClick={() => setIsCompModalOpen(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company Code (CoCode) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., ET0010004"
                  value={coCode}
                  onChange={e => setCoCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company Unit Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Hawassa Branch"
                  value={coName}
                  onChange={e => setCoName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Unit Type</label>
                <select
                  value={coType}
                  onChange={e => setCoType(e.target.value as CompanyType)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                >
                  <option value="District">District</option>
                  <option value="Branch">Branch</option>
                  <option value="HeadOffice">Head Office</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCompModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#8A4D1F] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Leader Assignment Form */}
      {isLeaderModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-[#8A4D1F]">Assign Leader Role</h3>
              <button onClick={() => setIsLeaderModalOpen(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLeader} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Employee *</label>
                <select
                  value={leaderEmpId}
                  onChange={e => setLeaderEmpId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                >
                  {employees.map(e => (
                    <option key={e.EmployeeId} value={e.EmployeeId}>
                      {e.FullName} ({e.EmployeeNo})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Leader Title / Dynamic Role *</label>
                <select
                  value={leaderType}
                  onChange={e => setLeaderType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                >
                  {leaderRoles.map(r => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                  <option value="CUSTOM">+ Enter Custom Dynamic Leader Role...</option>
                </select>

                {leaderType === 'CUSTOM' && (
                  <div className="mt-2">
                    <label className="block text-[11px] font-semibold text-[#8A4D1F] mb-1">
                      New Custom Leader Role Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Chief Risk Officer, Regional Director, Team Lead"
                      value={customLeaderType}
                      onChange={e => setCustomLeaderType(e.target.value)}
                      className="w-full bg-amber-50/50 border border-amber-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Organizational Level *</label>
                <select
                  value={leaderOrgLevel}
                  onChange={e => setLeaderOrgLevel(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                >
                  <option value="division">Division Level</option>
                  <option value="department">Department Level</option>
                  <option value="subdivision">Sub-Division Level</option>
                </select>
              </div>

              {leaderOrgLevel === 'division' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Division *</label>
                  <select
                    value={leaderDivId || ''}
                    onChange={e => setLeaderDivId(e.target.value || null)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  >
                    {divisions.map(d => (
                      <option key={d.DivisionId} value={d.DivisionId}>
                        {d.DivisionCode} - {d.Name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {leaderOrgLevel === 'department' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Department *</label>
                  <select
                    value={leaderDeptId || ''}
                    onChange={e => setLeaderDeptId(e.target.value || null)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  >
                    {departments.map(d => (
                      <option key={d.DepartmentId} value={d.DepartmentId}>
                        {d.DepartmentCode} - {d.Name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {leaderOrgLevel === 'subdivision' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Sub-Division *</label>
                  <select
                    value={leaderSubDivId || ''}
                    onChange={e => setLeaderSubDivId(e.target.value || null)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  >
                    {subDivisions.map(s => (
                      <option key={s.SubDivisionId} value={s.SubDivisionId}>
                        {s.SubDivisionCode} - {s.Name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLeaderModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#8A4D1F] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Leader
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Division Form */}
      {isDivModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-[#8A4D1F]">Add Division</h3>
              <button onClick={() => setIsDivModalOpen(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDivision} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Division Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., HR"
                  value={divCode}
                  onChange={e => setDivCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Division Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Human Resources Division"
                  value={divName}
                  onChange={e => setDivName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDivModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#8A4D1F] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Division
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Department Form */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-[#8A4D1F]">Add Department</h3>
              <button onClick={() => setIsDeptModalOpen(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDepartment} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Parent Division</label>
                <select
                  value={deptDivId}
                  onChange={e => setDeptDivId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                >
                  {divisions.map(d => (
                    <option key={d.DivisionId} value={d.DivisionId}>
                      {d.DivisionCode} - {d.Name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., RECRUIT"
                  value={deptCode}
                  onChange={e => setDeptCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Talent Acquisition Dept"
                  value={deptName}
                  onChange={e => setDeptName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDeptModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#8A4D1F] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SubDivision Form */}
      {isSubDivModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-[#8A4D1F]">Add Sub-Division</h3>
              <button onClick={() => setIsSubDivModalOpen(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubDivision} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Parent Department</label>
                <select
                  value={subDeptId}
                  onChange={e => setSubDeptId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                >
                  {departments.map(d => (
                    <option key={d.DepartmentId} value={d.DepartmentId}>
                      {d.DepartmentCode} - {d.Name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sub-Division Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., ONBOARD"
                  value={subCode}
                  onChange={e => setSubCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sub-Division Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Employee Onboarding Unit"
                  value={subName}
                  onChange={e => setSubName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSubDivModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#8A4D1F] text-white font-bold rounded-lg shadow-xs"
                >
                  Save Sub-Division
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL: Manage Dynamic Leader Roles */}
      {isManageRolesModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#8A4D1F]" />
                <h3 className="text-base font-bold text-[#8A4D1F]">Manage Unified System & Leader Roles</h3>
              </div>
              <button onClick={() => setIsManageRolesModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-[11px] text-slate-500 bg-amber-50 border border-amber-200 p-2.5 rounded-lg">
                System Roles and Leadership Titles are <strong>fully unified</strong>. Any role added here immediately creates a record in the <strong>System Roles & Permission Matrix</strong> and database.
              </p>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Add New System & Leader Role</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Executive Director, Head of Compliance"
                    value={newRoleInput}
                    onChange={e => setNewRoleInput(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-[#8A4D1F]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newRoleInput.trim()) {
                        addLeaderRole(newRoleInput.trim());
                        setNewRoleInput('');
                      }
                    }}
                    className="bg-[#8A4D1F] text-white font-bold px-3 py-2 rounded-lg hover:bg-[#723E18] transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2 max-h-60 overflow-y-auto">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Active Dynamic Roles ({leaderRoles.length})
                </span>
                <div className="space-y-1.5">
                  {leaderRoles.map(r => {
                    const assignedCount = organizationLeaders.filter(
                      l => l.LeaderType.toLowerCase() === r.toLowerCase()
                    ).length;
                    return (
                      <div
                        key={r}
                        className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{r}</span>
                          <span className="text-[10px] text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">
                            {assignedCount} assigned
                          </span>
                        </div>
                        {assignedCount === 0 && (
                          <button
                            onClick={() => deleteLeaderRole(r)}
                            className="text-slate-400 hover:text-red-600 transition-colors p-1"
                            title="Delete custom leader role"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsManageRolesModalOpen(false)}
                  className="px-4 py-1.5 bg-[#8A4D1F] text-white font-bold rounded-lg shadow-xs"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
