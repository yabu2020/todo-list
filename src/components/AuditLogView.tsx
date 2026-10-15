import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AuditLog, AuditAction } from '../types';
import {
  Search,
  Layers,
  X,
} from 'lucide-react';

export const AuditLogView: React.FC = () => {
  const { auditLogs, employees, companies } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [tableFilter, setTableFilter] = useState<string>('ALL');

  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const filteredLogs = auditLogs.filter(log => {
    if (actionFilter !== 'ALL' && log.Action !== actionFilter) return false;
    if (tableFilter !== 'ALL' && log.TableName !== tableFilter) return false;

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      const emp = employees.find(e => e.EmployeeId === log.EmployeeId);
      const empMatch = emp?.FullName.toLowerCase().includes(term);
      const recMatch = log.RecordId.toLowerCase().includes(term);
      const ipMatch = log.IPAddress.toLowerCase().includes(term);
      const contentMatch =
        (log.NewValue && log.NewValue.toLowerCase().includes(term)) ||
        (log.OldValue && log.OldValue.toLowerCase().includes(term));

      return empMatch || recMatch || ipMatch || contentMatch;
    }

    return true;
  });

  const getEmp = (id: string) => employees.find(e => e.EmployeeId === id);
  const getComp = (id: string) => companies.find(c => c.CompanyId === id);

  const renderActionBadge = (action: AuditAction) => {
    return (
      <span className="bg-slate-100 text-[#8A4D1F] font-mono border border-slate-200 px-2 py-0.5 rounded text-[10px] font-bold">
        {action}
      </span>
    );
  };

  const formatJson = (str: string | null) => {
    if (!str) return 'null';
    try {
      const parsed = JSON.parse(str);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return str;
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#8A4D1F]">
            System Action Audit Trail & Regulatory Logs
          </h2>
          <p className="text-xs text-slate-500">
            Immutable audit record of user logins, status transitions, and personal goal creation.
          </p>
        </div>

        <div className="text-xs font-semibold text-[#8A4D1F] bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
          Total Logs: <strong className="text-[#8A4D1F]">{auditLogs.length} Records</strong>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search IP, employee, record ID..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#8A4D1F]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8A4D1F]"
          >
            <option value="ALL">All Actions</option>
            <option value="LOGIN">LOGIN</option>
            <option value="CREATE">CREATE</option>
            <option value="STATUS_CHANGE">STATUS_CHANGE</option>
            <option value="UPDATE">UPDATE</option>
            <option value="DELETE">DELETE</option>
            <option value="APPROVE">APPROVE</option>
          </select>

          <select
            value={tableFilter}
            onChange={e => setTableFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8A4D1F]"
          >
            <option value="ALL">All Tables</option>
            <option value="DailyTodo">DailyTodo</option>
            <option value="RecurringTodo">RecurringTodo</option>
            <option value="Employee">Employee</option>
            <option value="Company">Company</option>
            <option value="RolePermission">RolePermission</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Timestamp & Log ID</th>
                <th className="px-4 py-3">Employee & Unit</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target Table & Record</th>
                <th className="px-4 py-3">IP & Device</th>
                <th className="px-4 py-3 text-right">Inspection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map(log => {
                const emp = getEmp(log.EmployeeId);
                const comp = getComp(log.CompanyId);

                return (
                  <tr
                    key={log.AuditLogId}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono text-[#8A4D1F] font-semibold">
                        {new Date(log.CreatedAt).toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">{log.AuditLogId}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800">{emp?.FullName || 'System Engine'}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {comp?.CoCode} - {comp?.Name}
                      </div>
                    </td>
                    <td className="px-4 py-3">{renderActionBadge(log.Action)}</td>
                    <td className="px-4 py-3">
                      <div className="font-mono text-slate-800 font-bold">{log.TableName}</div>
                      <div className="text-[10px] text-slate-500 font-mono truncate max-w-[140px]">
                        {log.RecordId}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      <div>{log.IPAddress}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[140px]">{log.Device}</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="text-[#8A4D1F] font-bold hover:underline"
                      >
                        View Diff
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: Audit Record Diff Inspector */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-[#8A4D1F]">Audit Record Inspector</h3>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500">Log ID:</span>
                <div className="font-mono text-[#8A4D1F] font-bold">{selectedLog.AuditLogId}</div>
              </div>
              <div>
                <span className="text-slate-500">Timestamp:</span>
                <div className="font-mono text-slate-800">{new Date(selectedLog.CreatedAt).toISOString()}</div>
              </div>
              <div>
                <span className="text-slate-500">Action:</span>
                <div>{renderActionBadge(selectedLog.Action)}</div>
              </div>
              <div>
                <span className="text-slate-500">Target Table & ID:</span>
                <div className="font-mono text-slate-800">{selectedLog.TableName} ({selectedLog.RecordId})</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 font-bold uppercase text-[10px]">Old Value (Before)</span>
                <pre className="bg-slate-50 border border-slate-200 text-slate-800 p-3 rounded-lg font-mono text-[11px] overflow-x-auto max-h-48 whitespace-pre-wrap mt-1">
                  {formatJson(selectedLog.OldValue)}
                </pre>
              </div>

              <div>
                <span className="text-slate-500 font-bold uppercase text-[10px]">New Value (After)</span>
                <pre className="bg-slate-50 border border-slate-200 text-slate-800 p-3 rounded-lg font-mono text-[11px] overflow-x-auto max-h-48 whitespace-pre-wrap mt-1">
                  {formatJson(selectedLog.NewValue)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-1.5 bg-[#8A4D1F] hover:bg-[#723E18] text-white font-bold text-xs rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
