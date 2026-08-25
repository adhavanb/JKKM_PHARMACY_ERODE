import React, { useState, useEffect, useCallback } from 'react';
import FloatingRichText from './FloatingRichText';
import {
  ShieldAlert,
  Users,
  HeartHandshake,
  MessageSquareWarning,
  Activity,
  Stethoscope,
  Plus,
  Trash2,
  Edit3,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  X,
  ExternalLink,
  Sparkles,
  Link,
  Mail,
  Building,
  AlertCircle
} from 'lucide-react';

export default function CommitteesManager({ activeSubTab = 'committees-anti-ragging', onToast = () => {} }) {
  // Normalize initial active tab
  const getInitialTab = () => {
    if (activeSubTab === 'committees-sexual-harassment' || activeSubTab === 'quality-sexual-harassment') return 'sexual-harassment';
    if (activeSubTab === 'committees-sc-st' || activeSubTab === 'quality-sc-st') return 'sc-st';
    if (activeSubTab === 'committees-grievance' || activeSubTab === 'quality-grievance') return 'grievance';
    if (activeSubTab === 'committees-nss') return 'nss';
    if (activeSubTab === 'committees-health' || activeSubTab === 'quality-health') return 'health';
    if (activeSubTab === 'committees-header') return 'header';
    return 'anti-ragging';
  };

  const [currentTab, setCurrentTab] = useState(getInitialTab());
  const [loading, setLoading] = useState(true);

  // Parent Header State
  const [header, setHeader] = useState({
    title: 'Committees & Welfare Cells',
    subtitle: 'Governance & Welfare',
    content_text: 'Ensuring student safety, legal compliance, rights protection, and community engagement.'
  });

  // Section States
  const [antiRagging, setAntiRagging] = useState({
    info: { title: '', content_text: '', button_text: '', button_link: '' },
    members: [],
    squad: []
  });

  const [shc, setShc] = useState({
    info: { title: '', content_text: '', contact_info: '', contact_email: '', button_text: '', button_link: '' },
    objectives: [],
    members: []
  });

  const [scst, setScst] = useState({
    info: { title: '', content_text: '', secondary_content: '' },
    members: []
  });

  const [grievance, setGrievance] = useState({
    info: { title: '', student_title: '', student_text: '', staff_title: '', staff_text: '', button_text: '', button_link: '' },
    members: []
  });

  const [nss, setNss] = useState({
    info: { title: '', content_text: '', secondary_content: '' },
    initiatives: []
  });

  const [health, setHealth] = useState({
    info: { title: '', content_text: '' },
    facilities: []
  });

  // Modal / Form States
  const [activeModal, setActiveModal] = useState(null); // { sectionKey, mode: 'add'|'edit', item: {}, label: '' }
  const [saveStatus, setSaveStatus] = useState({ success: false, message: '' });

  // Sync prop changes
  useEffect(() => {
    setCurrentTab(getInitialTab());
  }, [activeSubTab]);

  // Fetch all Committees data
  const fetchData = useCallback(() => {
    setLoading(true);
    fetch('/api/committees_manager.php')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && resData.data) {
          const d = resData.data;
          if (d.header) setHeader(d.header);
          if (d.anti_ragging) setAntiRagging(d.anti_ragging);
          if (d.shc) setShc(d.shc);
          if (d.scst) setScst(d.scst);
          if (d.grievance) setGrievance(d.grievance);
          if (d.nss) setNss(d.nss);
          if (d.health) setHealth(d.health);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching committees data:', err);
        setLoading(false);
        onToast('Failed to connect to backend server', 'error');
      });
  }, [onToast]);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerToast = (msg, type = 'success') => {
    setSaveStatus({ success: type === 'success', message: msg });
    onToast(msg, type);
    setTimeout(() => setSaveStatus({ success: false, message: '' }), 4000);
  };

  // Save Text Form
  const handleSaveText = (action, payload, successMsg) => {
    fetch('/api/committees_manager.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload })
    })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success') {
          triggerToast(successMsg || 'Saved successfully!');
          fetchData();
        } else {
          triggerToast(resData.message || 'Save failed', 'error');
        }
      })
      .catch(() => triggerToast('Network error while saving', 'error'));
  };

  // Repeatable Item Action
  const handleItemAction = (sectionKey, action, payload) => {
    fetch('/api/committees_manager.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: sectionKey, action, ...payload })
    })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success') {
          triggerToast(resData.message || 'Operation successful');
          setActiveModal(null);
          fetchData();
        } else {
          triggerToast(resData.message || 'Operation failed', 'error');
        }
      })
      .catch(() => triggerToast('Network error during operation', 'error'));
  };

  // Reordering Helper
  const handleReorder = (sectionKey, list, index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const newList = [...list];
    const temp = newList[index];
    newList[index] = newList[targetIndex];
    newList[targetIndex] = temp;

    const orderIds = newList.map((item) => item.id);
    handleItemAction(sectionKey, 'reorder', { order: orderIds });
  };

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-slate-500 gap-4">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-bold text-slate-600">Loading Committees Management Console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans pb-16">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-400 mb-2">
            <ShieldAlert className="w-4 h-4" />
            <span>Quality & Committees / Anti Ragging Cell Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-poppins text-white tracking-tight">
            Committees & Welfare Cells Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl font-normal">
            Manage all 6 public statutory cells and committees: Anti-Ragging Cell & Squad, Sexual Harassment Committee, SC/ST Welfare Cell, Grievance Redressal, NSS Committee, and Health Facilities.
          </p>
        </div>

        <a
          href="/committees/anti-ragging"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-bold transition-all border border-white/20 flex items-center gap-2 shrink-0 self-start md:self-center"
        >
          <ExternalLink className="w-4 h-4" />
          <span>View Live Public Page</span>
        </a>
      </div>

      {/* Toast Notification */}
      {saveStatus.message && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-3 animate-in fade-in ${
            saveStatus.success
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{saveStatus.message}</span>
        </div>
      )}

      {/* INTERNAL SUB-NAVIGATION TABS */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm">
        <button
          onClick={() => setCurrentTab('anti-ragging')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'anti-ragging'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>1. Anti Ragging</span>
        </button>

        <button
          onClick={() => setCurrentTab('sexual-harassment')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'sexual-harassment'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>2. Sexual Harassment</span>
        </button>

        <button
          onClick={() => setCurrentTab('sc-st')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'sc-st'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>3. SC/ST Cell</span>
        </button>

        <button
          onClick={() => setCurrentTab('grievance')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'grievance'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MessageSquareWarning className="w-3.5 h-3.5" />
          <span>4. Grievance Redressal</span>
        </button>

        <button
          onClick={() => setCurrentTab('nss')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'nss'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>5. NSS Committee</span>
        </button>

        <button
          onClick={() => setCurrentTab('health')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'health'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          <span>6. Health Facilities</span>
        </button>

        <button
          onClick={() => setCurrentTab('header')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ml-auto ${
            currentTab === 'header'
              ? 'bg-slate-800 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Header Settings</span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* 1. ANTI RAGGING */}
      {/* ============================================================ */}
      {currentTab === 'anti-ragging' && (
        <div className="space-y-8">
          {/* Rules Banner Editor */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Anti-Ragging Statutory Banner & Grievance Link
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure the red warning alert box and the online grievance filing button URL.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_anti_ragging_info', antiRagging.info, 'Anti-Ragging banner info saved!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Warning Heading
                </label>
                <FloatingRichText
                  value={antiRagging.info.title || ''}
                  onChange={(e) =>
                    setAntiRagging({
                      ...antiRagging,
                      info: { ...antiRagging.info, title: e.target.value }
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-rose-800"
                  placeholder="e.g. Ragging is a Social Crime"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Statutory Regulations & Penalty Text
                </label>
                <FloatingRichText isTextarea={true}
                  rows={4}
                  value={antiRagging.info.content_text || ''}
                  onChange={(e) =>
                    setAntiRagging({
                      ...antiRagging,
                      info: { ...antiRagging.info, content_text: e.target.value }
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  placeholder="Enter statutory PCI anti-ragging regulation details..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Grievance Button Text
                  </label>
                  <FloatingRichText
                    value={antiRagging.info.button_text || ''}
                    onChange={(e) =>
                      setAntiRagging({
                        ...antiRagging,
                        info: { ...antiRagging.info, button_text: e.target.value }
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    placeholder="e.g. File Ragging Incident Grievance Online"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Grievance Form URL / Google Form Link
                  </label>
                  <input
                    type="url"
                    value={antiRagging.info.button_link || ''}
                    onChange={(e) =>
                      setAntiRagging({
                        ...antiRagging,
                        info: { ...antiRagging.info, button_link: e.target.value }
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono"
                    placeholder="https://docs.google.com/..."
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20 transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save Banner Info
                </button>
              </div>
            </form>
          </div>

          {/* Committee Members Table */}
          <MemberTable
            title="Anti-Ragging Committee Composition"
            sectionKey="anti-ragging-members"
            members={antiRagging.members}
            onAdd={() =>
              setActiveModal({
                sectionKey: 'anti-ragging-members',
                mode: 'add',
                label: 'Anti-Ragging Committee Member',
                item: { position: 'Member', name: '', role: 'Faculty' }
              })
            }
            onEdit={(m) =>
              setActiveModal({
                sectionKey: 'anti-ragging-members',
                mode: 'edit',
                label: 'Anti-Ragging Committee Member',
                item: { ...m }
              })
            }
            onDelete={(id, name) => {
              if (window.confirm(`Delete ${name}?`)) handleItemAction('anti-ragging-members', 'delete', { id });
            }}
            onToggle={(id) => handleItemAction('anti-ragging-members', 'toggle', { id })}
            onReorder={(idx, dir) => handleReorder('anti-ragging-members', antiRagging.members, idx, dir)}
          />

          {/* Vigilance Squad Table */}
          <MemberTable
            title="Anti-Ragging Vigilance Squad"
            sectionKey="anti-ragging-squad"
            members={antiRagging.squad}
            onAdd={() =>
              setActiveModal({
                sectionKey: 'anti-ragging-squad',
                mode: 'add',
                label: 'Anti-Ragging Squad Member',
                item: { position: 'Member', name: '', role: 'Faculty' }
              })
            }
            onEdit={(m) =>
              setActiveModal({
                sectionKey: 'anti-ragging-squad',
                mode: 'edit',
                label: 'Anti-Ragging Squad Member',
                item: { ...m }
              })
            }
            onDelete={(id, name) => {
              if (window.confirm(`Delete ${name}?`)) handleItemAction('anti-ragging-squad', 'delete', { id });
            }}
            onToggle={(id) => handleItemAction('anti-ragging-squad', 'toggle', { id })}
            onReorder={(idx, dir) => handleReorder('anti-ragging-squad', antiRagging.squad, idx, dir)}
          />
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. SEXUAL HARASSMENT COMMITTEE */}
      {/* ============================================================ */}
      {currentTab === 'sexual-harassment' && (
        <div className="space-y-8">
          {/* POSH Legislation Info */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Sexual Harassment Prevention (POSH) Settings
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage statutory compliance text, internal committee contact details, and confidential complaint links.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_shc_info', shc.info, 'Sexual Harassment info updated!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Section Title
                </label>
                <FloatingRichText
                  value={shc.info.title || ''}
                  onChange={(e) => setShc({ ...shc, info: { ...shc.info, title: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Statutory Description & Zero Tolerance Statement
                </label>
                <FloatingRichText isTextarea={true}
                  rows={4}
                  value={shc.info.content_text || ''}
                  onChange={(e) => setShc({ ...shc, info: { ...shc.info, content_text: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Contact Address / Internal Committee Office
                  </label>
                  <FloatingRichText isTextarea={true}
                    rows={3}
                    value={shc.info.contact_info || ''}
                    onChange={(e) => setShc({ ...shc, info: { ...shc.info, contact_info: e.target.value } })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Designated Contact Email
                    </label>
                    <input
                      type="email"
                      value={shc.info.contact_email || ''}
                      onChange={(e) => setShc({ ...shc, info: { ...shc.info, contact_email: e.target.value } })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Complaint Button URL
                    </label>
                    <input
                      type="url"
                      value={shc.info.button_link || ''}
                      onChange={(e) => setShc({ ...shc, info: { ...shc.info, button_link: e.target.value } })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save POSH Settings
                </button>
              </div>
            </form>
          </div>

          {/* Objectives List Manager */}
          <BulletListManager
            title="Committee Objectives (Bullet Points)"
            sectionKey="shc-objectives"
            items={shc.objectives}
            onAdd={() =>
              setActiveModal({
                sectionKey: 'shc-objectives',
                mode: 'add',
                label: 'Objective',
                item: { content: '' }
              })
            }
            onEdit={(item) =>
              setActiveModal({
                sectionKey: 'shc-objectives',
                mode: 'edit',
                label: 'Objective',
                item: { ...item }
              })
            }
            onDelete={(id) => {
              if (window.confirm('Delete this objective?')) handleItemAction('shc-objectives', 'delete', { id });
            }}
            onToggle={(id) => handleItemAction('shc-objectives', 'toggle', { id })}
            onReorder={(idx, dir) => handleReorder('shc-objectives', shc.objectives, idx, dir)}
          />

          {/* SHC Committee Members Table */}
          <MemberTable
            title="Sexual Harassment Prevention Committee Members"
            sectionKey="shc-members"
            members={shc.members}
            positionLabel="Designation in Committee"
            roleLabel="Institutional Designation / Role"
            onAdd={() =>
              setActiveModal({
                sectionKey: 'shc-members',
                mode: 'add',
                label: 'SHC Member',
                item: { position: 'Member', name: '', role: 'Member' }
              })
            }
            onEdit={(m) =>
              setActiveModal({
                sectionKey: 'shc-members',
                mode: 'edit',
                label: 'SHC Member',
                item: { ...m }
              })
            }
            onDelete={(id, name) => {
              if (window.confirm(`Delete ${name}?`)) handleItemAction('shc-members', 'delete', { id });
            }}
            onToggle={(id) => handleItemAction('shc-members', 'toggle', { id })}
            onReorder={(idx, dir) => handleReorder('shc-members', shc.members, idx, dir)}
          />
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. SC/ST CELL */}
      {/* ============================================================ */}
      {currentTab === 'sc-st' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                SC/ST Welfare Cell Statutory Settings
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage Prevention of Atrocities Act compliance declarations and welfare objectives.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_scst_info', scst.info, 'SC/ST Cell settings saved!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Heading
                </label>
                <FloatingRichText
                  value={scst.info.title || ''}
                  onChange={(e) => setScst({ ...scst, info: { ...scst.info, title: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Act Compliance & Mandate Text
                </label>
                <FloatingRichText isTextarea={true}
                  rows={3}
                  value={scst.info.content_text || ''}
                  onChange={(e) => setScst({ ...scst, info: { ...scst.info, content_text: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Welfare & Scholarship Responsibilities
                </label>
                <FloatingRichText isTextarea={true}
                  rows={3}
                  value={scst.info.secondary_content || ''}
                  onChange={(e) => setScst({ ...scst, info: { ...scst.info, secondary_content: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save SC/ST Settings
                </button>
              </div>
            </form>
          </div>

          <MemberTable
            title="SC/ST Committee Composition"
            sectionKey="scst-members"
            members={scst.members}
            onAdd={() =>
              setActiveModal({
                sectionKey: 'scst-members',
                mode: 'add',
                label: 'SC/ST Committee Member',
                item: { position: 'Member', name: '', role: 'Professor' }
              })
            }
            onEdit={(m) =>
              setActiveModal({
                sectionKey: 'scst-members',
                mode: 'edit',
                label: 'SC/ST Committee Member',
                item: { ...m }
              })
            }
            onDelete={(id, name) => {
              if (window.confirm(`Delete ${name}?`)) handleItemAction('scst-members', 'delete', { id });
            }}
            onToggle={(id) => handleItemAction('scst-members', 'toggle', { id })}
            onReorder={(idx, dir) => handleReorder('scst-members', scst.members, idx, dir)}
          />
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. GRIEVANCE REDRESSAL */}
      {/* ============================================================ */}
      {currentTab === 'grievance' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Grievance Redressal Mechanism Settings
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure student/staff redressal processes and the online submission form URL.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_grievance_info', grievance.info, 'Grievance settings saved!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Heading
                </label>
                <FloatingRichText
                  value={grievance.info.title || ''}
                  onChange={(e) => setGrievance({ ...grievance, info: { ...grievance.info, title: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    For Students (Subheading & Details)
                  </label>
                  <FloatingRichText
                    value={grievance.info.student_title || ''}
                    onChange={(e) => setGrievance({ ...grievance, info: { ...grievance.info, student_title: e.target.value } })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold mb-2"
                    placeholder="For Students"
                    required
                  />
                  <FloatingRichText isTextarea={true}
                    rows={3}
                    value={grievance.info.student_text || ''}
                    onChange={(e) => setGrievance({ ...grievance, info: { ...grievance.info, student_text: e.target.value } })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs leading-relaxed"
                    placeholder="Enter student grievance redressal statement..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    For Staff Members (Subheading & Details)
                  </label>
                  <FloatingRichText
                    value={grievance.info.staff_title || ''}
                    onChange={(e) => setGrievance({ ...grievance, info: { ...grievance.info, staff_title: e.target.value } })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold mb-2"
                    placeholder="For Staff Members"
                    required
                  />
                  <FloatingRichText isTextarea={true}
                    rows={3}
                    value={grievance.info.staff_text || ''}
                    onChange={(e) => setGrievance({ ...grievance, info: { ...grievance.info, staff_text: e.target.value } })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs leading-relaxed"
                    placeholder="Enter staff grievance redressal statement..."
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Online Form Button Text
                  </label>
                  <FloatingRichText
                    value={grievance.info.button_text || ''}
                    onChange={(e) => setGrievance({ ...grievance, info: { ...grievance.info, button_text: e.target.value } })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Online Submission URL
                  </label>
                  <input
                    type="url"
                    value={grievance.info.button_link || ''}
                    onChange={(e) => setGrievance({ ...grievance, info: { ...grievance.info, button_link: e.target.value } })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save Grievance Settings
                </button>
              </div>
            </form>
          </div>

          <MemberTable
            title="Grievance Redressal Committee Composition"
            sectionKey="grievance-members"
            members={grievance.members}
            onAdd={() =>
              setActiveModal({
                sectionKey: 'grievance-members',
                mode: 'add',
                label: 'Grievance Member',
                item: { position: 'Internal Member', name: '', role: 'Associate Professor' }
              })
            }
            onEdit={(m) =>
              setActiveModal({
                sectionKey: 'grievance-members',
                mode: 'edit',
                label: 'Grievance Member',
                item: { ...m }
              })
            }
            onDelete={(id, name) => {
              if (window.confirm(`Delete ${name}?`)) handleItemAction('grievance-members', 'delete', { id });
            }}
            onToggle={(id) => handleItemAction('grievance-members', 'toggle', { id })}
            onReorder={(idx, dir) => handleReorder('grievance-members', grievance.members, idx, dir)}
          />
        </div>
      )}

      {/* ============================================================ */}
      {/* 5. NSS COMMITTEE */}
      {/* ============================================================ */}
      {currentTab === 'nss' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                National Service Scheme (NSS) Overview
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Edit the introductory and concluding paragraphs for the NSS Community Unit.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_nss_info', nss.info, 'NSS Overview updated!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Heading
                </label>
                <FloatingRichText
                  value={nss.info.title || ''}
                  onChange={(e) => setNss({ ...nss, info: { ...nss.info, title: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Introductory Paragraph
                </label>
                <FloatingRichText isTextarea={true}
                  rows={3}
                  value={nss.info.content_text || ''}
                  onChange={(e) => setNss({ ...nss, info: { ...nss.info, content_text: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Concluding / Impact Statement
                </label>
                <FloatingRichText isTextarea={true}
                  rows={3}
                  value={nss.info.secondary_content || ''}
                  onChange={(e) => setNss({ ...nss, info: { ...nss.info, secondary_content: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save NSS Overview
                </button>
              </div>
            </form>
          </div>

          {/* NSS Initiatives Bullet List */}
          <BulletListManager
            title="NSS Volunteer Initiatives & Social Activities"
            sectionKey="nss-initiatives"
            items={nss.initiatives}
            onAdd={() =>
              setActiveModal({
                sectionKey: 'nss-initiatives',
                mode: 'add',
                label: 'NSS Initiative',
                item: { content: '' }
              })
            }
            onEdit={(item) =>
              setActiveModal({
                sectionKey: 'nss-initiatives',
                mode: 'edit',
                label: 'NSS Initiative',
                item: { ...item }
              })
            }
            onDelete={(id) => {
              if (window.confirm('Delete this initiative?')) handleItemAction('nss-initiatives', 'delete', { id });
            }}
            onToggle={(id) => handleItemAction('nss-initiatives', 'toggle', { id })}
            onReorder={(idx, dir) => handleReorder('nss-initiatives', nss.initiatives, idx, dir)}
          />
        </div>
      )}

      {/* ============================================================ */}
      {/* 6. HEALTH FACILITIES */}
      {/* ============================================================ */}
      {currentTab === 'health' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Health & Medical Facilities Overview
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Edit the on-campus health overview statement.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_health_info', health.info, 'Health facilities overview saved!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Heading
                </label>
                <FloatingRichText
                  value={health.info.title || ''}
                  onChange={(e) => setHealth({ ...health, info: { ...health.info, title: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Overview Paragraph
                </label>
                <FloatingRichText isTextarea={true}
                  rows={3}
                  value={health.info.content_text || ''}
                  onChange={(e) => setHealth({ ...health, info: { ...health.info, content_text: e.target.value } })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save Health Overview
                </button>
              </div>
            </form>
          </div>

          {/* Facility Cards Manager */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins">
                  On-Campus Health Facilities ({health.facilities.length} Cards)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage individual facilities (Medical Center, Ambulance, First Aid, Hostel Care).
                </p>
              </div>
              <button
                onClick={() =>
                  setActiveModal({
                    sectionKey: 'health-facilities-list',
                    mode: 'add',
                    label: 'Health Facility Card',
                    item: { title: '', description: '' }
                  })
                }
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Facility Card
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {health.facilities.map((fac, idx) => (
                <div
                  key={fac.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${
                    fac.is_active
                      ? 'bg-slate-50/70 border-slate-200/70 hover:bg-white hover:shadow-md'
                      : 'bg-slate-100/50 border-slate-200 opacity-60'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                        Facility #{idx + 1}
                      </span>
                      <button
                        onClick={() => handleItemAction('health-facilities-list', 'toggle', { id: fac.id })}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          fac.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {fac.is_active ? 'Active' : 'Hidden'}
                      </button>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 font-poppins">{fac.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{fac.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 text-xs">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleReorder('health-facilities-list', health.facilities, idx, -1)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleReorder('health-facilities-list', health.facilities, idx, 1)}
                        disabled={idx === health.facilities.length - 1}
                        title="Move Down"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setActiveModal({
                            sectionKey: 'health-facilities-list',
                            mode: 'edit',
                            label: 'Health Facility Card',
                            item: { ...fac }
                          })
                        }
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete ${fac.title}?`)) {
                            handleItemAction('health-facilities-list', 'delete', { id: fac.id });
                          }
                        }}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 7. PARENT HEADER SETTINGS */}
      {/* ============================================================ */}
      {currentTab === 'header' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">
              Committees & Welfare Cells Page-Level Header
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure the top eyebrow badge, page title, and subtitle description shown on the public portal.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveText('save_header', header, 'Header settings saved!');
            }}
            className="space-y-4 max-w-3xl"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Eyebrow / Badge Text
              </label>
              <FloatingRichText
                value={header.subtitle || ''}
                onChange={(e) => setHeader({ ...header, subtitle: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Main Page Title
              </label>
              <FloatingRichText
                value={header.title || ''}
                onChange={(e) => setHeader({ ...header, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Page Subtitle / Description
              </label>
              <FloatingRichText isTextarea={true}
                rows={3}
                value={header.content_text || ''}
                onChange={(e) => setHeader({ ...header, content_text: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save Header Settings
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================ */}
      {/* REUSABLE MODAL DIALOG */}
      {/* ============================================================ */}
      {activeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto" data-lenis-prevent="true">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-poppins">
                {activeModal.mode === 'add' ? 'Add New ' : 'Edit '}
                {activeModal.label}
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleItemAction(activeModal.sectionKey, activeModal.mode, activeModal.item);
              }}
              className="space-y-4 text-xs"
            >
              {/* Bullet Item Form */}
              {['shc-objectives', 'nss-initiatives'].includes(activeModal.sectionKey) && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Statement / Objective
                  </label>
                  <FloatingRichText isTextarea={true}
                    rows={3}
                    value={activeModal.item.content || activeModal.item.title || ''}
                    onChange={(e) =>
                      setActiveModal({
                        ...activeModal,
                        item: { ...activeModal.item, title: e.target.value, content: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs leading-relaxed"
                    required
                  />
                </div>
              )}

              {/* Facility Card Form */}
              {activeModal.sectionKey === 'health-facilities-list' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Facility Name
                    </label>
                    <FloatingRichText
                      value={activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder="e.g. Medical Center"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Facility Description
                    </label>
                    <FloatingRichText isTextarea={true}
                      rows={3}
                      value={activeModal.item.description || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, description: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs leading-relaxed"
                      placeholder="Enter facility description..."
                      required
                    />
                  </div>
                </>
              )}

              {/* Committee Member Form */}
              {['anti-ragging-members', 'anti-ragging-squad', 'shc-members', 'scst-members', 'grievance-members'].includes(
                activeModal.sectionKey
              ) && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Committee Position / Designation
                    </label>
                    <FloatingRichText
                      value={activeModal.item.position || activeModal.item.button_text || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, position: e.target.value, button_text: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      placeholder="e.g. Chairman / Member / Presiding Officer"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Member Name
                    </label>
                    <FloatingRichText
                      value={activeModal.item.name || activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, name: e.target.value, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder="e.g. Dr. P. PERUMAL"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Role / Department / Designation
                    </label>
                    <FloatingRichText
                      value={activeModal.item.role || activeModal.item.subtitle || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, role: e.target.value, subtitle: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      placeholder="e.g. Principal / Professor / Lawyer"
                      required
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" /> Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Subcomponent: Reusable Member Table
function MemberTable({
  title,
  members = [],
  positionLabel = 'Committee Position',
  roleLabel = 'Designation',
  onAdd,
  onEdit,
  onDelete,
  onToggle,
  onReorder
}) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 font-poppins">
            {title} ({members.length} Members)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage position, member name, and role for this committee table.
          </p>
        </div>
        <button
          onClick={onAdd}
          className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80" data-lenis-prevent="true">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 w-12 text-center">#</th>
              <th className="py-3 px-4">{positionLabel}</th>
              <th className="py-3 px-4">Member Name</th>
              <th className="py-3 px-4">{roleLabel}</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-slate-400">
                  No members added yet. Click "Add Member" to create one.
                </td>
              </tr>
            ) : (
              members.map((m, idx) => (
                <tr
                  key={m.id}
                  className={`hover:bg-slate-50/80 transition-colors ${!m.is_active ? 'bg-slate-50/50 opacity-60' : ''}`}
                >
                  <td className="py-3.5 px-4 text-center font-bold text-slate-400">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-rose-700 text-xs">{m.position}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 font-poppins">{m.name}</td>
                  <td className="py-3.5 px-4 text-slate-600">{m.role}</td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => onToggle(m.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        m.is_active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {m.is_active ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onReorder(idx, -1)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onReorder(idx, 1)}
                        disabled={idx === members.length - 1}
                        title="Move Down"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onEdit(m)}
                        title="Edit Member"
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(m.id, m.name)}
                        title="Delete Member"
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Subcomponent: Reusable Bullet List Manager
function BulletListManager({ title, items = [], onAdd, onEdit, onDelete, onToggle, onReorder }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 font-poppins">{title}</h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage the bulleted list items and their order.
          </p>
        </div>
        <button
          onClick={onAdd}
          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-medium">
            No items defined yet. Click "Add Item" to create one.
          </div>
        ) : (
          items.map((it, idx) => (
            <div
              key={it.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                it.is_active
                  ? 'bg-slate-50/70 border-slate-200/70 hover:bg-white hover:shadow-sm'
                  : 'bg-slate-100/50 border-slate-200 opacity-60'
              }`}
            >
              <div className="flex items-start gap-3 flex-1">
                <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs font-medium text-slate-800 leading-relaxed">
                  {it.content || it.title}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                <button
                  onClick={() => onReorder(idx, -1)}
                  disabled={idx === 0}
                  title="Move Up"
                  className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded-lg"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onReorder(idx, 1)}
                  disabled={idx === items.length - 1}
                  title="Move Down"
                  className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded-lg"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onToggle(it.id)}
                  className={`p-1.5 rounded-lg ${
                    it.is_active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {it.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => onEdit(it)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(it.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
