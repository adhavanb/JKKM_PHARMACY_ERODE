import React, { useState, useEffect, useCallback } from 'react';
import FloatingRichText from './FloatingRichText';
import {
  ShieldCheck,
  FileText,
  Users,
  Award,
  Scale,
  BarChart3,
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
  Upload,
  ExternalLink,
  Download,
  FileCheck,
  FileSpreadsheet,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';

export default function IQACManager({ activeSubTab = 'quality-iqac-composition', onToast = () => {} }) {
  // Normalize active tab
  const getInitialTab = () => {
    if (activeSubTab === 'quality-iqac-mom') return 'mom';
    if (activeSubTab === 'quality-iqac-mou') return 'mou';
    if (activeSubTab === 'quality-iqac-naac') return 'naac';
    if (activeSubTab === 'quality-iqac-rti') return 'rti';
    if (activeSubTab === 'quality-iqac-nirf') return 'nirf';
    if (activeSubTab === 'quality-iqac-header') return 'header';
    return 'composition';
  };

  const [currentTab, setCurrentTab] = useState(getInitialTab());
  const [loading, setLoading] = useState(true);

  // Data States
  const [header, setHeader] = useState({
    title: 'Audit & Accreditation Portal',
    subtitle: 'Quality Control',
    content_text: 'Access compliance dossiers, minutes of quality cell meetings, NAAC self study reports, and RTI declarations.'
  });

  const [intro, setIntro] = useState({
    heading: 'Internal Quality Assurance Cell (IQAC)',
    vision_title: 'Vision of IQAC',
    intro_text: '',
    vision_text: ''
  });

  const [functions, setFunctions] = useState([]);
  const [members, setMembers] = useState([]);
  const [momList, setMomList] = useState([]);
  const [mouList, setMouList] = useState([]);
  const [naacList, setNaacList] = useState([]);
  const [rtiData, setRtiData] = useState({
    heading: 'Right to Information (RTI) Declaration',
    description: '',
    button_text: 'Download RTI-ACT Regulation PDF',
    file_path: '/assets/Files/RTI-ACT.pdf',
    documents: []
  });
  const [nirfList, setNirfList] = useState([]);

  // Modal / Form States
  const [activeModal, setActiveModal] = useState(null); // { type: 'function'|'member'|'mom'|'mou'|'naac'|'rti_doc'|'nirf', mode: 'add'|'edit', item: {} }
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saveStatus, setSaveStatus] = useState({ success: false, message: '' });

  // Update currentTab when prop changes
  useEffect(() => {
    setCurrentTab(getInitialTab());
  }, [activeSubTab]);

  // Fetch all IQAC data
  const fetchData = useCallback(() => {
    setLoading(true);
    fetch('/api/iqac_manager.php')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && resData.data) {
          const d = resData.data;
          if (d.header) setHeader(d.header);
          if (d.intro) setIntro(d.intro);
          if (d.functions) setFunctions(d.functions);
          if (d.members) setMembers(d.members);
          if (d.mom) setMomList(d.mom);
          if (d.mou) setMouList(d.mou);
          if (d.naac) setNaacList(d.naac);
          if (d.rti) setRtiData(d.rti);
          if (d.nirf) setNirfList(d.nirf);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching IQAC data:', err);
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

  // Generic Save Handler for Header / Text
  const handleSaveText = (action, payload, successMsg) => {
    fetch('/api/iqac_manager.php', {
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

  // Generic Action Handler (add, edit, delete, toggle, reorder)
  const handleItemAction = (section, action, payload) => {
    fetch('/api/iqac_manager.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section, action, ...payload })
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

  // Reordering helper
  const handleReorder = (section, list, index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const newList = [...list];
    const temp = newList[index];
    newList[index] = newList[targetIndex];
    newList[targetIndex] = temp;

    const orderIds = newList.map((item) => item.id);
    handleItemAction(section, 'reorder', { order: orderIds });
  };

  // PDF File Upload Handler
  const handleFileUpload = (e, callback) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a valid PDF file.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      alert('File size must be under 25MB.');
      return;
    }

    setUploadingPdf(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'iqac_documents');

    fetch('/api/upload.php', {
      method: 'POST',
      body: formData
    })
      .then((res) => res.json())
      .then((data) => {
        setUploadingPdf(false);
        if (data.status === 'success') {
          triggerToast('PDF uploaded successfully!');
          callback(data.file_path, file.name);
        } else {
          triggerToast(data.message || 'PDF upload failed', 'error');
        }
      })
      .catch(() => {
        setUploadingPdf(false);
        triggerToast('PDF upload connection error', 'error');
      });
  };

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-slate-500 gap-4">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-bold text-slate-600">Loading IQAC Management Console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans pb-16">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-400 mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Quality & Committees / IQAC</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-poppins text-white tracking-tight">
            IQAC Management Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl font-normal">
            Manage the entire public IQAC portal hierarchy: Page Header, IQAC Composition, Minutes of Meetings (MOM), NAAC Certifications, RTI Compliance, and NIRF Reports.
          </p>
        </div>

        <a
          href="/iqac/iqac"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-bold transition-all border border-white/20 flex items-center gap-2 shrink-0 self-start md:self-center"
        >
          <ExternalLink className="w-4 h-4" />
          <span>View Live Public Portal</span>
        </a>
      </div>

      {/* Save Notification Toast */}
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
          onClick={() => setCurrentTab('composition')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'composition'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>1. IQAC Composition</span>
        </button>

        <button
          onClick={() => setCurrentTab('mom')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'mom'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>2. Minutes of Meetings (MOM)</span>
        </button>

        <button
          onClick={() => setCurrentTab('mou')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'mou'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>2b. MoU Meeting</span>
        </button>

        <button
          onClick={() => setCurrentTab('naac')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'naac'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>3. NAAC Certifications</span>
        </button>

        <button
          onClick={() => setCurrentTab('rti')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'rti'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>4. RTI Compliance</span>
        </button>

        <button
          onClick={() => setCurrentTab('nirf')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'nirf'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>5. NIRF Reports</span>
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
      {/* 1. IQAC COMPOSITION MANAGEMENT */}
      {/* ============================================================ */}
      {currentTab === 'composition' && (
        <div className="space-y-8">
          {/* Section A: Intro & Vision */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                IQAC Introduction & Vision Settings
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Edit the introductory text and vision statement shown at the top of the public IQAC Composition tab.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_intro', intro, 'IQAC Introduction & Vision updated successfully!');
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Section Heading
                  </label>
                  <input type="text"
                    value={intro.heading || ''}
                    onChange={(e) => setIntro({ ...intro, heading: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                    placeholder="e.g. Internal Quality Assurance Cell (IQAC)"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Vision Box Title
                  </label>
                  <input type="text"
                    value={intro.vision_title || ''}
                    onChange={(e) => setIntro({ ...intro, vision_title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                    placeholder="e.g. Vision of IQAC"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Introductory Paragraph
                </label>
                <FloatingRichText isTextarea={true}
                  rows={3}
                  value={intro.intro_text || ''}
                  onChange={(e) => setIntro({ ...intro, intro_text: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                  placeholder="Enter the primary introductory statement about NAAC/IQAC..."
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Vision Statement Content
                </label>
                <FloatingRichText isTextarea={true}
                  rows={3}
                  value={intro.vision_text || ''}
                  onChange={(e) => setIntro({ ...intro, vision_text: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                  placeholder="Enter the vision statement for IQAC..."
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save Intro & Vision
                </button>
              </div>
            </form>
          </div>

          {/* Section B: Key Functions List */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins">
                  Key Functions List Items
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage the bulleted functions and objectives displayed alongside the Vision of IQAC box.
                </p>
              </div>
              <button
                onClick={() =>
                  setActiveModal({
                    type: 'function',
                    mode: 'add',
                    item: { content: '' }
                  })
                }
                className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all flex items-center gap-2 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Add Key Function
              </button>
            </div>

            <div className="space-y-3">
              {functions.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-medium">
                  No key functions defined yet. Click "Add Key Function" to create one.
                </div>
              ) : (
                functions.map((fn, idx) => (
                  <div
                    key={fn.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      fn.is_active
                        ? 'bg-slate-50/70 border-slate-200/70 hover:bg-white hover:shadow-sm'
                        : 'bg-slate-100/50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-xs font-medium text-slate-800 leading-relaxed">
                        {fn.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                      {/* Reorder Buttons */}
                      <button
                        onClick={() => handleReorder('functions', functions, idx, -1)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded-lg hover:bg-slate-200/60"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReorder('functions', functions, idx, 1)}
                        disabled={idx === functions.length - 1}
                        title="Move Down"
                        className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded-lg hover:bg-slate-200/60"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>

                      {/* Visibility Toggle */}
                      <button
                        onClick={() => handleItemAction('functions', 'toggle', { id: fn.id })}
                        title={fn.is_active ? 'Hide item' : 'Show item'}
                        className={`p-1.5 rounded-lg ${
                          fn.is_active
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {fn.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() =>
                          setActiveModal({
                            type: 'function',
                            mode: 'edit',
                            item: { ...fn }
                          })
                        }
                        title="Edit Function"
                        className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => {
                          if (window.confirm('Delete this key function?')) {
                            handleItemAction('functions', 'delete', { id: fn.id });
                          }
                        }}
                        title="Delete Function"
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

          {/* Section C: Committee Members Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins">
                  IQAC Committee Members Composition ({members.length} Members)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage the full NAAC Criteria representation, Member Name, and Designation in the official public table.
                </p>
              </div>
              <button
                onClick={() =>
                  setActiveModal({
                    type: 'member',
                    mode: 'add',
                    item: { criteria: '', name: '', role: '' }
                  })
                }
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Add Committee Member
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/80" data-lenis-prevent="true">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">#</th>
                    <th className="py-3 px-4">NAAC Criteria / Representation</th>
                    <th className="py-3 px-4">Member Name</th>
                    <th className="py-3 px-4">Designation / Role</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-400">
                        No committee members added yet.
                      </td>
                    </tr>
                  ) : (
                    members.map((m, idx) => (
                      <tr
                        key={m.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          !m.is_active ? 'bg-slate-50/50 opacity-60' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center font-bold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-600">
                          {m.criteria}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 font-poppins">
                          {m.name}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="bg-indigo-50 text-indigo-700 font-bold text-[10px] px-2.5 py-1 rounded-lg">
                            {m.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => handleItemAction('members', 'toggle', { id: m.id })}
                            title={m.is_active ? 'Active on Public Site' : 'Hidden'}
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
                              onClick={() => handleReorder('members', members, idx, -1)}
                              disabled={idx === 0}
                              title="Move Up"
                              className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleReorder('members', members, idx, 1)}
                              disabled={idx === members.length - 1}
                              title="Move Down"
                              className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() =>
                                setActiveModal({
                                  type: 'member',
                                  mode: 'edit',
                                  item: { ...m }
                                })
                              }
                              title="Edit Member"
                              className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete ${m.name}?`)) {
                                  handleItemAction('members', 'delete', { id: m.id });
                                }
                              }}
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
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. MINUTES OF MEETINGS (MOM) */}
      {/* ============================================================ */}
      {currentTab === 'mom' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 mb-1">
                <FileText className="w-4 h-4" />
                <span>Section 2</span>
              </div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Minutes of Meetings (MOM) Management
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage downloadable IQAC resolution minutes and meeting PDF dossiers.
              </p>
            </div>
            <button
              onClick={() =>
                setActiveModal({
                  type: 'mom',
                  mode: 'add',
                  item: { title: '', description: 'Quality Resolution Minute', file_path: '' }
                })
              }
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Add Meeting (MOM)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {momList.length === 0 ? (
              <div className="col-span-2 text-center py-12 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-medium">
                No meeting records found. Click "Add Meeting (MOM)" to create one.
              </div>
            ) : (
              momList.map((m, idx) => (
                <div
                  key={m.id}
                  className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                        Resolution Minute #{idx + 1}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 font-poppins mt-1">
                        {m.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {m.file_path}
                      </p>
                    </div>

                    <a
                      href={m.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all shrink-0"
                      title="Download / View PDF"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 text-xs">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleReorder('mom', momList, idx, -1)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReorder('mom', momList, idx, 1)}
                        disabled={idx === momList.length - 1}
                        title="Move Down"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setActiveModal({
                            type: 'mom',
                            mode: 'edit',
                            item: { ...m }
                          })
                        }
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete ${m.title}?`)) {
                            handleItemAction('mom', 'delete', { id: m.id });
                          }
                        }}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2b. MOU MEETING */}
      {/* ============================================================ */}
      {currentTab === 'mou' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 mb-1">
                <FileText className="w-4 h-4" />
                <span>Section 2b</span>
              </div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                MoU Meeting Management
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage downloadable MoU meeting resolution documents and signed agreements.
              </p>
            </div>
            <button
              onClick={() =>
                setActiveModal({
                  type: 'mou',
                  mode: 'add',
                  item: { title: '', description: 'MoU Meeting Resolution Document', file_path: '' }
                })
              }
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Add MoU Meeting
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mouList.length === 0 ? (
              <div className="col-span-2 text-center py-12 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-medium">
                No MoU meeting records found. Click "Add MoU Meeting" to create one.
              </div>
            ) : (
              mouList.map((m, idx) => (
                <div
                  key={m.id}
                  className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                        MoU Document #{idx + 1}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 font-poppins mt-1">
                        {m.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {m.file_path}
                      </p>
                    </div>
                    <a
                      href={m.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all shrink-0"
                      title="Download / View PDF"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 text-xs">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleReorder('mou', mouList, idx, -1)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReorder('mou', mouList, idx, 1)}
                        disabled={idx === mouList.length - 1}
                        title="Move Down"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setActiveModal({
                            type: 'mou',
                            mode: 'edit',
                            item: { ...m }
                          })
                        }
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete ${m.title}?`)) {
                            handleItemAction('mou', 'delete', { id: m.id });
                          }
                        }}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. NAAC CERTIFICATIONS */}
      {/* ============================================================ */}
      {currentTab === 'naac' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 mb-1">
                <Award className="w-4 h-4" />
                <span>Section 3</span>
              </div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                NAAC Certifications & SSR Dossiers
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage NAAC Self Study Reports (SSR), Undertakings, and Self Declarations displayed in the public grid.
              </p>
            </div>
            <button
              onClick={() =>
                setActiveModal({
                  type: 'naac',
                  mode: 'add',
                  item: { title: '', description: 'NAAC A+ accredited', file_path: '' }
                })
              }
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Add Certification / SSR
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {naacList.length === 0 ? (
              <div className="col-span-3 text-center py-12 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-medium">
                No NAAC certificates found. Click "Add Certification / SSR" to create one.
              </div>
            ) : (
              naacList.map((n, idx) => (
                <div
                  key={n.id}
                  className="p-6 rounded-3xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-xl transition-all flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <span className="text-emerald-700 bg-emerald-100/80 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md w-fit inline-block">
                      {n.description || 'NAAC A+ accredited'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 font-poppins leading-snug">
                      {n.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate" title={n.file_path}>
                      {n.file_path}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <a
                      href={n.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View Document
                    </a>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleReorder('naac', naacList, idx, -1)}
                          disabled={idx === 0}
                          title="Move Left"
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleReorder('naac', naacList, idx, 1)}
                          disabled={idx === naacList.length - 1}
                          title="Move Right"
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setActiveModal({
                              type: 'naac',
                              mode: 'edit',
                              item: { ...n }
                            })
                          }
                          className="text-indigo-600 font-bold hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete ${n.title}?`)) {
                              handleItemAction('naac', 'delete', { id: n.id });
                            }
                          }}
                          className="text-rose-600 font-bold hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. RTI COMPLIANCE */}
      {/* ============================================================ */}
      {currentTab === 'rti' && (
        <div className="space-y-8">
          {/* RTI Header & Main File */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-600 mb-1">
                <Scale className="w-4 h-4" />
                <span>Section 4</span>
              </div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                RTI Declaration & Statutory Disclosure Settings
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage the Right to Information statutory heading, declaration text, and primary regulation PDF.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_rti_header', rtiData, 'RTI declaration saved successfully!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Declaration Heading
                </label>
                <input type="text"
                  value={rtiData.heading || ''}
                  onChange={(e) => setRtiData({ ...rtiData, heading: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                  placeholder="e.g. Right to Information (RTI) Declaration"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Declaration Description / Public Transparency Statement
                </label>
                <FloatingRichText isTextarea={true}
                  rows={3}
                  value={rtiData.description || ''}
                  onChange={(e) => setRtiData({ ...rtiData, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                  placeholder="Enter statutory compliance text..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Download Button Label
                  </label>
                  <input type="text"
                    value={rtiData.button_text || ''}
                    onChange={(e) => setRtiData({ ...rtiData, button_text: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    placeholder="e.g. Download RTI-ACT Regulation PDF"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Primary RTI PDF File Path
                  </label>
                  <div className="flex gap-2">
                    <input type="text"
                      value={rtiData.file_path || ''}
                      onChange={(e) => setRtiData({ ...rtiData, file_path: e.target.value })}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                      placeholder="/assets/Files/RTI-ACT.pdf"
                      required
                    />
                    <label className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingPdf ? 'Uploading...' : 'Upload PDF'}</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) =>
                          handleFileUpload(e, (filePath) => {
                            setRtiData({ ...rtiData, file_path: filePath });
                          })
                        }
                        className="hidden"
                        disabled={uploadingPdf}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save RTI Declaration
                </button>
              </div>
            </form>
          </div>

          {/* Repeatable RTI Documents List */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins">
                  RTI Compliance Documents List
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage all RTI documents stored in the database vault.
                </p>
              </div>
              <button
                onClick={() =>
                  setActiveModal({
                    type: 'rti_doc',
                    mode: 'add',
                    item: { title: '', description: '', file_path: '' }
                  })
                }
                className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-bold transition-all flex items-center gap-2 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Add RTI Document
              </button>
            </div>

            <div className="space-y-3">
              {rtiData.documents.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-medium">
                  No additional RTI documents found.
                </div>
              ) : (
                rtiData.documents.map((doc, idx) => (
                  <div
                    key={doc.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{doc.title}</h4>
                        <p className="text-[11px] text-slate-500">{doc.file_path}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={doc.file_path}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 bg-slate-200/70 hover:bg-slate-300 text-slate-700 rounded-lg text-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() =>
                          setActiveModal({
                            type: 'rti_doc',
                            mode: 'edit',
                            item: { ...doc }
                          })
                        }
                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-bold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete document ${doc.title}?`)) {
                            handleItemAction('rti_doc', 'delete', { id: doc.id });
                          }
                        }}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 5. NIRF REPORTS */}
      {/* ============================================================ */}
      {currentTab === 'nirf' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 mb-1">
                <BarChart3 className="w-4 h-4" />
                <span>Section 5</span>
              </div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                NIRF Institutional Ranking Reports
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage yearly NIRF cycle reports and public PDF downloads.
              </p>
            </div>
            <button
              onClick={() =>
                setActiveModal({
                  type: 'nirf',
                  mode: 'add',
                  item: { title: 'NIRF Report 2027', description: '2027', file_path: '' }
                })
              }
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Add NIRF Report
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {nirfList.length === 0 ? (
              <div className="col-span-3 text-center py-12 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-medium">
                No NIRF reports found. Click "Add NIRF Report" to create one.
              </div>
            ) : (
              nirfList.map((nr, idx) => (
                <div
                  key={nr.id}
                  className="p-6 rounded-3xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-xl transition-all flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <span className="text-indigo-700 bg-indigo-100/80 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md w-fit inline-block">
                      NIRF Cycle {nr.year || '2026'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 font-poppins leading-snug">
                      {nr.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate" title={nr.file_path}>
                      {nr.file_path}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <a
                      href={nr.file_path}
                      download
                      className="w-full text-center bg-accent hover:bg-accent/90 text-white font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" /> Download NIRF PDF
                    </a>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleReorder('nirf', nirfList, idx, -1)}
                          disabled={idx === 0}
                          title="Move Left"
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleReorder('nirf', nirfList, idx, 1)}
                          disabled={idx === nirfList.length - 1}
                          title="Move Right"
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setActiveModal({
                              type: 'nirf',
                              mode: 'edit',
                              item: { ...nr }
                            })
                          }
                          className="text-indigo-600 font-bold hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete ${nr.title}?`)) {
                              handleItemAction('nirf', 'delete', { id: nr.id });
                            }
                          }}
                          className="text-rose-600 font-bold hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 6. HEADER SETTINGS */}
      {/* ============================================================ */}
      {currentTab === 'header' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">
              Page-Level Header & Hero Banner Settings
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure the top eyebrow badge, page title, and subtitle description for the public IQAC portal.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveText('save_header', header, 'Header settings updated successfully!');
            }}
            className="space-y-4 max-w-3xl"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Eyebrow / Badge Text
              </label>
              <input type="text"
                value={header.subtitle || ''}
                onChange={(e) => setHeader({ ...header, subtitle: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                placeholder="e.g. Quality Control"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Main Page Title
              </label>
              <input type="text"
                value={header.title || ''}
                onChange={(e) => setHeader({ ...header, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                placeholder="e.g. Audit & Accreditation Portal"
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
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                placeholder="Access compliance dossiers, minutes of quality cell meetings..."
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
                {activeModal.type === 'function' && 'Key Function'}
                {activeModal.type === 'member' && 'Committee Member'}
                {activeModal.type === 'mom' && 'Minutes of Meeting (MOM)'}
                {activeModal.type === 'mou' && 'MoU Meeting Document'}
                {activeModal.type === 'naac' && 'NAAC Certification'}
                {activeModal.type === 'rti_doc' && 'RTI Document'}
                {activeModal.type === 'nirf' && 'NIRF Report'}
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
                const section =
                  activeModal.type === 'member'
                    ? 'members'
                    : activeModal.type === 'function'
                    ? 'functions'
                    : activeModal.type;

                handleItemAction(section, activeModal.mode, activeModal.item);
              }}
              className="space-y-4 text-xs"
            >
              {/* --- Function Form --- */}
              {activeModal.type === 'function' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Function Statement / Benchmark
                  </label>
                  <FloatingRichText isTextarea={true}
                    rows={3}
                    value={activeModal.item.content || ''}
                    onChange={(e) =>
                      setActiveModal({
                        ...activeModal,
                        item: { ...activeModal.item, content: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                    placeholder="e.g. Setting quality benchmarks for academic/non-academic operations"
                    required
                  />
                </div>
              )}

              {/* --- Committee Member Form --- */}
              {activeModal.type === 'member' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      NAAC Criteria / Representation
                    </label>
                    <input type="text"
                      value={activeModal.item.criteria || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, criteria: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      placeholder="e.g. Member of Faculty (Professor)"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Member Name
                    </label>
                    <input type="text"
                      value={activeModal.item.name || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, name: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder="e.g. Dr. P. MOHANRAJ"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Designation / Role
                    </label>
                    <input type="text"
                      value={activeModal.item.role || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, role: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      placeholder="e.g. PROFESSOR / ASSOCIATE PROFESSOR"
                      required
                    />
                  </div>
                </>
              )}

              {/* --- MOM / NAAC / RTI / NIRF Form --- */}
              {['mom', 'mou', 'naac', 'rti_doc', 'nirf'].includes(activeModal.type) && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Document Title
                    </label>
                    <input type="text"
                      value={activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder={
                        activeModal.type === 'mom'
                          ? 'e.g. IQAC MOM 2023-24'
                          : activeModal.type === 'mou'
                          ? 'e.g. MoU Meeting – Industry Partner 2024'
                          : activeModal.type === 'naac'
                          ? 'e.g. Self Study Report (SSR)'
                          : activeModal.type === 'nirf'
                          ? 'e.g. NIRF Report 2027'
                          : 'e.g. RTI Statutory Disclosures'
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {activeModal.type === 'nirf'
                        ? 'Cycle Year'
                        : activeModal.type === 'naac'
                        ? 'Accreditation Badge / Tag'
                        : 'Description / Notes'}
                    </label>
                    <input type="text"
                      value={activeModal.item.description || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, description: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      placeholder={
                        activeModal.type === 'nirf'
                          ? '2027'
                          : activeModal.type === 'naac'
                          ? 'NAAC A+ accredited'
                          : activeModal.type === 'mou'
                          ? 'MoU Meeting Resolution Document'
                          : 'Quality Resolution Minute'
                      }
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      PDF Document Path
                    </label>
                    <div className="space-y-2">
                      <input type="text"
                        value={activeModal.item.file_path || ''}
                        onChange={(e) =>
                          setActiveModal({
                            ...activeModal,
                            item: { ...activeModal.item, file_path: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono"
                        placeholder="/assets/Files/..."
                        required
                      />

                      <div className="flex items-center gap-3">
                        <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingPdf ? 'Uploading PDF...' : 'Upload / Replace PDF'}</span>
                          <input
                            type="file"
                            accept="application/pdf"
                            onChange={(e) =>
                              handleFileUpload(e, (filePath, origName) => {
                                setActiveModal({
                                  ...activeModal,
                                  item: {
                                    ...activeModal.item,
                                    file_path: filePath,
                                    original_name: origName
                                  }
                                });
                              })
                            }
                            className="hidden"
                            disabled={uploadingPdf}
                          />
                        </label>

                        {activeModal.item.file_path && (
                          <a
                            href={activeModal.item.file_path}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" /> View Uploaded File
                          </a>
                        )}
                      </div>
                    </div>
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
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"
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
