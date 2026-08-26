// src/components/Admin/BugReportsManager.jsx
import React, { useState, useEffect } from 'react';
import { ShieldAlert, Trash2, CheckCircle, RefreshCw, XCircle, ChevronDown, ChevronUp, Terminal, Globe, Calendar, User, Eye, Plus, ShieldCheck, ShieldAlert as AlertIcon, UserX, UserCheck } from 'lucide-react';

export default function BugReportsManager() {
  const [activeView, setActiveView] = useState('bugs'); // 'bugs' or 'security'
  
  // Bug tracking state
  const [logs, setLogs] = useState([]);
  const [counts, setCounts] = useState({ open: 0, resolved: 0, ignored: 0, total: 0 });
  const [loadingBugs, setLoadingBugs] = useState(false);
  const [filter, setFilter] = useState('open'); // 'open', 'resolved', 'ignored', '' (all)
  const [expandedLog, setExpandedLog] = useState(null); // ID of expanded log details

  // Security brute-force tracking state
  const [securityData, setSecurityData] = useState({ suspicious: [], blocked: [], history: [] });
  const [loadingSecurity, setLoadingSecurity] = useState(false);
  const [manualIP, setManualIP] = useState('');
  const [manualReason, setManualReason] = useState('Brute force protection');

  const fetchLogs = () => {
    setLoadingBugs(true);
    const url = filter ? `/api/error_logs.php?status=${filter}&limit=200` : '/api/error_logs.php?limit=200';
    fetch(url)
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success') {
          setLogs(resData.data || []);
        }
        setLoadingBugs(false);
      })
      .catch(() => setLoadingBugs(false));

    fetch('/api/error_logs.php?summary=true')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && resData.counts) {
          setCounts(resData.counts);
        }
      })
      .catch(() => {});
  };

  const fetchSecurity = () => {
    setLoadingSecurity(true);
    fetch('/api/security_manager.php')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success') {
          setSecurityData({
            suspicious: resData.suspicious || [],
            blocked: resData.blocked || [],
            history: resData.history || []
          });
        }
        setLoadingSecurity(false);
      })
      .catch(() => setLoadingSecurity(false));
  };

  useEffect(() => {
    if (activeView === 'bugs') {
      fetchLogs();
    } else {
      fetchSecurity();
    }
  }, [activeView, filter]);

  // Bug Action logic
  const handleBugAction = (id, action) => {
    fetch('/api/error_logs.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action })
    })
      .then(res => res.json())
      .then(() => fetchLogs())
      .catch(() => {});
  };

  const handleBugDelete = (id) => {
    if (!window.confirm('Are you sure you want to delete this error log?')) return;
    fetch(`/api/error_logs.php?action=delete&id=${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action: 'delete' })
    })
      .then(res => res.json())
      .then(() => fetchLogs())
      .catch(() => {});
  };

  const handleClearAllBugs = (onlyResolved = false) => {
    const msg = onlyResolved 
      ? 'Clear all Resolved and Ignored logs?' 
      : 'Are you sure you want to CLEAR ALL error logs from the database?';
    if (!window.confirm(msg)) return;

    fetch(`/api/error_logs.php?action=delete${onlyResolved ? '&clearResolved=true' : ''}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(onlyResolved ? { clearResolved: true, action: 'delete' } : { action: 'delete' })
    })
      .then(res => res.json())
      .then(() => fetchLogs())
      .catch(() => {});
  };

  // Security Action logic
  const handleBlockIP = (ip, reason) => {
    fetch('/api/security_manager.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip, reason })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success') {
          alert(`IP ${ip} blocked successfully!`);
          setManualIP('');
          fetchSecurity();
        } else {
          alert(resData.message || 'Failed to block IP');
        }
      })
      .catch(() => alert('Network error.'));
  };

  const handleUnblockIP = (ip) => {
    if (!window.confirm(`Unblock and whitelist IP address ${ip}?`)) return;
    fetch('/api/security_manager.php', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip })
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success') {
          alert(`IP ${ip} unblocked successfully!`);
          fetchSecurity();
        } else {
          alert(resData.message || 'Failed to unblock IP');
        }
      })
      .catch(() => alert('Network error.'));
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation Mode Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full sm:w-fit gap-2">
        <button
          onClick={() => setActiveView('bugs')}
          className={`flex-1 sm:flex-initial px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
            activeView === 'bugs' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          Bug Logs & Crashes
        </button>
        <button
          onClick={() => setActiveView('security')}
          className={`flex-1 sm:flex-initial px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
            activeView === 'security' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          Brute-Force & IP Firewall
        </button>
      </div>

      {activeView === 'bugs' ? (
        <>
          {/* Stats Summary Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard title="Total Bugs Recorded" count={counts.total} color="slate" />
            <StatCard title="Open / Unresolved" count={counts.open} color="rose" active={filter === 'open'} onClick={() => setFilter('open')} />
            <StatCard title="Resolved Bugs" count={counts.resolved} color="emerald" active={filter === 'resolved'} onClick={() => setFilter('resolved')} />
            <StatCard title="Ignored / Warnings" count={counts.ignored} color="amber" active={filter === 'ignored'} onClick={() => setFilter('ignored')} />
          </div>

          {/* Action Header bar */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-rose-500" />
              <div>
                <h2 className="text-xl font-bold text-slate-800">Global Bug Reports</h2>
                <p className="text-xs text-slate-500">Track and debug real-time front-end runtime errors and crashes</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setFilter('')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${!filter ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                All Logs
              </button>
              <button 
                onClick={() => fetchLogs()} 
                className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-xs font-bold transition-all"
                disabled={loadingBugs}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingBugs ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button 
                onClick={() => handleClearAllBugs(true)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition-all"
              >
                Clear Resolved
              </button>
              <button 
                onClick={() => handleClearAllBugs(false)}
                className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All</span>
              </button>
            </div>
          </div>

          {/* Error Logs List */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            {loadingBugs && logs.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3" />
                <p className="text-sm font-medium">Fetching database logs...</p>
              </div>
            ) : logs.length === 0 ? (
              <div className="p-12 text-center">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <p className="text-slate-800 font-bold">No bugs found!</p>
                <p className="text-slate-400 text-xs mt-1">Excellent! Your app is running error-free in this filter state.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {logs.map((log) => {
                  const isOpen = expandedLog === log.id;
                  const dateStr = new Date(log.created_at).toLocaleString();

                  return (
                    <div key={log.id} className={`transition-colors ${log.status === 'resolved' ? 'bg-emerald-50/10' : log.status === 'ignored' ? 'bg-slate-50/50' : 'hover:bg-slate-50/40'}`}>
                      {/* Summary Bar */}
                      <div 
                        onClick={() => setExpandedLog(isOpen ? null : log.id)} 
                        className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none"
                      >
                        <div className="flex items-start gap-4 min-w-0 flex-1">
                          <div className={`p-2 rounded-xl shrink-0 ${
                            log.error_type === 'react_crash' ? 'bg-rose-100 text-rose-600' :
                            log.error_type === 'promise_rejection' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-600'
                          }`}>
                            <Terminal className="w-5 h-5" />
                          </div>
                          
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                log.error_type === 'react_crash' ? 'bg-rose-100 text-rose-700' :
                                log.error_type === 'promise_rejection' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-700'
                              }`}>
                                {log.error_type}
                              </span>
                              <span className="text-xs text-slate-400">{dateStr}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                log.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' :
                                log.status === 'ignored' ? 'bg-slate-200 text-slate-600' : 'bg-rose-100 text-rose-700'
                              }`}>
                                {log.status}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm sm:text-base mt-2 truncate max-w-2xl">
                              {log.error_message}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 truncate max-w-xl">
                              URL: {log.page_url}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 shrink-0">
                          {log.status === 'open' ? (
                            <>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleBugAction(log.id, 'resolve'); }}
                                className="p-2 hover:bg-emerald-50 text-emerald-600 rounded-lg hover:shadow-sm transition-all"
                                title="Mark Resolved"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleBugAction(log.id, 'ignore'); }}
                                className="p-2 hover:bg-slate-100 text-slate-400 rounded-lg transition-all"
                                title="Ignore Error"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleBugAction(log.id, 'reopen'); }}
                              className="px-2.5 py-1 hover:bg-slate-100 text-slate-500 text-xs font-semibold rounded-lg transition-all"
                            >
                              Reopen
                        </button>
                          )}
                          
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleBugDelete(log.id); }}
                            className="p-2 hover:bg-rose-50 text-rose-500 rounded-lg transition-all"
                            title="Delete Permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <div className="p-1 hover:bg-slate-100 text-slate-400 rounded-lg">
                            {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Detailed Log */}
                      {isOpen && (
                        <div className="px-6 pb-6 border-t border-slate-100/60 bg-slate-50/50 space-y-4 pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-slate-500">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                <strong>Date & Time:</strong> {dateStr}
                              </div>
                              <div className="flex items-center gap-2 text-slate-500">
                                <Globe className="w-4 h-4 text-slate-400" />
                                <strong>URL Path:</strong> <a href={log.page_url} target="_blank" rel="noreferrer" className="text-primary hover:underline truncate">{log.page_url}</a>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-slate-500">
                                <User className="w-4 h-4 text-slate-400" />
                                <strong>Browser / UserAgent:</strong> <span className="truncate max-w-xs" title={log.user_agent}>{log.user_agent}</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                              <Eye className="w-3.5 h-3.5 text-primary" />
                              <span>Preceding Clicks Trail (Last 10 user actions before crash):</span>
                            </h5>
                            <div className="bg-white border border-slate-200 p-4 rounded-xl max-h-40 overflow-y-auto">
                              <pre className="text-slate-600 text-xs font-sans whitespace-pre-wrap leading-relaxed">
                                {log.user_action || 'No preceding clicks recorded before this error.'}
                              </pre>
                            </div>
                          </div>

                          {log.error_stack && (
                            <div className="space-y-1.5">
                              <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                <Terminal className="w-3.5 h-3.5 text-rose-500" />
                                <span>Stack Trace:</span>
                              </h5>
                              <div className="bg-slate-900 text-rose-400 p-4 rounded-xl overflow-x-auto border border-slate-950">
                                <code className="text-xs font-mono block whitespace-pre">
                                  {log.error_stack}
                                </code>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Security Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard title="Brute Force Suspicious IPs" count={securityData.suspicious.length} color="amber" />
            <StatCard title="Active Blocked IPs" count={securityData.blocked.length} color="rose" />
            <StatCard title="Failed Login Log Size" count={securityData.history.length} color="slate" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Hand side: Block manual IP Form */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <AlertIcon className="w-5 h-5 text-rose-500" />
                <span>Manual IP Ban Firewall</span>
              </h3>
              <p className="text-xs text-slate-500">Banned IP addresses will be blocked immediately from accessing any website endpoint.</p>
              
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-700">IP Address</label>
                  <input
                    type="text"
                    value={manualIP}
                    onChange={(e) => setManualIP(e.target.value)}
                    placeholder="e.g. 192.168.1.1 or 45.2.19.12"
                    className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Ban Reason</label>
                  <input
                    type="text"
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    placeholder="e.g. Repeated authentication failures"
                    className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                
                <button
                  onClick={() => handleBlockIP(manualIP, manualReason)}
                  disabled={!manualIP}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                >
                  Apply IP Block
                </button>
              </div>
            </div>

            {/* Right Hand side list: Suspicious IPs and Blocklist */}
            <div className="lg:col-span-2 space-y-6">
              {/* Suspicious IPs (Failed logs count >= 3 in 15 mins) */}
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-800 flex items-center justify-between">
                  <span>Detected Suspicious IPs (Rate Limit Close / Lockout)</span>
                  <button onClick={fetchSecurity} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">
                    <RefreshCw className={`w-4 h-4 ${loadingSecurity ? 'animate-spin' : ''}`} />
                  </button>
                </h3>
                
                {securityData.suspicious.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No brute-force patterns detected in the last 15 minutes.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {securityData.suspicious.map((item, idx) => (
                      <div key={idx} className="py-3 flex items-center justify-between gap-4 text-sm">
                        <div>
                          <p className="font-bold text-slate-800">{item.ip_address}</p>
                          <p className="text-xs text-rose-500 font-semibold">{item.failed_attempts} failed login attempts in last 15m</p>
                        </div>
                        {item.is_blocked ? (
                          <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg">Blocked</span>
                        ) : (
                          <button
                            onClick={() => handleBlockIP(item.ip_address, 'Automated suspicious lockout')}
                            className="flex items-center gap-1 px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-lg transition-all"
                          >
                            <UserX className="w-3.5 h-3.5" />
                            <span>Block IP</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Blocked IPs active Firewall */}
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-800">Banned IPs Firewall Blocklist ({securityData.blocked.length})</h3>
                {securityData.blocked.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No active IP bans. Your firewall is clean.</p>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                    {securityData.blocked.map((item, idx) => (
                      <div key={idx} className="py-3 flex items-center justify-between gap-4 text-sm">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800">{item.ip_address}</p>
                          <p className="text-xs text-slate-500 truncate">Reason: {item.reason}</p>
                        </div>
                        <button
                          onClick={() => handleUnblockIP(item.ip_address)}
                          className="flex items-center gap-1 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-xs font-bold rounded-lg transition-all shrink-0"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Unblock</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Audit trail log */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-800 flex items-center justify-between">
              <span>Authentication Audit Trail (Failed Attempts History)</span>
              <span className="text-xs text-slate-500 font-normal">Shows last 50 attempts</span>
            </h3>
            
            <div className="overflow-x-auto border border-slate-100 rounded-2xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold text-xs uppercase">
                    <th className="p-4">Timestamp</th>
                    <th className="p-4">IP Address</th>
                    <th className="p-4">Attempted Username</th>
                    <th className="p-4">User Agent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {securityData.history.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-6 text-center text-slate-400 text-xs">No failed authentication records in the logs.</td>
                    </tr>
                  ) : (
                    securityData.history.map((h) => (
                      <tr key={h.id} className="hover:bg-slate-50/50">
                        <td className="p-4 text-xs font-medium text-slate-500">{new Date(h.created_at).toLocaleString()}</td>
                        <td className="p-4 font-semibold text-slate-700">{h.ip_address}</td>
                        <td className="p-4"><span className="px-2 py-0.5 bg-rose-50 text-rose-600 font-semibold text-xs rounded-md">{h.login_id}</span></td>
                        <td className="p-4 text-xs text-slate-400 truncate max-w-[200px]" title={h.user_agent}>{h.user_agent}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, count, color, active = false, onClick = null }) {
  const colorMap = {
    slate: 'border-slate-200 text-slate-800 bg-white hover:bg-slate-50',
    rose: 'border-rose-100 text-rose-800 bg-rose-50/50 hover:bg-rose-50',
    emerald: 'border-emerald-100 text-emerald-800 bg-emerald-50/40 hover:bg-emerald-50/80',
    amber: 'border-amber-100 text-amber-800 bg-amber-50/40 hover:bg-amber-50/80'
  };

  return (
    <div 
      onClick={onClick}
      className={`border p-6 rounded-3xl transition-all ${colorMap[color]} ${
        onClick ? 'cursor-pointer' : ''
      } ${
        active ? 'ring-2 ring-primary ring-offset-2 scale-[1.02] shadow-md bg-white' : 'shadow-sm'
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
      <p className="text-3xl font-extrabold mt-2">{count}</p>
    </div>
  );
}
