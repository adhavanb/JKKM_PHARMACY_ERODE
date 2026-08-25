import React, { useState, useEffect, useCallback } from 'react';
import FloatingRichText from './FloatingRichText';
import ImageCropUploader from './ImageCropUploader';
import {
  Stethoscope,
  Ambulance,
  UserCheck,
  Activity,
  Laptop,
  Clock,
  Image as ImageIcon,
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
  PhoneCall,
  Upload,
  HeartPulse,
  ShieldCheck
} from 'lucide-react';

export default function HealthFacilitiesManager({ activeSubTab = 'quality-health-centre', onToast = () => {} }) {
  // Normalize initial active tab
  const getInitialTab = () => {
    if (activeSubTab === 'quality-health-emergency') return 'emergency-care';
    if (activeSubTab === 'quality-health-staff') return 'medical-staff';
    if (activeSubTab === 'quality-health-services') return 'services';
    if (activeSubTab === 'quality-health-digital') return 'digital-health';
    if (activeSubTab === 'quality-health-schedule') return 'schedule';
    if (activeSubTab === 'quality-health-gallery') return 'gallery';
    if (activeSubTab === 'quality-health-header') return 'header';
    return 'dedicated-centre';
  };

  const [currentTab, setCurrentTab] = useState(getInitialTab());
  const [loading, setLoading] = useState(true);

  // States for all 7 sections + Header
  const [header, setHeader] = useState({
    title: 'Health Facilities',
    subtitle: 'Campus Well-being',
    content_text: ''
  });

  const [dedicatedCentre, setDedicatedCentre] = useState({
    title: '',
    content_text: '',
    stat1_value: '',
    stat1_label: '',
    stat2_value: '',
    stat2_label: ''
  });

  const [emergencyCare, setEmergencyCare] = useState({
    title: '',
    content_text: '',
    hotline_label: '',
    hotline_number: '',
    button_text: '',
    button_link: ''
  });

  const [medicalStaff, setMedicalStaff] = useState([]);
  const [services, setServices] = useState([]);

  const [digitalHealth, setDigitalHealth] = useState({
    title: '',
    content_text: '',
    button_text: '',
    button_link: ''
  });

  const [schedule, setSchedule] = useState({
    header: { title: '', subtitle: '' },
    slots: []
  });

  const [gallery, setGallery] = useState({
    header: { title: '', subtitle: '' },
    images: []
  });

  // Modal / Form States
  const [activeModal, setActiveModal] = useState(null); // { sectionKey, mode: 'add'|'edit', item: {}, label: '' }
  const [saveStatus, setSaveStatus] = useState({ success: false, message: '' });
  const [uploading, setUploading] = useState(false);
  const [showCropper, setShowCropper] = useState(false);

  // Sync prop changes
  useEffect(() => {
    setCurrentTab(getInitialTab());
  }, [activeSubTab]);

  // Fetch all Health Facilities data
  const fetchData = useCallback(() => {
    setLoading(true);
    fetch('/api/health_facilities_manager.php')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && resData.data) {
          const d = resData.data;
          if (d.header) setHeader(d.header);
          if (d.dedicated_centre) setDedicatedCentre(d.dedicated_centre);
          if (d.emergency_care) setEmergencyCare(d.emergency_care);
          if (Array.isArray(d.medical_staff)) setMedicalStaff(d.medical_staff);
          if (Array.isArray(d.services)) setServices(d.services);
          if (d.digital_health) setDigitalHealth(d.digital_health);
          if (d.schedule) setSchedule(d.schedule);
          if (d.gallery) setGallery(d.gallery);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching health facilities data:', err);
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
    fetch('/api/health_facilities_manager.php', {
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
    fetch('/api/health_facilities_manager.php', {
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

  // Image Upload Handler
  const handleImageUpload = async (e, onComplete) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'health');

    setUploading(true);
    try {
      const res = await fetch('/api/upload.php', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.status === 'success' && data.file_path) {
        triggerToast('Image uploaded successfully!');
        onComplete(data.file_path);
      } else {
        triggerToast(data.message || 'Upload failed', 'error');
      }
    } catch {
      triggerToast('Upload error', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-slate-500 gap-4">
        <div className="w-10 h-10 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-bold text-slate-600">Loading Health Facilities Management Console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans pb-16">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-400 mb-2">
            <HeartPulse className="w-4 h-4" />
            <span>Quality & Committees / Health & Ambulance Facilities Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-poppins text-white tracking-tight">
            Health & Ambulance Facilities Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl font-normal">
            Manage all 7 public sections: Dedicated Health Centre, Emergency Care & 24/7 Ambulance, Medical Staff Profiles, Health Care Services, Digital Health Portal, Daily Health Schedule, and Infrastructure Gallery.
          </p>
        </div>

        <a
          href="/committees/health-facilities"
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
          onClick={() => setCurrentTab('dedicated-centre')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'dedicated-centre'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          <span>1. Dedicated Health Centre</span>
        </button>

        <button
          onClick={() => setCurrentTab('emergency-care')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'emergency-care'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Ambulance className="w-3.5 h-3.5" />
          <span>2. Emergency Care</span>
        </button>

        <button
          onClick={() => setCurrentTab('medical-staff')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'medical-staff'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>3. Medical Staff Profiles</span>
        </button>

        <button
          onClick={() => setCurrentTab('services')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'services'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>4. Health Services</span>
        </button>

        <button
          onClick={() => setCurrentTab('digital-health')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'digital-health'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Laptop className="w-3.5 h-3.5" />
          <span>5. Digital Health</span>
        </button>

        <button
          onClick={() => setCurrentTab('schedule')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'schedule'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>6. Daily Schedule</span>
        </button>

        <button
          onClick={() => setCurrentTab('gallery')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'gallery'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>7. Infrastructure Gallery</span>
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
      {/* 1. DEDICATED HEALTH CENTRE */}
      {/* ============================================================ */}
      {currentTab === 'dedicated-centre' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">
              Dedicated Health Centre Section Settings
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure the MoU description paragraph and the two availability stat highlight cards.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveText('save_dedicated_centre', dedicatedCentre, 'Dedicated Health Centre settings saved!');
            }}
            className="space-y-5"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Section Heading
              </label>
              <FloatingRichText
                value={dedicatedCentre.title || ''}
                onChange={(e) => setDedicatedCentre({ ...dedicatedCentre, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Clinical Linkage & MoU Description
              </label>
              <FloatingRichText isTextarea={true}
                rows={4}
                value={dedicatedCentre.content_text || ''}
                onChange={(e) => setDedicatedCentre({ ...dedicatedCentre, content_text: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Stat 1 */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary">Stat Card 1</span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Value (e.g. 24/7)</label>
                  <FloatingRichText
                    value={dedicatedCentre.stat1_value || ''}
                    onChange={(e) => setDedicatedCentre({ ...dedicatedCentre, stat1_value: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Label (e.g. Availability)</label>
                  <FloatingRichText
                    value={dedicatedCentre.stat1_label || ''}
                    onChange={(e) => setDedicatedCentre({ ...dedicatedCentre, stat1_label: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                </div>
              </div>

              {/* Stat 2 */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-accent">Stat Card 2</span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Value (e.g. Free)</label>
                  <FloatingRichText
                    value={dedicatedCentre.stat2_value || ''}
                    onChange={(e) => setDedicatedCentre({ ...dedicatedCentre, stat2_value: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Label (e.g. Consultation)</label>
                  <FloatingRichText
                    value={dedicatedCentre.stat2_label || ''}
                    onChange={(e) => setDedicatedCentre({ ...dedicatedCentre, stat2_label: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20 transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save Dedicated Health Centre
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. EMERGENCY CARE */}
      {/* ============================================================ */}
      {currentTab === 'emergency-care' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">
              Emergency Care & 24/7 Ambulance Settings
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure the red emergency care card, emergency hotline phone number, and action button.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveText('save_emergency_care', emergencyCare, 'Emergency Care settings saved!');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Section Heading
              </label>
              <FloatingRichText
                value={emergencyCare.title || ''}
                onChange={(e) => setEmergencyCare({ ...emergencyCare, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-red-700"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Emergency Care & Ambulance Description
              </label>
              <FloatingRichText isTextarea={true}
                rows={3}
                value={emergencyCare.content_text || ''}
                onChange={(e) => setEmergencyCare({ ...emergencyCare, content_text: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Hotline Subtitle Label
                </label>
                <FloatingRichText
                  value={emergencyCare.hotline_label || ''}
                  onChange={(e) => setEmergencyCare({ ...emergencyCare, hotline_label: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                  placeholder="Emergency Hotline"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Emergency Phone Number
                </label>
                <FloatingRichText
                  value={emergencyCare.hotline_number || ''}
                  onChange={(e) => setEmergencyCare({ ...emergencyCare, hotline_number: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold tracking-wider"
                  placeholder="+91 99524 79006"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Action Button Text
                </label>
                <FloatingRichText
                  value={emergencyCare.button_text || ''}
                  onChange={(e) => setEmergencyCare({ ...emergencyCare, button_text: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                  placeholder="Call Now"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Action Button Link / Tel URI
                </label>
                <FloatingRichText
                  value={emergencyCare.button_link || ''}
                  onChange={(e) => setEmergencyCare({ ...emergencyCare, button_link: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono"
                  placeholder="tel:+919952479006"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20 transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save Emergency Care
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. MEDICAL STAFF PROFILES */}
      {/* ============================================================ */}
      {currentTab === 'medical-staff' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Medical Staff Profiles ({medicalStaff.length} Staff Members)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage campus medical officer (doctor) and nursing staff profiles.
              </p>
            </div>
            <button
              onClick={() =>
                setActiveModal({
                  sectionKey: 'medical-staff',
                  mode: 'add',
                  label: 'Medical Staff Member',
                  item: { badge: 'Campus Doctor', name: '', degree: 'MBBS', role: 'Medical Officer', icon: 'FaUserMd' }
                })
              }
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Medical Staff
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {medicalStaff.map((staff, idx) => (
              <div
                key={staff.id}
                className={`p-6 rounded-3xl border transition-all flex flex-col justify-between items-center text-center gap-4 ${
                  staff.is_active
                    ? 'bg-slate-50/70 border-slate-200/70 hover:bg-white hover:shadow-lg'
                    : 'bg-slate-100/50 border-slate-200 opacity-60'
                }`}
              >
                <div className="w-full flex justify-between items-center text-xs">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full" dangerouslySetInnerHTML={{ __html: staff.badge }}>
                  </span>
                  <button
                    onClick={() => handleItemAction('medical-staff', 'toggle', { id: staff.id })}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      staff.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {staff.is_active ? 'Active' : 'Hidden'}
                  </button>
                </div>

                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center border-4 border-white shadow-md text-primary overflow-hidden my-2 shrink-0">
                  {staff.icon && !staff.icon.startsWith('Fa') ? (
                    <img src={staff.icon} alt={staff.name} className="w-full h-full object-cover" />
                  ) : (
                    <UserCheck className="w-8 h-8" />
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold font-poppins text-slate-900" dangerouslySetInnerHTML={{ __html: staff.name }}></h3>
                  <p className="text-slate-500 text-xs font-semibold mt-0.5" dangerouslySetInnerHTML={{ __html: staff.degree }}></p>
                  <p className="text-[11px] text-slate-400 mt-1" dangerouslySetInnerHTML={{ __html: staff.role }}></p>
                </div>

                <div className="w-full flex items-center justify-between pt-3 border-t border-slate-200/60 text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleReorder('medical-staff', medicalStaff, idx, -1)}
                      disabled={idx === 0}
                      title="Move Up"
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleReorder('medical-staff', medicalStaff, idx, 1)}
                      disabled={idx === medicalStaff.length - 1}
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
                          sectionKey: 'medical-staff',
                          mode: 'edit',
                          label: 'Medical Staff Member',
                          item: { ...staff }
                        })
                      }
                      className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete ${staff.name}?`)) {
                          handleItemAction('medical-staff', 'delete', { id: staff.id });
                        }
                      }}
                      className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. HEALTH CARE SERVICES */}
      {/* ============================================================ */}
      {currentTab === 'services' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Health Care Services ({services.length} Items)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage list of on-campus clinical offerings and trauma support services.
              </p>
            </div>
            <button
              onClick={() =>
                setActiveModal({
                  sectionKey: 'services',
                  mode: 'add',
                  label: 'Health Care Service',
                  item: { service_name: '' }
                })
              }
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Service
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((srv, idx) => (
              <div
                key={srv.id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  srv.is_active
                    ? 'bg-slate-50/70 border-slate-200/70 hover:bg-white hover:shadow-sm'
                    : 'bg-slate-100/50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-800">{srv.service_name}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleReorder('services', services, idx, -1)}
                    disabled={idx === 0}
                    title="Move Up"
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleReorder('services', services, idx, 1)}
                    disabled={idx === services.length - 1}
                    title="Move Down"
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleItemAction('services', 'toggle', { id: srv.id })}
                    className={`p-1.5 rounded-lg ${
                      srv.is_active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {srv.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() =>
                      setActiveModal({
                        sectionKey: 'services',
                        mode: 'edit',
                        label: 'Health Care Service',
                        item: { ...srv }
                      })
                    }
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete ${srv.service_name}?`)) {
                        handleItemAction('services', 'delete', { id: srv.id });
                      }
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 5. DIGITAL HEALTH */}
      {/* ============================================================ */}
      {currentTab === 'digital-health' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">
              Digital Health Portal Card Settings
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure the dark digital health management card and student portal button URL.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveText('save_digital_health', digitalHealth, 'Digital Health settings saved!');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Section Heading
              </label>
              <input
                type="text"
                value={digitalHealth.title || ''}
                onChange={(e) => setDigitalHealth({ ...digitalHealth, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Description Paragraph
              </label>
              <FloatingRichText isTextarea={true}
                rows={4}
                value={digitalHealth.content_text || ''}
                onChange={(e) => setDigitalHealth({ ...digitalHealth, content_text: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Action Button Text
                </label>
                <input
                  type="text"
                  value={digitalHealth.button_text || ''}
                  onChange={(e) => setDigitalHealth({ ...digitalHealth, button_text: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="Access Health Portal"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Portal Link / URL
                </label>
                <input
                  type="url"
                  value={digitalHealth.button_link || ''}
                  onChange={(e) => setDigitalHealth({ ...digitalHealth, button_link: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono"
                  placeholder="https://portal.jkkmihscp.org"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20 transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save Digital Health
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================ */}
      {/* 6. DAILY HEALTH PROGRAM */}
      {/* ============================================================ */}
      {currentTab === 'schedule' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Daily Health Program Header
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure the schedule heading and subtitle text.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_schedule_header', schedule.header, 'Schedule header saved!');
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Section Heading
                  </label>
                  <FloatingRichText
                    value={schedule.header.title || ''}
                    onChange={(e) =>
                      setSchedule({
                        ...schedule,
                        header: { ...schedule.header, title: e.target.value }
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Section Subtitle
                  </label>
                  <FloatingRichText
                    value={schedule.header.subtitle || ''}
                    onChange={(e) =>
                      setSchedule({
                        ...schedule,
                        header: { ...schedule.header, subtitle: e.target.value }
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save Schedule Header
                </button>
              </div>
            </form>
          </div>

          {/* Schedule Slots Manager */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins">
                  Schedule Operating Slots ({schedule.slots.length} Slots)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage standard operating hours and 24-hour emergency services.
                </p>
              </div>
              <button
                onClick={() =>
                  setActiveModal({
                    sectionKey: 'schedule-slots',
                    mode: 'add',
                    label: 'Schedule Slot',
                    item: { time: '08:00 AM', label: 'Morning OPD', is_highlight: '0' }
                  })
                }
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Slot
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {schedule.slots.map((slot, idx) => (
                <div
                  key={slot.id}
                  className={`p-5 rounded-2xl border text-center transition-all flex flex-col justify-between gap-3 ${
                    slot.is_highlight === '1'
                      ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="block text-xl font-bold font-poppins">{slot.time}</span>
                    <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">{slot.label}</span>
                  </div>

                  <div className="flex items-center justify-center gap-1 pt-2 border-t border-slate-200/60">
                    <button
                      onClick={() => handleReorder('schedule-slots', schedule.slots, idx, -1)}
                      disabled={idx === 0}
                      title="Move Left"
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleReorder('schedule-slots', schedule.slots, idx, 1)}
                      disabled={idx === schedule.slots.length - 1}
                      title="Move Right"
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setActiveModal({
                          sectionKey: 'schedule-slots',
                          mode: 'edit',
                          label: 'Schedule Slot',
                          item: { ...slot }
                        })
                      }
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete slot ${slot.time}?`)) {
                          handleItemAction('schedule-slots', 'delete', { id: slot.id });
                        }
                      }}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 7. MEDICAL INFRASTRUCTURE GALLERY */}
      {/* ============================================================ */}
      {currentTab === 'gallery' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Medical Infrastructure Gallery Header
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure the gallery section title and subtitle.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_gallery_header', gallery.header, 'Gallery header saved!');
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Section Heading
                  </label>
                  <FloatingRichText
                    value={gallery.header.title || ''}
                    onChange={(e) =>
                      setGallery({
                        ...gallery,
                        header: { ...gallery.header, title: e.target.value }
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Section Subtitle
                  </label>
                  <FloatingRichText
                    value={gallery.header.subtitle || ''}
                    onChange={(e) =>
                      setGallery({
                        ...gallery,
                        header: { ...gallery.header, subtitle: e.target.value }
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save Gallery Header
                </button>
              </div>
            </form>
          </div>

          {/* Gallery Images Manager */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins">
                  Medical Infrastructure Photos ({gallery.images.length} Images)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Upload and manage photo cards for on-campus health facilities.
                </p>
              </div>
              <button
                onClick={() =>
                  setActiveModal({
                    sectionKey: 'gallery-images',
                    mode: 'add',
                    label: 'Gallery Photo',
                    item: { caption: '', image_url: '' }
                  })
                }
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Photo
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {gallery.images.map((img, idx) => (
                <div
                  key={img.id}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col justify-between"
                >
                  <div className="h-48 w-full bg-slate-200 relative overflow-hidden">
                    <img
                      src={img.image_url}
                      alt={img.caption}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = '/assets/images/WhatsApp Image 2026-07-31 at 2.32.01 PM (1).jpeg';
                      }}
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <span className="text-xs font-bold text-slate-800 block truncate">{img.caption}</span>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleReorder('gallery-images', gallery.images, idx, -1)}
                          disabled={idx === 0}
                          title="Move Left"
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleReorder('gallery-images', gallery.images, idx, 1)}
                          disabled={idx === gallery.images.length - 1}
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
                              sectionKey: 'gallery-images',
                              mode: 'edit',
                              label: 'Gallery Photo',
                              item: { ...img }
                            })
                          }
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete this photo?`)) {
                              handleItemAction('gallery-images', 'delete', { id: img.id });
                            }
                          }}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 8. PARENT HEADER SETTINGS */}
      {/* ============================================================ */}
      {currentTab === 'header' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">
              Health Facilities Page-Level Header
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
                rows={4}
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
              {/* Medical Staff Form */}
              {activeModal.sectionKey === 'medical-staff' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Role Badge</label>
                    <input
                      type="text"
                      value={activeModal.item.badge || activeModal.item.button_text || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, badge: e.target.value, button_text: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      placeholder="e.g. Campus Doctor / Nursing Staff"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Staff Name</label>
                    <input
                      type="text"
                      value={activeModal.item.name || activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, name: e.target.value, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      placeholder="e.g. Dr. U. Manikandan"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Qualification / Degree</label>
                    <input
                      type="text"
                      value={activeModal.item.degree || activeModal.item.subtitle || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, degree: e.target.value, subtitle: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      placeholder="e.g. MBBS / M.Sc. (Nursing)"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Designation</label>
                    <input
                      type="text"
                      value={activeModal.item.role || activeModal.item.description || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, role: e.target.value, description: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      placeholder="e.g. Medical Officer / Healthcare Nursing Officer"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Image URL / Upload</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={activeModal.item.image_url || activeModal.item.icon || ''}
                        onChange={(e) =>
                          setActiveModal({
                            ...activeModal,
                            item: { ...activeModal.item, image_url: e.target.value, icon: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        placeholder="/assets/images/..."
                      />
                       <button
                          type="button"
                          onClick={() => setShowCropper(true)}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer flex items-center gap-1 shrink-0 text-xs font-sans"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload & Crop</span>
                        </button>
                      </div>
                  </div>
                </>
              )}

              {/* Service Form */}
              {activeModal.sectionKey === 'services' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Service Name</label>
                  <FloatingRichText
                    value={activeModal.item.service_name || activeModal.item.title || ''}
                    onChange={(e) =>
                      setActiveModal({
                        ...activeModal,
                        item: { ...activeModal.item, service_name: e.target.value, title: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                    placeholder="e.g. Primary Medical Consultation"
                    required
                  />
                </div>
              )}

              {/* Schedule Slot Form */}
              {activeModal.sectionKey === 'schedule-slots' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Time Slot</label>
                    <FloatingRichText
                      value={activeModal.item.time || activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, time: e.target.value, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder="e.g. 08:00 AM or 24 Hours"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Activity Label</label>
                    <FloatingRichText
                      value={activeModal.item.label || activeModal.item.subtitle || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, label: e.target.value, subtitle: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      placeholder="e.g. Morning OPD / Emergency Services"
                      required
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="isHighlight"
                      checked={activeModal.item.is_highlight === '1' || activeModal.item.button_text === '1'}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: {
                            ...activeModal.item,
                            is_highlight: e.target.checked ? '1' : '0',
                            button_text: e.target.checked ? '1' : '0'
                          }
                        })
                      }
                      className="w-4 h-4 text-rose-600 rounded"
                    />
                    <label htmlFor="isHighlight" className="font-bold text-slate-700">
                      Emergency / Special Highlight Style
                    </label>
                  </div>
                </>
              )}

              {/* Gallery Image Form */}
              {activeModal.sectionKey === 'gallery-images' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Photo Caption</label>
                    <input
                      type="text"
                      value={activeModal.item.caption || activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, caption: e.target.value, title: e.target.value }
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      placeholder="e.g. 24/7 Pharmacy Setup"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Image URL / Upload</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={activeModal.item.image_url || ''}
                        onChange={(e) =>
                          setActiveModal({
                            ...activeModal,
                            item: { ...activeModal.item, image_url: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        placeholder="/assets/images/..."
                        required
                      />
                       <button
                          type="button"
                          onClick={() => setShowCropper(true)}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer flex items-center gap-1 shrink-0 text-xs font-sans"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload & Crop</span>
                        </button>
                      </div>
                    </div>

                  {activeModal.item.image_url && (
                    <div className="h-32 rounded-xl overflow-hidden border border-slate-200">
                      <img
                        src={activeModal.item.image_url}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/assets/images/WhatsApp Image 2026-07-31 at 2.32.01 PM (1).jpeg';
                        }}
                      />
                    </div>
                  )}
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
                  disabled={uploading}
                  className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" /> Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCropper && activeModal && (
        <ImageCropUploader
          currentImage={activeModal.item.image_url || activeModal.item.icon}
          onUploadComplete={(url) => {
            setActiveModal({
              ...activeModal,
              item: { ...activeModal.item, image_url: url, icon: url }
            });
            setShowCropper(false);
          }}
          onClose={() => setShowCropper(false)}
        />
      )}
    </div>
  );
}
