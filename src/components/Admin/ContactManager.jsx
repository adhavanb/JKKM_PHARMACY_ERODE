import React, { useState, useEffect, useCallback } from 'react';
import FloatingRichText from './FloatingRichText';
import {
  MapPin, Phone, Mail, Clock, MessageSquare, BookOpen, Map,
  Plus, Trash2, Edit3, ArrowUp, ArrowDown, Eye, EyeOff,
  Save, CheckCircle2, X, ExternalLink, Sparkles, User, Building2
} from 'lucide-react';

const TABS = [
  { id: 'header', label: 'Contact Header', icon: Sparkles },
  { id: 'postal-address', label: 'Postal Address', icon: MapPin },
  { id: 'phone-contacts', label: 'Phone Contacts', icon: Phone },
  { id: 'admin-contact', label: 'Administrative Contact', icon: Building2 },
  { id: 'email-admissions', label: 'Email Admissions', icon: Mail },
  { id: 'office-hours', label: 'Office Hours', icon: Clock },
  { id: 'form-settings', label: 'Send Us a Message', icon: MessageSquare },
  { id: 'directory', label: 'Telephone Directory', icon: BookOpen },
  { id: 'location-map', label: 'Location / Google Map', icon: Map },
];

const TAB_IDS = {
  'contact-header': 'header',
  'contact-postal': 'postal-address',
  'contact-phones': 'phone-contacts',
  'contact-admin': 'admin-contact',
  'contact-email': 'email-admissions',
  'contact-hours': 'office-hours',
  'contact-form': 'form-settings',
  'contact-directory': 'directory',
  'contact-map': 'location-map',
};

export default function ContactManager({ activeSubTab = 'contact-header', onToast = () => {} }) {
  const getInitialTab = () => TAB_IDS[activeSubTab] || 'header';

  const [currentTab, setCurrentTab] = useState(getInitialTab());
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState({ success: false, message: '' });
  const [activeModal, setActiveModal] = useState(null);

  // Section state
  const [header, setHeader] = useState({ title: 'Contact Us', subtitle: 'Get In Touch', content_text: '' });
  const [postalAddress, setPostalAddress] = useState({ title: 'Postal Address', content_text: '' });
  const [phoneContacts, setPhoneContacts] = useState([]);
  const [adminContact, setAdminContact] = useState({ title: 'Administrative Contact', content_text: '', button_link: '' });
  const [emailAdmissions, setEmailAdmissions] = useState({ title: 'Email Admissions', content_text: '' });
  const [officeHours, setOfficeHours] = useState({ title: 'Office Hours', content_text: '' });
  const [formSettings, setFormSettings] = useState({ title: 'Send Us a Message', button_text: 'Send Query', secondary_content: '' });
  const [directory, setDirectory] = useState([]);
  const [locationMap, setLocationMap] = useState({ title: 'Campus Map', content_text: '', button_link: '' });

  useEffect(() => { setCurrentTab(getInitialTab()); }, [activeSubTab]);

  const fetchData = useCallback(() => {
    setLoading(true);
    fetch('/api/contact_manager.php')
      .then(r => r.json())
      .then(res => {
        if (res.status === 'success' && res.data) {
          const d = res.data;
          if (d.header) setHeader(d.header);
          if (d['postal-address']) setPostalAddress(d['postal-address']);
          if (Array.isArray(d.phone_contacts)) setPhoneContacts(d.phone_contacts);
          if (d['admin-contact']) setAdminContact(d['admin-contact']);
          if (d['email-admissions']) setEmailAdmissions(d['email-admissions']);
          if (d['office-hours']) setOfficeHours(d['office-hours']);
          if (d['form-settings']) setFormSettings(d['form-settings']);
          if (Array.isArray(d.directory)) setDirectory(d.directory);
          if (d['location-map']) setLocationMap(d['location-map']);
        }
        setLoading(false);
      })
      .catch(() => { setLoading(false); onToast('Failed to connect to backend', 'error'); });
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

  const saveSection = (action, payload, successMsg) => {
    fetch('/api/contact_manager.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload })
    })
      .then(r => r.json())
      .then(res => {
        if (res.status === 'success') { triggerToast(successMsg || 'Saved!'); fetchData(); }
        else triggerToast(res.message || 'Save failed', 'error');
      })
      .catch(() => triggerToast('Network error', 'error'));
  };

  const itemAction = (section, action, payload) => {
    fetch('/api/contact_manager.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section, action, ...payload })
    })
      .then(r => r.json())
      .then(res => {
        if (res.status === 'success') { triggerToast(res.message || 'Done!'); setActiveModal(null); fetchData(); }
        else triggerToast(res.message || 'Failed', 'error');
      })
      .catch(() => triggerToast('Network error', 'error'));
  };

  const reorder = (section, list, index, dir) => {
    const ti = index + dir;
    if (ti < 0 || ti >= list.length) return;
    const nl = [...list];
    [nl[index], nl[ti]] = [nl[ti], nl[index]];
    itemAction(section, 'reorder', { order: nl.map(i => i.id) });
  };

  if (loading) return (
    <div className="p-16 flex flex-col items-center gap-4 text-slate-500">
      <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm font-bold text-slate-600">Loading Contact Management...</p>
    </div>
  );

  const cardClass = "bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6";
  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-teal-400 transition-colors";
  const saveBtn = (text = 'Save Changes') => (
    <div className="flex justify-end pt-2">
      <button type="submit" className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2">
        <Save className="w-4 h-4" />{text}
      </button>
    </div>
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-400 mb-2">
            <Phone className="w-4 h-4" /><span>Contact Us Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-poppins tracking-tight">Contact Us Management</h1>
          <p className="text-xs text-slate-300 mt-1.5 max-w-2xl">
            Manage Contact Header, Postal Address, Phone Contacts, Administrative Contact, Email Admissions, Office Hours, Contact Form, Telephone Directory (11 entries), and Google Map location.
          </p>
        </div>
        <a href="/contact" target="_blank" rel="noreferrer"
          className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-bold border border-white/20 flex items-center gap-2 shrink-0 self-start md:self-center">
          <ExternalLink className="w-4 h-4" /> View Live Page
        </a>
      </div>

      {/* Toast */}
      {saveStatus.message && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-3 ${saveStatus.success ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'}`}>
          <CheckCircle2 className="w-5 h-5 shrink-0" />{saveStatus.message}
        </div>
      )}

      {/* Sub-nav */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setCurrentTab(tab.id)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all ${currentTab === tab.id ? 'bg-teal-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}>
            <tab.icon className="w-3.5 h-3.5" />{tab.label}
          </button>
        ))}
      </div>

      {/* ── 1. CONTACT HEADER ── */}
      {currentTab === 'header' && (
        <div className={cardClass}>
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">Contact Page Header</h2>
            <p className="text-xs text-slate-500 mt-1">Eyebrow badge, page title, and description paragraph shown at the top of /contact.</p>
          </div>
          <form onSubmit={e => { e.preventDefault(); saveSection('save_header', header, 'Header saved!'); }} className="space-y-4 max-w-3xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Eyebrow Badge Text</label>
              <input type="text" value={header.subtitle || ''} onChange={e => setHeader({...header, subtitle: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Page Title (H1)</label>
              <input type="text" value={header.title || ''} onChange={e => setHeader({...header, title: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Subtitle / Description</label>
              <FloatingRichText isTextarea={true} rows={3} value={header.content_text || ''} onChange={e => setHeader({...header, content_text: e.target.value})} className={`${inputClass} font-normal leading-relaxed`} required />
            </div>
            {saveBtn('Save Header')}
          </form>
        </div>
      )}

      {/* ── 2. POSTAL ADDRESS ── */}
      {currentTab === 'postal-address' && (
        <div className={cardClass}>
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">Postal Address Card</h2>
            <p className="text-xs text-slate-500 mt-1">The address displayed in the first contact card with a map pin icon.</p>
          </div>
          <form onSubmit={e => { e.preventDefault(); saveSection('save_postal_address', postalAddress, 'Postal address saved!'); }} className="space-y-4 max-w-3xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Card Title</label>
              <input type="text" value={postalAddress.title || ''} onChange={e => setPostalAddress({...postalAddress, title: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Full Postal Address</label>
              <FloatingRichText isTextarea={true} rows={5} value={postalAddress.content_text || ''} onChange={e => setPostalAddress({...postalAddress, content_text: e.target.value})} className={`${inputClass} font-normal leading-relaxed`} required />
              <p className="text-[10px] text-slate-400 mt-1">Use line breaks to separate address lines as they appear publicly.</p>
            </div>
            {saveBtn('Save Postal Address')}
          </form>
        </div>
      )}

      {/* ── 3. PHONE CONTACTS ── */}
      {currentTab === 'phone-contacts' && (
        <div className={cardClass}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">Phone Contacts ({phoneContacts.length} Numbers)</h2>
              <p className="text-xs text-slate-500 mt-1">Landline, cell, and additional phone numbers shown in the phone card.</p>
            </div>
            <button onClick={() => setActiveModal({ section: 'phone-contacts', mode: 'add', label: 'Phone Contact', item: { label: '', number: '' } })}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Phone
            </button>
          </div>
          <div className="space-y-3">
            {phoneContacts.map((ph, idx) => (
              <div key={ph.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${ph.is_active ? 'bg-slate-50 border-slate-200' : 'bg-slate-100/50 border-slate-200 opacity-60'}`}>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-teal-600 shrink-0" />
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-700">{ph.label}</span>
                    <p className="text-sm font-bold text-slate-800 tracking-wider">{ph.number}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => reorder('phone-contacts', phoneContacts, idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button onClick={() => reorder('phone-contacts', phoneContacts, idx, 1)} disabled={idx === phoneContacts.length - 1} className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                  <button onClick={() => itemAction('phone-contacts', 'toggle', { id: ph.id })} className={`p-1.5 rounded-lg ${ph.is_active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'}`}>{ph.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}</button>
                  <button onClick={() => setActiveModal({ section: 'phone-contacts', mode: 'edit', label: 'Phone Contact', item: { ...ph } })} className="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-lg text-xs font-bold flex items-center gap-1"><Edit3 className="w-3 h-3" /> Edit</button>
                  <button onClick={() => { if (window.confirm(`Delete ${ph.label}?`)) itemAction('phone-contacts', 'delete', { id: ph.id }); }} className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1"><Trash2 className="w-3 h-3" /> Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 4. ADMINISTRATIVE CONTACT ── */}
      {currentTab === 'admin-contact' && (
        <div className={cardClass}>
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">Administrative Contact Card</h2>
            <p className="text-xs text-slate-500 mt-1">The administrative phone number with clickable tel: link.</p>
          </div>
          <form onSubmit={e => { e.preventDefault(); saveSection('save_admin_contact', adminContact, 'Administrative contact saved!'); }} className="space-y-4 max-w-3xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Card Title</label>
              <input type="text" value={adminContact.title || ''} onChange={e => setAdminContact({...adminContact, title: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Phone Number (Displayed)</label>
              <input type="text" value={adminContact.content_text || ''} onChange={e => setAdminContact({...adminContact, content_text: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Tel: Link (href value)</label>
              <input type="text" value={adminContact.button_link || ''} onChange={e => setAdminContact({...adminContact, button_link: e.target.value})} className={`${inputClass} font-mono`} placeholder="tel:9789339900" required />
            </div>
            {saveBtn('Save Administrative Contact')}
          </form>
        </div>
      )}

      {/* ── 5. EMAIL ADMISSIONS ── */}
      {currentTab === 'email-admissions' && (
        <div className={cardClass}>
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">Email Admissions Card</h2>
            <p className="text-xs text-slate-500 mt-1">The admissions email address shown on the contact card.</p>
          </div>
          <form onSubmit={e => { e.preventDefault(); saveSection('save_email_admissions', emailAdmissions, 'Email saved!'); }} className="space-y-4 max-w-3xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Card Title</label>
              <input type="text" value={emailAdmissions.title || ''} onChange={e => setEmailAdmissions({...emailAdmissions, title: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Email Address</label>
              <input type="email" value={emailAdmissions.content_text || ''} onChange={e => setEmailAdmissions({...emailAdmissions, content_text: e.target.value})} className={inputClass} required />
            </div>
            {saveBtn('Save Email')}
          </form>
        </div>
      )}

      {/* ── 6. OFFICE HOURS ── */}
      {currentTab === 'office-hours' && (
        <div className={cardClass}>
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">Office Hours Card</h2>
            <p className="text-xs text-slate-500 mt-1">Working days and hours shown with the clock icon.</p>
          </div>
          <form onSubmit={e => { e.preventDefault(); saveSection('save_office_hours', officeHours, 'Office hours saved!'); }} className="space-y-4 max-w-3xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Card Title</label>
              <input type="text" value={officeHours.title || ''} onChange={e => setOfficeHours({...officeHours, title: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Working Hours Content</label>
              <FloatingRichText isTextarea={true} rows={4} value={officeHours.content_text || ''} onChange={e => setOfficeHours({...officeHours, content_text: e.target.value})} className={`${inputClass} font-normal leading-relaxed`} required />
              <p className="text-[10px] text-slate-400 mt-1">Use line breaks for multiple schedule lines (e.g., Monday - Saturday / Sunday).</p>
            </div>
            {saveBtn('Save Office Hours')}
          </form>
        </div>
      )}

      {/* ── 7. SEND US A MESSAGE (Form Settings) ── */}
      {currentTab === 'form-settings' && (
        <div className={cardClass}>
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">Send Us a Message — Contact Form Settings</h2>
            <p className="text-xs text-slate-500 mt-1">Configure the form title, submit button text, and success message. Field labels (Full Name, Email Address, Phone Number, Message Details) are fixed in layout.</p>
          </div>
          <form onSubmit={e => { e.preventDefault(); saveSection('save_form_settings', formSettings, 'Form settings saved!'); }} className="space-y-4 max-w-3xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Form Section Title</label>
              <input type="text" value={formSettings.title || ''} onChange={e => setFormSettings({...formSettings, title: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Submit Button Text</label>
              <input type="text" value={formSettings.button_text || ''} onChange={e => setFormSettings({...formSettings, button_text: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Success Message (shown after form submit)</label>
              <input type="text" value={formSettings.secondary_content || ''} onChange={e => setFormSettings({...formSettings, secondary_content: e.target.value})} className={inputClass} />
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500 space-y-1">
              <p className="font-bold text-slate-700">Fixed Form Fields (layout-controlled, not editable here):</p>
              <p>• Full Name (required)</p>
              <p>• Email Address (required)</p>
              <p>• Phone Number (optional)</p>
              <p>• Message Details (required)</p>
            </div>
            {saveBtn('Save Form Settings')}
          </form>
        </div>
      )}

      {/* ── 8. TELEPHONE DIRECTORY ── */}
      {currentTab === 'directory' && (
        <div className={cardClass}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">Telephone Directory ({directory.length} Entries)</h2>
              <p className="text-xs text-slate-500 mt-1">Direct contact numbers for all departments, officials, and emergency services. All 11 existing entries loaded from MySQL.</p>
            </div>
            <button onClick={() => setActiveModal({ section: 'directory', mode: 'add', label: 'Directory Entry', item: { role_label: '', person_name: '', phone: '', email: '' } })}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Contact
            </button>
          </div>
          <div className="space-y-3">
            {directory.map((entry, idx) => (
              <div key={entry.id} className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${entry.is_active ? 'bg-slate-50/70 border-slate-200/70 hover:bg-white hover:shadow-sm' : 'bg-slate-100/50 border-slate-200 opacity-60'}`}>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-xs font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-700 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">{entry.role_label}</span>
                    <p className="text-sm font-bold text-slate-800">{entry.person_name}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                      {entry.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {entry.phone}</span>}
                      {entry.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {entry.email}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  <button onClick={() => reorder('directory', directory, idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button onClick={() => reorder('directory', directory, idx, 1)} disabled={idx === directory.length - 1} className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                  <button onClick={() => itemAction('directory', 'toggle', { id: entry.id })} className={`p-1.5 rounded-lg ${entry.is_active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'}`}>{entry.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}</button>
                  <button onClick={() => setActiveModal({ section: 'directory', mode: 'edit', label: 'Directory Entry', item: { ...entry } })} className="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-lg text-xs font-bold flex items-center gap-1"><Edit3 className="w-3 h-3" /> Edit</button>
                  <button onClick={() => { if (window.confirm(`Delete ${entry.person_name}?`)) itemAction('directory', 'delete', { id: entry.id }); }} className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1"><Trash2 className="w-3 h-3" /> Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 9. LOCATION / GOOGLE MAP ── */}
      {currentTab === 'location-map' && (
        <div className={cardClass}>
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">Location / Google Map Settings</h2>
            <p className="text-xs text-slate-500 mt-1">Configure the Google Maps embed URL and location address displayed under the map.</p>
          </div>
          <form onSubmit={e => { e.preventDefault(); saveSection('save_location_map', locationMap, 'Map settings saved!'); }} className="space-y-4 max-w-3xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Map Title</label>
              <input type="text" value={locationMap.title || ''} onChange={e => setLocationMap({...locationMap, title: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Location Address (displayed text)</label>
              <FloatingRichText isTextarea={true} rows={2} value={locationMap.content_text || ''} onChange={e => setLocationMap({...locationMap, content_text: e.target.value})} className={`${inputClass} font-normal`} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Google Maps Embed URL (iframe src)</label>
              <FloatingRichText isTextarea={true} rows={3} value={locationMap.button_link || ''} onChange={e => setLocationMap({...locationMap, button_link: e.target.value})} className={`${inputClass} font-mono text-[10px] leading-relaxed`} required />
              <p className="text-[10px] text-slate-400 mt-1">Must be a Google Maps embed URL (maps.google.com/maps?q=...&output=embed). Do not paste full HTML iframe — paste only the src URL.</p>
            </div>
            {/* Preview */}
            {locationMap.button_link && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 h-48">
                <iframe title="Map Preview" width="100%" height="100%" src={locationMap.button_link} frameBorder="0" scrolling="no" />
              </div>
            )}
            {saveBtn('Save Map Settings')}
          </form>
        </div>
      )}

      {/* ── MODAL ── */}
      {activeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 max-h-[90vh] overflow-y-auto" data-lenis-prevent="true">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-poppins">
                {activeModal.mode === 'add' ? 'Add New ' : 'Edit '}{activeModal.label}
              </h3>
              <button onClick={() => setActiveModal(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={e => { e.preventDefault(); itemAction(activeModal.section, activeModal.mode, activeModal.item); }} className="space-y-4 text-xs">

              {/* Phone Contact form */}
              {activeModal.section === 'phone-contacts' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Label (e.g. Landline / Cell)</label>
                    <input type="text" value={activeModal.item.label || ''} onChange={e => setActiveModal({...activeModal, item: {...activeModal.item, label: e.target.value, title: e.target.value}})} className={`${inputClass} font-bold`} placeholder="Landline" required />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                    <input type="text" value={activeModal.item.number || ''} onChange={e => setActiveModal({...activeModal, item: {...activeModal.item, number: e.target.value, subtitle: e.target.value}})} className={`${inputClass} tracking-wider`} placeholder="04285-262220" required />
                  </div>
                </>
              )}

              {/* Directory entry form */}
              {activeModal.section === 'directory' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Role / Designation</label>
                    <input type="text" value={activeModal.item.role_label || ''} onChange={e => setActiveModal({...activeModal, item: {...activeModal.item, role_label: e.target.value}})} className={`${inputClass} font-bold`} placeholder="e.g. Principal / Librarian / Police" required />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Person / Organization Name</label>
                    <input type="text" value={activeModal.item.person_name || ''} onChange={e => setActiveModal({...activeModal, item: {...activeModal.item, person_name: e.target.value}})} className={inputClass} placeholder="e.g. Dr. P. Perumal" required />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                    <input type="text" value={activeModal.item.phone || ''} onChange={e => setActiveModal({...activeModal, item: {...activeModal.item, phone: e.target.value}})} className={`${inputClass} tracking-wider`} placeholder="9940939295" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                    <input type="email" value={activeModal.item.email || ''} onChange={e => setActiveModal({...activeModal, item: {...activeModal.item, email: e.target.value}})} className={inputClass} placeholder="principal@jkkmihscp.org" />
                  </div>
                </>
              )}

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-md flex items-center gap-1.5">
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
