import React, { useState, useEffect, useCallback } from 'react';
import FloatingRichText from './FloatingRichText';
import {
  Bell,
  Newspaper,
  FileText,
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
  Upload,
  Calendar,
  Tag,
  Download,
  Image as ImageIcon
} from 'lucide-react';

const CATEGORIES = ['Campus', 'Campaigns', 'Seminars', 'Placement', 'Academic', 'Research', 'Circular'];

export default function NewsManager({ activeSubTab = 'news-bell-signals', onToast = () => {} }) {
  // Normalize initial active tab
  const getInitialTab = () => {
    if (activeSubTab === 'news-articles') return 'articles';
    if (activeSubTab === 'news-newsletters') return 'newsletters';
    if (activeSubTab === 'news-header') return 'header';
    return 'bell-signals';
  };

  const [currentTab, setCurrentTab] = useState(getInitialTab());
  const [loading, setLoading] = useState(true);

  // States
  const [header, setHeader] = useState({
    title: 'News & Updates',
    subtitle: 'Info Corner',
    content_text: 'Keep track of recent community campaigns, research announcements, seminars, and official newsletters.'
  });

  const [bellSignals, setBellSignals] = useState({
    heading: '🔔 Public Announcement – Bell Signals',
    intro_title: 'Public Announcements – Bell Signals & Public Address System',
    intro_description: '',
    guidelines: [],
    photos: []
  });

  const [newsArticles, setNewsArticles] = useState([]);
  const [newsletters, setNewsletters] = useState([]);

  // Modal / Form States
  const [activeModal, setActiveModal] = useState(null); // { sectionKey, mode: 'add'|'edit', item: {}, label: '' }
  const [saveStatus, setSaveStatus] = useState({ success: false, message: '' });
  const [uploading, setUploading] = useState(false);

  // Sync prop changes
  useEffect(() => {
    setCurrentTab(getInitialTab());
  }, [activeSubTab]);

  // Fetch all News & Announcements data
  const fetchData = useCallback(() => {
    setLoading(true);
    fetch('/api/news_manager.php')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && resData.data) {
          const d = resData.data;
          if (d.header) setHeader(d.header);
          if (d.bell_signals) setBellSignals(d.bell_signals);
          if (Array.isArray(d.news_articles)) setNewsArticles(d.news_articles);
          if (Array.isArray(d.newsletters)) setNewsletters(d.newsletters);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching news data:', err);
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
    fetch('/api/news_manager.php', {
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
    fetch('/api/news_manager.php', {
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

  // File / Image Upload Handler
  const handleFileUpload = async (e, category, onComplete) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    setUploading(true);
    try {
      const res = await fetch('/api/upload.php', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.status === 'success' && data.file_path) {
        triggerToast('File uploaded successfully!');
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
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-bold text-slate-600">Loading Announcements & News Management...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans pb-16">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-400 mb-2">
            <Newspaper className="w-4 h-4" />
            <span>Campus Life / Announcements & News Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-poppins text-white tracking-tight">
            Announcements & News Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl font-normal">
            Manage all 3 public sections: Public Announcement & Bell Signals system, category-wise News Articles, and Vigil Pharm Newsletters repository.
          </p>
        </div>

        <a
          href="/news"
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
          onClick={() => setCurrentTab('bell-signals')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'bell-signals'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>1. Public Announcement – Bell Signals</span>
        </button>

        <button
          onClick={() => setCurrentTab('articles')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'articles'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Newspaper className="w-3.5 h-3.5" />
          <span>2. News Articles & Updates</span>
        </button>

        <button
          onClick={() => setCurrentTab('newsletters')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            currentTab === 'newsletters'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>3. Vigil Pharm Newsletters</span>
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
      {/* 1. PUBLIC ANNOUNCEMENT – BELL SIGNALS */}
      {/* ============================================================ */}
      {currentTab === 'bell-signals' && (
        <div className="space-y-8">
          {/* Main Notice Box Editor */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Centralized Bell Signals & Public Address Notice
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure the amber announcement highlight card and introduction statement.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveText('save_bell_signals_intro', bellSignals, 'Bell signals notice saved!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Section Card Title
                </label>
                <FloatingRichText
                  value={bellSignals.heading || ''}
                  onChange={(e) => setBellSignals({ ...bellSignals, heading: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Notice Subheading
                </label>
                <FloatingRichText
                  value={bellSignals.intro_title || ''}
                  onChange={(e) => setBellSignals({ ...bellSignals, intro_title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-amber-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Notice Body / Policy Text
                </label>
                <FloatingRichText isTextarea={true}
                  rows={4}
                  value={bellSignals.intro_description || ''}
                  onChange={(e) => setBellSignals({ ...bellSignals, intro_description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save Notice Header
                </button>
              </div>
            </form>
          </div>

          {/* Bell Signal Guidelines Manager */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins">
                  Bell Signal Guidelines ({bellSignals.guidelines.length} Items)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage individual bell signal instructions (End of Hour, Emergency Bell, PA System, General Announcements).
                </p>
              </div>
              <button
                onClick={() =>
                  setActiveModal({
                    sectionKey: 'bell-signals-guidelines',
                    mode: 'add',
                    label: 'Bell Signal Guideline',
                    item: { title: '• New Bell Signal', color: 'text-amber-600', content: '' }
                  })
                }
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Guideline
              </button>
            </div>

            <div className="space-y-4">
              {bellSignals.guidelines.map((item, idx) => (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                    item.is_active
                      ? 'bg-slate-50/70 border-slate-200/70 hover:bg-white hover:shadow-md'
                      : 'bg-slate-100/50 border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          Guideline #{idx + 1}
                        </span>
                        <span className={`text-xs font-bold font-poppins ${item.color || 'text-slate-900'}`}>
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{item.content}</p>
                    </div>

                    <button
                      onClick={() => handleItemAction('bell-signals-guidelines', 'toggle', { id: item.id })}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        item.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {item.is_active ? 'Active' : 'Hidden'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleReorder('bell-signals-guidelines', bellSignals.guidelines, idx, -1)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleReorder('bell-signals-guidelines', bellSignals.guidelines, idx, 1)}
                        disabled={idx === bellSignals.guidelines.length - 1}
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
                            sectionKey: 'bell-signals-guidelines',
                            mode: 'edit',
                            label: 'Bell Signal Guideline',
                            item: { ...item }
                          })
                        }
                        className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete ${item.title}?`)) {
                            handleItemAction('bell-signals-guidelines', 'delete', { id: item.id });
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

          {/* Announcement Equipment Photos Manager */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins">
                  Announcement Equipment Photos ({bellSignals.photos.length} Photos)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage microphone, speaker, and PA system photos displayed under the bell signals card.
                </p>
              </div>
              <button
                onClick={() =>
                  setActiveModal({
                    sectionKey: 'announcement-photos',
                    mode: 'add',
                    label: 'Announcement Photo',
                    item: { title: 'Announcement Photo', image_url: '' }
                  })
                }
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Photo
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {bellSignals.photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col justify-between"
                >
                  <div className="h-44 w-full bg-slate-200 relative overflow-hidden">
                    <img
                      src={photo.image_url}
                      alt={photo.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = '/assets/images/mic.jpeg';
                      }}
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <span className="text-xs font-bold text-slate-800 block truncate">{photo.title}</span>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleReorder('announcement-photos', bellSignals.photos, idx, -1)}
                          disabled={idx === 0}
                          title="Move Left"
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleReorder('announcement-photos', bellSignals.photos, idx, 1)}
                          disabled={idx === bellSignals.photos.length - 1}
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
                              sectionKey: 'announcement-photos',
                              mode: 'edit',
                              label: 'Announcement Photo',
                              item: { ...photo }
                            })
                          }
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete ${photo.title}?`)) {
                              handleItemAction('announcement-photos', 'delete', { id: photo.id });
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
      {/* 2. NEWS ARTICLES & UPDATES */}
      {/* ============================================================ */}
      {currentTab === 'articles' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                News Articles & Updates ({newsArticles.length} Articles)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Publish, edit, and organize campus events, seminar highlights, campaigns, and official circulars.
              </p>
            </div>
            <button
              onClick={() =>
                setActiveModal({
                  sectionKey: 'news-articles',
                  mode: 'add',
                  label: 'News Article',
                  item: {
                    title: '',
                    category: 'Campus',
                    date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
                    description: '',
                    image_url: ''
                  }
                })
              }
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Publish New Article
            </button>
          </div>

          <div className="space-y-4">
            {newsArticles.map((art) => (
              <div
                key={art.id}
                className="p-5 rounded-2xl border border-slate-200/70 bg-slate-50/70 hover:bg-white hover:shadow-md transition-all flex flex-col sm:flex-row gap-5 items-start justify-between"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
                      {art.category}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {art.date}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold font-poppins text-slate-900">{art.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{art.description}</p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() =>
                      setActiveModal({
                        sectionKey: 'news-articles',
                        mode: 'edit',
                        label: 'News Article',
                        item: { ...art }
                      })
                    }
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete article "${art.title}"?`)) {
                        handleItemAction('news-articles', 'delete', { id: art.id });
                      }
                    }}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. VIGIL PHARM NEWSLETTERS */}
      {/* ============================================================ */}
      {currentTab === 'newsletters' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 font-poppins">
                Vigil Pharm Newsletters ({newsletters.length} Issues)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Upload and manage institutional newsletters and downloadable PDF periodicals.
              </p>
            </div>
            <button
              onClick={() =>
                setActiveModal({
                  sectionKey: 'newsletters',
                  mode: 'add',
                  label: 'Vigil Pharm Newsletter',
                  item: {
                    title: 'Vigil Pharm Newsletter - New Issue',
                    issue_volume: 'Volume 1, Issue 3',
                    file_path: ''
                  }
                })
              }
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Newsletter PDF
            </button>
          </div>

          <div className="space-y-4">
            {newsletters.map((nl, idx) => (
              <div
                key={nl.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  nl.is_active
                    ? 'bg-slate-50/70 border-slate-200/70 hover:bg-white hover:shadow-md'
                    : 'bg-slate-100/50 border-slate-200 opacity-60'
                }`}
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                      Issue #{idx + 1}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{nl.issue_volume || nl.description}</span>
                  </div>
                  <h3 className="text-sm font-bold font-poppins text-slate-900">{nl.title}</h3>
                  <span className="text-[11px] text-slate-500 font-mono block truncate">{nl.file_path}</span>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleReorder('newsletters', newsletters, idx, -1)}
                    disabled={idx === 0}
                    title="Move Up"
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleReorder('newsletters', newsletters, idx, 1)}
                    disabled={idx === newsletters.length - 1}
                    title="Move Down"
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleItemAction('newsletters', 'toggle', { id: nl.id })}
                    className={`p-1.5 rounded-lg ${
                      nl.is_active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {nl.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>

                  {nl.file_path && (
                    <a
                      href={nl.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> View PDF
                    </a>
                  )}

                  <button
                    onClick={() =>
                      setActiveModal({
                        sectionKey: 'newsletters',
                        mode: 'edit',
                        label: 'Vigil Pharm Newsletter',
                        item: { ...nl }
                      })
                    }
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm(`Delete newsletter "${nl.title}"?`)) {
                        handleItemAction('newsletters', 'delete', { id: nl.id });
                      }
                    }}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. PARENT HEADER SETTINGS */}
      {/* ============================================================ */}
      {currentTab === 'header' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-poppins">
              News & Updates Page-Level Header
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
              {/* Bell Signal Guideline Form */}
              {activeModal.sectionKey === 'bell-signals-guidelines' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Signal Title</label>
                    <FloatingRichText
                      value={activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder="e.g. • End of Hour Bell"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Highlight Color Class</label>
                    <select
                      value={activeModal.item.color || activeModal.item.subtitle || 'text-amber-600'}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, color: e.target.value, subtitle: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                    >
                      <option value="text-amber-600">Amber (Warning / Alert)</option>
                      <option value="text-red-500">Red (Emergency)</option>
                      <option value="text-blue-600">Blue (Public Address)</option>
                      <option value="text-emerald-600">Green (General Notice)</option>
                      <option value="text-purple-600">Purple</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Guideline Details</label>
                    <FloatingRichText isTextarea={true}
                      rows={4}
                      value={activeModal.item.content || activeModal.item.description || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, content: e.target.value, description: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs leading-relaxed"
                      placeholder="Enter guideline details..."
                      required
                    />
                  </div>
                </>
              )}

              {/* Announcement Photo Form */}
              {activeModal.sectionKey === 'announcement-photos' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Photo Title</label>
                    <FloatingRichText
                      value={activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder="e.g. Announcement Photo 1"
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
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono truncate"
                        placeholder="/assets/images/..."
                        required
                      />
                      <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer flex items-center gap-1 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 'announcements', (url) =>
                              setActiveModal({
                                ...activeModal,
                                item: { ...activeModal.item, image_url: url }
                              })
                            )
                          }
                          disabled={uploading}
                        />
                      </label>
                    </div>
                  </div>
                  {activeModal.item.image_url && (
                    <div className="h-32 rounded-xl overflow-hidden border border-slate-200">
                      <img
                        src={activeModal.item.image_url}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/assets/images/mic.jpeg';
                        }}
                      />
                    </div>
                  )}
                </>
              )}

              {/* News Article Form */}
              {activeModal.sectionKey === 'news-articles' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Article Title</label>
                    <FloatingRichText
                      value={activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder="e.g. Green Campus Initiatives - 150 Saplings Planted"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Category</label>
                      <select
                        value={activeModal.item.category || 'Campus'}
                        onChange={(e) =>
                          setActiveModal({
                            ...activeModal,
                            item: { ...activeModal.item, category: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Date</label>
                      <FloatingRichText
                        value={activeModal.item.date || ''}
                        onChange={(e) =>
                          setActiveModal({
                            ...activeModal,
                            item: { ...activeModal.item, date: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                        placeholder="DD-MM-YYYY"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Article Content / Description</label>
                    <FloatingRichText isTextarea={true}
                      rows={5}
                      value={activeModal.item.description || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, description: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs leading-relaxed"
                      placeholder="Enter full news description..."
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Featured Image URL (Optional)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={activeModal.item.image_url || activeModal.item.image || ''}
                        onChange={(e) =>
                          setActiveModal({
                            ...activeModal,
                            item: { ...activeModal.item, image_url: e.target.value, image: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono truncate"
                        placeholder="/assets/uploads/..."
                      />
                      <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer flex items-center gap-1 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 'news', (url) =>
                              setActiveModal({
                                ...activeModal,
                                item: { ...activeModal.item, image_url: url, image: url }
                              })
                            )
                          }
                          disabled={uploading}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">PDF / Link (Optional)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={activeModal.item.link_url || activeModal.item.link || ''}
                        onChange={(e) =>
                          setActiveModal({
                            ...activeModal,
                            item: { ...activeModal.item, link_url: e.target.value, link: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono truncate"
                        placeholder="Paste URL (e.g. https://google.com) or upload PDF..."
                      />
                      <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer flex items-center gap-1 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload PDF</span>
                        <input
                          type="file"
                          accept=".pdf"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 'news', (url) =>
                              setActiveModal({
                                ...activeModal,
                                item: { ...activeModal.item, link_url: url, link: url }
                              })
                            )
                          }
                          disabled={uploading}
                        />
                      </label>
                    </div>
                  </div>
                </>
              )}

              {/* Newsletter Form */}
              {activeModal.sectionKey === 'newsletters' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Newsletter Title</label>
                    <FloatingRichText
                      value={activeModal.item.title || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, title: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      placeholder="e.g. Vigil Pharm Newsletter - Volume 1, Issue 2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Issue / Volume Subtitle</label>
                    <FloatingRichText
                      value={activeModal.item.issue_volume || activeModal.item.description || ''}
                      onChange={(e) =>
                        setActiveModal({
                          ...activeModal,
                          item: { ...activeModal.item, issue_volume: e.target.value, description: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      placeholder="e.g. Volume 1, Issue 2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">PDF File Path / Upload</label>
                    <div className="flex gap-2">
                      <FloatingRichText
                        value={activeModal.item.file_path || activeModal.item.file || ''}
                        onChange={(e) =>
                          setActiveModal({
                            ...activeModal,
                            item: { ...activeModal.item, file_path: e.target.value, file: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono"
                        placeholder="/assets/..."
                        required
                      />
                      <label className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl cursor-pointer flex items-center gap-1 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload PDF</span>
                        <input
                          type="file"
                          accept=".pdf"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 'newsletters', (url) =>
                              setActiveModal({
                                ...activeModal,
                                item: { ...activeModal.item, file_path: url, file: url }
                              })
                            )
                          }
                          disabled={uploading}
                        />
                      </label>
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
                  disabled={uploading}
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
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
