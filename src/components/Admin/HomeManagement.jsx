import React, { useState, useEffect, useCallback } from 'react';
import {
  Save, CheckCircle2, X, RefreshCw, Trash2, Plus, Image as ImageIcon, Edit,
  GripVertical, Eye, EyeOff, ChevronDown, ChevronUp, ArrowUp, ArrowDown,
  Star, Layers, BarChart2, Info, BookOpen, Calendar, Newspaper, Home
} from 'lucide-react';
import SectionItemsManager from './SectionItemsManager';
import FloatingRichText from './FloatingRichText';
import ImageCropUploader from './ImageCropUploader';

// ─── Helper: Upload image ────────────────────────────────────────────────────
async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', 'page_image');
  const res = await fetch('/api/upload.php', { method: 'POST', body: formData });
  const data = await res.json();
  if (data.status === 'success') return data.file_path;
  throw new Error(data.message || 'Upload failed');
}

// ─── Toast Notification ──────────────────────────────────────────────────────
function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed top-6 right-6 z-[999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold animate-in slide-in-from-right border ${
      type === 'success' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-rose-600 text-white border-rose-500'
    }`}>
      {type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <X className="w-5 h-5" />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X className="w-4 h-4" /></button>
    </div>
  );
}

// ─── Section Accordion Wrapper ────────────────────────────────────────────────
function SectionCard({ icon: Icon, title, subtitle, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-left">
            <p className="font-extrabold text-sm text-slate-900">{title}</p>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">{subtitle}</p>
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>
      {open && <div className="px-6 pb-6 border-t border-slate-100">{children}</div>}
    </div>
  );
}

// ─── Save Button ─────────────────────────────────────────────────────
function SaveBtn({ loading, label = 'Save Changes' }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-600/30 hover:opacity-95 transition-all flex items-center gap-2 disabled:opacity-60"
    >
      {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
      {label}
    </button>
  );
}

// ─── Image Upload Field ─────────────────────────────────────────────────────
function ImageUploadField({ label, value, onChange, previewHeight = 'h-36' }) {
  const [showCropper, setShowCropper] = useState(false);

  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">{label}</label>}
      <div className="flex gap-3 items-start">
        {/* Preview */}
        <div className={`w-32 ${previewHeight} rounded-xl overflow-hidden border-2 border-slate-200 bg-slate-50 shrink-0 flex items-center justify-center`}>
          {value
            ? <img src={value} alt="preview" className="w-full h-full object-cover" onError={e => e.target.src = ''} />
            : <ImageIcon className="w-7 h-7 text-slate-300" />
          }
        </div>
        <div className="flex-1 space-y-2">
          <button
            type="button"
            onClick={() => setShowCropper(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl cursor-pointer transition-all bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            {value ? 'Change Image' : 'Upload Image'}
          </button>
          {value && (
            <button type="button" onClick={() => onChange('')} className="flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-700 font-semibold">
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
          <FloatingRichText
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder="or paste image URL..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <p className="text-[10px] text-slate-400">Supported: JPG, PNG, WEBP — Auto-converts to WebP • Crop supported</p>
        </div>
      </div>
      {showCropper && (
        <ImageCropUploader
          currentImage={value}
          onUploadComplete={(url) => { onChange(url); setShowCropper(false); }}
          onClose={() => setShowCropper(false)}
        />
      )}
    </div>
  );
}

// ─── Field Components ────────────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">{label}</label>
      {children}
    </div>
  );
}
const inputCls = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all";
const textareaCls = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all font-mono";

// ─── Hint Box ────────────────────────────────────────────────────────────────
function Hint({ children }) {
  return (
    <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. HERO SLIDESHOW MANAGER
// ═══════════════════════════════════════════════════════════════════════════════
function HeroSlideshowManager({ activeTab, onToast }) {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [heroContent, setHeroContent] = useState({ title: '', subtitle: '', button_text: '', button_link: '', image_url: '', mobile_media_url: '', media_type: 'image' });
  const [saving, setSaving] = useState(false);
  const [mediaUploading, setMediaUploading] = useState(false);

  const fetchSlides = useCallback(() => {
    setLoading(true);
    fetch('/api/hero_slides.php')
      .then(r => r.json())
      .then(d => { if (d.status === 'success') setSlides(d.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => { fetchSlides(); }, [fetchSlides]);

  useEffect(() => {
    if (!loading && slides.length > 0 && activeTab && activeTab.startsWith('home-slider-')) {
      const slideIndex = parseInt(activeTab.replace('home-slider-', '')) - 1;
      const targetSlide = slides[slideIndex];
      if (targetSlide) {
        setEditItem(targetSlide);
        setHeroContent({
          title: targetSlide.title || '',
          subtitle: targetSlide.subtitle || '',
          button_text: targetSlide.button_text || '',
          button_link: targetSlide.button_link || '',
          image_url: targetSlide.image_url || '',
          mobile_media_url: targetSlide.mobile_media_url || '',
          media_type: targetSlide.media_type || 'image'
        });
        setShowModal(true);
      }
    } else if (activeTab === 'home' || activeTab === 'home-slider') {
      setShowModal(false);
    }
  }, [activeTab, loading, slides.length]);

  const handleAddSlide = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      const res = await fetch('/api/hero_slides.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', image_url: url, sort_order: slides.length })
      });
      const d = await res.json();
      if (d.status === 'success') { fetchSlides(); onToast('Slide added!', 'success'); }
      else onToast(d.message, 'error');
    } catch { onToast('Upload failed', 'error'); }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this slide?')) return;
    await fetch(`/api/hero_slides.php?id=${id}&action=delete`, { method: 'POST' });
    fetchSlides();
    onToast('Slide removed', 'success');
  };

  const handleMove = async (idx, dir) => {
    const newSlides = [...slides];
    const target = idx + dir;
    if (target < 0 || target >= newSlides.length) return;
    [newSlides[idx], newSlides[target]] = [newSlides[target], newSlides[idx]];
    setSlides(newSlides);
    await fetch('/api/hero_slides.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reorder', order: newSlides.map(s => s.id) })
    });
    onToast('Order updated', 'success');
  };

  const handleToggle = async (id) => {
    await fetch('/api/hero_slides.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id })
    });
    fetchSlides();
  };

  const handleOpenSlide = (slide = null) => {
    if (slide) {
      setEditItem(slide);
      setHeroContent({
        title: slide.title || '',
        subtitle: slide.subtitle || '',
        button_text: slide.button_text || '',
        button_link: slide.button_link || '',
        image_url: slide.image_url || '',
        mobile_media_url: slide.mobile_media_url || '',
        media_type: slide.media_type || 'image'
      });
    } else {
      setEditItem(null);
      setHeroContent({ title: '', subtitle: '', button_text: '', button_link: '', image_url: '', mobile_media_url: '', media_type: 'image' });
    }
    setShowModal(true);
  };

  const handleSaveSlide = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        action: editItem ? 'edit' : 'add',
        ...heroContent,
        sort_order: editItem ? editItem.sort_order : slides.length
      };
      if (editItem) payload.id = editItem.id;

      const res = await fetch('/api/hero_slides.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await res.json();
      if (d.status === 'success') {
        fetchSlides();
        setShowModal(false);
        onToast(`Slide ${editItem ? 'updated' : 'added'}!`, 'success');
      } else {
        onToast(d.message, 'error');
      }
    } catch {
      onToast('Save failed', 'error');
    }
    setSaving(false);
  };

  return (
    <div className="pt-5 space-y-6">

      {/* Slideshow Image Manager */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Slideshow Images ({slides.filter(s => s.is_active).length} active)
          </p>
            <button
              onClick={() => handleOpenSlide()}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Slide
            </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400 text-xs">Loading slides…</div>
        ) : slides.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
            <ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-semibold">No slides added yet</p>
            <p className="text-xs mt-1">Upload images to add them to the hero slideshow</p>
          </div>
        ) : (
          <div className="space-y-2">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${slide.is_active ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-100 opacity-60'}`}
              >
                {/* Drag handle indicator */}
                <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />

                {/* Thumbnail */}
                <div className="w-20 h-14 rounded-xl overflow-hidden border border-slate-100 shrink-0 bg-slate-800 flex items-center justify-center relative">
                  {slide.media_type === 'video' ? (
                    <>
                      <video src={slide.image_url} className="w-full h-full object-cover opacity-60" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center">
                          <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-white border-b-[4px] border-b-transparent ml-0.5"></div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <img src={slide.image_url} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" onError={e => e.target.src = ''} />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-700 truncate">
                    {slide.title || `Slide ${idx + 1}`}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">{slide.subtitle}</p>
                  {!slide.is_active && <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider">Hidden</span>}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => handleMove(idx, -1)} disabled={idx === 0} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 disabled:opacity-30 transition-colors" title="Move up">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleMove(idx, 1)} disabled={idx === slides.length - 1} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 disabled:opacity-30 transition-colors" title="Move down">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleToggle(slide.id)} className={`p-1.5 rounded-lg transition-colors ${slide.is_active ? 'hover:bg-amber-50 text-amber-500' : 'hover:bg-emerald-50 text-emerald-500'}`} title={slide.is_active ? 'Hide slide' : 'Show slide'}>
                    {slide.is_active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => handleDelete(slide.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-400 transition-colors" title="Delete">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleOpenSlide(slide)} className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-500 transition-colors" title="Edit Slide">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <Hint>
          <strong>Tips:</strong> Use arrows to reorder slides. Click the eye icon to hide/show without deleting.
          Active slides will auto-rotate every 5 seconds on the home page.
        </Hint>
      </div>

      {/* Modal for Slide Edit/Add */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar" data-lenis-prevent="true">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{editItem ? 'Edit Slide' : 'Add Slide'}</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSaveSlide} className="space-y-4">
              <Field label="Media Type">
                <select className={inputCls} value={heroContent.media_type} onChange={e => setHeroContent(p => ({ ...p, media_type: e.target.value }))}>
                  <option value="image">Image Slider</option>
                  <option value="video">Video Slider</option>
                </select>
              </Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label={`PC / Landscape Media (${heroContent.media_type})`}>
                  {heroContent.media_type === 'image' ? (
                    <ImageUploadField value={heroContent.image_url} onChange={url => setHeroContent(p => ({ ...p, image_url: url }))} previewHeight="h-24" />
                  ) : (
                    <div className="space-y-2">
                       {heroContent.image_url && <video src={heroContent.image_url} className="w-full h-24 object-cover rounded-xl" autoPlay muted loop />}
                       <input type="file" accept="video/mp4,video/webm" onChange={async e => {
                         const file = e.target.files[0]; if (!file) return;
                         setMediaUploading(true);
                         try { const url = await uploadImage(file); setHeroContent(p => ({ ...p, image_url: url })); }
                         catch { onToast('Video upload failed', 'error'); }
                         finally { setMediaUploading(false); }
                       }} className="text-xs" />
                       <FloatingRichText value={heroContent.image_url} onChange={e => setHeroContent(p => ({...p, image_url: e.target.value}))} placeholder="or paste video URL" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px]" />
                    </div>
                  )}
                </Field>
                <Field label={`Mobile Portrait Media (Optional)`}>
                  {heroContent.media_type === 'image' ? (
                    <ImageUploadField value={heroContent.mobile_media_url} onChange={url => setHeroContent(p => ({ ...p, mobile_media_url: url }))} previewHeight="h-24" />
                  ) : (
                    <div className="space-y-2">
                       {heroContent.mobile_media_url && <video src={heroContent.mobile_media_url} className="w-full h-24 object-cover rounded-xl" autoPlay muted loop />}
                       <input type="file" accept="video/mp4,video/webm" onChange={async e => {
                         const file = e.target.files[0]; if (!file) return;
                         setMediaUploading(true);
                         try { const url = await uploadImage(file); setHeroContent(p => ({ ...p, mobile_media_url: url })); }
                         catch { onToast('Video upload failed', 'error'); }
                         finally { setMediaUploading(false); }
                       }} className="text-xs" />
                       <FloatingRichText value={heroContent.mobile_media_url} onChange={e => setHeroContent(p => ({...p, mobile_media_url: e.target.value}))} placeholder="or paste video URL" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px]" />
                    </div>
                  )}
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Main Title">
                  <input className={inputCls} value={heroContent.title} onChange={e => setHeroContent(p => ({ ...p, title: e.target.value }))} placeholder="Empowering Healthcare Pioneers in Pharmacy" />
                </Field>
                <Field label="Subtitle / Tagline">
                  <input className={inputCls} value={heroContent.subtitle} onChange={e => setHeroContent(p => ({ ...p, subtitle: e.target.value }))} placeholder="Welcome to JKKM Pharmacy" />
                </Field>
                <Field label="Button Text">
                  <input className={inputCls} value={heroContent.button_text} onChange={e => setHeroContent(p => ({ ...p, button_text: e.target.value }))} placeholder="Explore Programs" />
                </Field>
                <Field label="Button Link">
                  <input className={inputCls} value={heroContent.button_link} onChange={e => setHeroContent(p => ({ ...p, button_link: e.target.value }))} placeholder="/academics" />
                </Field>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
                  Cancel
                </button>
                <SaveBtn loading={saving || mediaUploading} label={editItem ? 'Update Slide' : 'Save Slide'} />
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1.5 PROGRAMS MANAGER (Uses page_items)
// ═══════════════════════════════════════════════════════════════════════════════
function ProgramsManager({ onToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ title: '', subtitle: '', description: '', image_url: '' });
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(() => {
    setLoading(true);
    fetch('/api/page_items.php?page_key=home&section_key=home-programs')
      .then(r => r.json())
      .then(d => { if (d.status === 'success') setItems(d.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleOpen = (item = null) => {
    if (item) {
      setEditItem(item);
      setForm({
        title: item.title || '',
        subtitle: item.subtitle || '',
        description: item.description || '',
        image_url: item.image_url || ''
      });
    } else {
      setEditItem(null);
      setForm({ title: '', subtitle: '', description: '', image_url: '' });
    }
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        action: editItem ? 'edit' : 'add',
        page_key: 'home',
        section_key: 'home-programs',
        ...form,
        is_active: 1
      };
      if (editItem) payload.id = editItem.id;

      const res = await fetch('/api/page_items.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await res.json();
      if (d.status === 'success') {
        fetchItems();
        setShowModal(false);
        onToast(`Program ${editItem ? 'updated' : 'added'}!`, 'success');
      } else {
        onToast(d.message, 'error');
      }
    } catch {
      onToast('Save failed', 'error');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this program?')) return;
    await fetch(`/api/page_items.php?id=${id}&action=delete`, { method: 'POST' });
    fetchItems();
    onToast('Program deleted', 'success');
  };

  const handleMove = async (idx, dir) => {
    const newItems = [...items];
    const target = idx + dir;
    if (target < 0 || target >= newItems.length) return;
    [newItems[idx], newItems[target]] = [newItems[target], newItems[idx]];
    setItems(newItems);
    await fetch('/api/page_items.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reorder', order: newItems.map(s => s.id) })
    });
  };

  const handleToggle = async (id) => {
    await fetch('/api/page_items.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id })
    });
    fetchItems();
  };

  return (
    <div className="pt-5 space-y-4 border-t border-slate-100 mt-6">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Program Cards</p>
        <button
          onClick={() => handleOpen()}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Add Program
        </button>
      </div>

      {loading ? (
        <div className="text-center py-6 text-slate-400 text-xs">Loading programs...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-semibold">
          No programs added yet.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={item.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${item.is_active ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
              <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
              
              <div className="w-16 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                {item.image_url ? (
                  <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{item.title}</p>
                <p className="text-[10px] text-slate-500 truncate">{item.subtitle} • {item.description}</p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => handleMove(idx, -1)} disabled={idx === 0} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 disabled:opacity-30 transition-colors">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleMove(idx, 1)} disabled={idx === items.length - 1} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 disabled:opacity-30 transition-colors">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleToggle(item.id)} className={`p-1.5 rounded-lg transition-colors ${item.is_active ? 'hover:bg-amber-50 text-amber-500' : 'hover:bg-emerald-50 text-emerald-500'}`}>
                  {item.is_active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button onClick={() => handleOpen(item)} className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-500 transition-colors">
                  <Info className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-400 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar" data-lenis-prevent="true">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{editItem ? 'Edit Program' : 'Add Program'}</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="space-y-4">
              <Field label="Program Name">
                <input className={inputCls} required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Pharm.D" />
              </Field>
              <Field label="Duration">
                <input className={inputCls} required value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))} placeholder="e.g. 6 Years" />
              </Field>
              <Field label="Description">
                <FloatingRichText isTextarea={true} rows={3} className={textareaCls} required value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Short description..." />
              </Field>
              <Field label="Background Image">
                <ImageUploadField value={form.image_url} onChange={url => setForm(p => ({ ...p, image_url: url }))} previewHeight="h-24" />
              </Field>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
                  Cancel
                </button>
                <SaveBtn loading={saving} label={editItem ? 'Update Program' : 'Save Program'} />
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// POPUP MANAGER - Toggle + Slides
// ═══════════════════════════════════════════════════════════════════════════════
function PopupToggleManager({ onToast }) {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/content.php?page_key=home&section_key=home-popup')
      .then(r => r.json())
      .then(d => {
        if (d.status === 'success' && d.data) {
          setEnabled(d.data.subtitle === 'true');
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleToggle = async (val) => {
    setEnabled(val);
    setSaving(true);
    try {
      const res = await fetch('/api/content.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page_key: 'home', section_key: 'home-popup', subtitle: val ? 'true' : 'false', image_url: '' })
      });
      const d = await res.json();
      if (d.status === 'success') onToast(val ? 'Popup enabled!' : 'Popup disabled!', 'success');
      else onToast(d.message || 'Save failed', 'error');
    } catch { onToast('Save failed', 'error'); }
    setSaving(false);
  };

  if (loading) return null;

  return (
    <div className={`flex items-center justify-between p-4 mb-4 rounded-2xl border-2 transition-colors ${
      enabled ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50'
    }`}>
      <div>
        <p className="text-sm font-extrabold text-slate-800">Popup Enabled</p>
        <p className="text-xs text-slate-400 mt-0.5">{enabled ? 'Popup will show on homepage when slides are uploaded.' : 'Popup is hidden from homepage.'}</p>
      </div>
      <button
        onClick={() => handleToggle(!enabled)}
        disabled={saving}
        className={`relative w-14 h-7 rounded-full transition-colors focus:outline-none disabled:opacity-60 ${
          enabled ? 'bg-emerald-500' : 'bg-slate-300'
        }`}
      >
        <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
          enabled ? 'translate-x-7' : ''
        }`} />
        {saving && <RefreshCw className="absolute inset-0 m-auto w-3.5 h-3.5 text-white animate-spin" />}
      </button>
    </div>
  );
}
// ═══════════════════════════════════════════════════════════════════════════════
// Generic List Field Editor for Stats and Checkmarks
// ═══════════════════════════════════════════════════════════════════════════════
function ListFieldEditor({ value, onChange, itemFields, serialize, deserialize }) {
  const items = React.useMemo(() => deserialize(value), [value, deserialize]);

  const handleItemChange = (idx, fieldKey, val) => {
    const newItems = [...items];
    newItems[idx] = { ...newItems[idx], [fieldKey]: val };
    onChange(serialize(newItems));
  };

  const addItem = () => {
    const newItem = {};
    itemFields.forEach(f => { newItem[f.key] = ''; });
    const newItems = [...items, newItem];
    onChange(serialize(newItems));
  };

  const removeItem = (idx) => {
    const newItems = items.filter((_, i) => i !== idx);
    onChange(serialize(newItems));
  };

  const moveItem = (idx, dir) => {
    const newItems = [...items];
    const target = idx + dir;
    if (target < 0 || target >= newItems.length) return;
    [newItems[idx], newItems[target]] = [newItems[target], newItems[idx]];
    onChange(serialize(newItems));
  };

  return (
    <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
      {items.map((item, idx) => (
        <div key={idx} className="flex gap-3 items-center bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {itemFields.map(f => (
              <div key={f.key}>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{f.label}</label>
                <input
                  type="text"
                  value={item[f.key] || ''}
                  onChange={e => handleItemChange(idx, f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:border-primary outline-none"
                />
              </div>
            ))}
          </div>
          
          <div className="flex items-center gap-1 shrink-0 pt-4">
            <button
              type="button"
              onClick={() => moveItem(idx, -1)}
              disabled={idx === 0}
              className="p-1 hover:bg-slate-100 rounded text-slate-500 disabled:opacity-30"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => moveItem(idx, 1)}
              disabled={idx === items.length - 1}
              className="p-1 hover:bg-slate-100 rounded text-slate-500 disabled:opacity-30"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="p-1 hover:bg-rose-50 text-rose-500 rounded"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addItem}
        className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 border border-dashed border-indigo-200"
      >
        <Plus className="w-4 h-4" /> Add Item
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Generic Section Editor
// ═══════════════════════════════════════════════════════════════════════════════
function SimpleSectionEditor({ sectionKey, fields, hint, onToast }) {
  const [data, setData] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/content.php?page_key=home&section_key=${sectionKey}`)
      .then(r => r.json())
      .then(d => { if (d.status === 'success' && d.data) setData(d.data); })
      .catch(() => {});
  }, [sectionKey]);

  const set = (key, val) => setData(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/content.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page_key: 'home', section_key: sectionKey, ...data })
      });
      const d = await res.json();
      if (d.status === 'success') onToast('Saved successfully!', 'success');
      else onToast(d.message || 'Save failed', 'error');
    } catch { onToast('Save failed — check server connection', 'error'); }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="pt-5 space-y-4">
      {fields.map(f => (
        <Field key={f.key} label={f.label}>
          {f.type === 'list' ? (
            <ListFieldEditor
              value={data[f.key] || ''}
              onChange={v => set(f.key, v)}
              itemFields={f.itemFields}
              serialize={f.serialize}
              deserialize={f.deserialize}
            />
          ) : f.type === 'textarea' ? (
            <FloatingRichText isTextarea={true} rows={f.rows || 6} className={textareaCls} value={data[f.key] || ''} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder || ''} />
          ) : f.type === 'image' ? (
            <ImageUploadField value={data[f.key] || ''} onChange={v => set(f.key, v)} />
          ) : (
            <FloatingRichText className={inputCls} value={data[f.key] || ''} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder || ''} />
          )}
          {f.hint && <Hint>{f.hint}</Hint>}
        </Field>
      ))}
      {hint && <Hint>{hint}</Hint>}
      <div className="flex justify-end pt-2 border-t border-slate-100">
        <SaveBtn loading={saving} />
      </div>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN HomeManagement Component
// ═══════════════════════════════════════════════════════════════════════════════
export default function HomeManagement({ activeTab = 'home' }) {
  const [toast, setToast] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const onToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const handleSeedContent = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/home_seed.php');
      const d = await res.json();
      if (d.status === 'success') {
        onToast('✅ All home content seeded! Reload sections to see.', 'success');
      } else {
        onToast(d.message || 'Seeding failed', 'error');
      }
    } catch {
      onToast('Seeding failed — check server', 'error');
    }
    setSeeding(false);
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
            <span>HOME</span>
            <span>/</span>
            <span className="text-indigo-600">All Sections</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Home Page Management</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Edit every section of the public home page — Hero, Core Strengths, Stats, About, Vision, Programs, Events &amp; News.
          </p>
        </div>
        <button
          onClick={handleSeedContent}
          disabled={seeding}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all disabled:opacity-60 shrink-0"
        >
          {seeding ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Star className="w-4 h-4" />}
          {seeding ? 'Seeding…' : 'Auto-Fill Real Content'}
        </button>
      </div>

      {/* Preview Link */}
      <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center gap-3 text-xs">
        <Eye className="w-4 h-4 text-indigo-500 shrink-0" />
        <span className="text-indigo-700 font-semibold">
          Changes are live immediately. <a href="/" target="_blank" rel="noopener noreferrer" className="underline hover:text-indigo-900">Preview Home Page →</a>
        </span>
      </div>

      {/* ── 1. Hero Slideshow ────────────────────── */}
      {(activeTab === 'home' || activeTab.startsWith('home-slider')) && (
        <SectionCard icon={Home} title="Hero / Banner Slideshow" subtitle="Manage carousel images + hero overlay text" defaultOpen={true}>
          <HeroSlideshowManager activeTab={activeTab} onToast={onToast} />
        </SectionCard>
      )}

      {/* ── Popup Notification Slides ───────────────────── */}
      {(activeTab === 'home-management' || activeTab === 'home-popup') && (
        <SectionCard icon={Info} title="Popup Settings" subtitle="Enable/disable popup & manage slides" defaultOpen={true}>
          <PopupToggleManager onToast={onToast} />
          <SectionItemsManager
            pageKey="home"
            sectionKey="home-popup-slides"
            onToast={onToast}
            fields={['image_url']}
          />
        </SectionCard>
      )}

      {/* ── 2. Core Strengths ───────────────────── */}
      {(activeTab === 'home-management' || activeTab === 'home-core-strengths') && (
        <SectionCard icon={Star} title="Core Strengths Section" subtitle="4 feature cards displayed below the hero" defaultOpen={true}>
        <SimpleSectionEditor
          sectionKey="home-core-strengths"
          onToast={onToast}
          fields={[
            { key: 'subtitle', label: 'Section Label (above heading)', placeholder: 'Our Core Strengths' },
            { key: 'title', label: 'Section Heading', placeholder: 'Commitment to Excellence' }
          ]}
        />
        
        <SectionItemsManager
          pageKey="home"
          sectionKey="home-core-strengths"
          onToast={onToast}
          fields={[
            { key: 'subtitle', label: 'Emoji Icon', placeholder: '🏠' },
            { key: 'title', label: 'Card Title' },
            { key: 'description', label: 'Card Description', type: 'textarea', rows: 3 }
          ]}
        />
        </SectionCard>
      )}

      {/* ── 3. Stats Bar ─────────────────────────── */}
      {(activeTab === 'home-management' || activeTab === 'home-stats') && (
        <SectionCard icon={BarChart2} title="Stats & Highlights Bar" subtitle="4 numbers displayed in the white strip" defaultOpen={true}>
        <SimpleSectionEditor
          sectionKey="home-stats"
          onToast={onToast}
          fields={[
            {
              key: 'content_text',
              label: 'Stats Editor',
              type: 'list',
              itemFields: [
                { key: 'value', label: 'Value / Number (e.g. 2015, 250+)', placeholder: '2015' },
                { key: 'label', label: 'Description (e.g. Established Year)', placeholder: 'Established Year' }
              ],
              deserialize: (str) => {
                if (!str) return [];
                return str.split('\n').filter(l => l.trim()).map(line => {
                  const parts = line.split('|');
                  return { value: parts[0] || '', label: parts[1] || '' };
                });
              },
              serialize: (arr) => {
                return arr.map(item => `${item.value || ''}|${item.label || ''}`).join('\n');
              }
            }
          ]}
        />
        </SectionCard>
      )}

      {/* ── 4. About Us ──────────────────────────── */}
      {(activeTab === 'home-management' || activeTab === 'home-about') && (
        <SectionCard icon={Info} title="About Us Block" subtitle="Capsule images + right text block with checkmarks" defaultOpen={true}>
        <SimpleSectionEditor
          sectionKey="home-about"
          onToast={onToast}
          fields={[
            { key: 'subtitle', label: 'Section Label (above heading)', placeholder: 'About JKKMIHSCP' },
            { key: 'title', label: 'Section Heading', placeholder: 'Welcome to the Pioneer of Pharmaceutical Sciences' },
            { key: 'image_url', label: 'About Image 1', type: 'image' },
            { key: 'image_url_2', label: 'About Image 2', type: 'image' },
            {
              key: 'content_text', label: 'Body Paragraphs', type: 'textarea', rows: 6,
              placeholder: 'First paragraph...\n\nSecond paragraph...',
              hint: <span>Separate paragraphs with a <strong>blank line</strong>.</span>
            },
            {
              key: 'button_text',
              label: 'Checkmarks List',
              type: 'list',
              itemFields: [
                { key: 'text', label: 'Feature Description', placeholder: 'Qualified Research Faculty' }
              ],
              deserialize: (str) => {
                if (!str) return [];
                return str.split('|').filter(c => c.trim()).map(text => ({ text }));
              },
              serialize: (arr) => {
                return arr.map(item => item.text || '').filter(Boolean).join('|');
              }
            }
          ]}
        />
        </SectionCard>
      )}


      {/* ── 6. Programs ──────────────────────────── */}
      {(activeTab === 'home-management' || activeTab === 'home-programs') && (
        <SectionCard icon={BookOpen} title="Programs Offered Block" subtitle="Manage Section Info & Program Cards" defaultOpen={true}>
        <SimpleSectionEditor
          sectionKey="home-programs"
          onToast={onToast}
          fields={[
            { key: 'subtitle', label: 'Section Label', placeholder: 'Academic Excellence' },
            { key: 'title', label: 'Section Heading', placeholder: 'Programs Offered' },
            { key: 'content_text', label: 'Section Description', type: 'textarea', rows: 3, placeholder: 'We offer recognized professional pharmaceutical courses...' }
          ]}
        />
        <ProgramsManager onToast={onToast} />
        </SectionCard>
      )}

      {/* ── 7. Campus Events ─────────────────────── */}
      {(activeTab === 'home-management' || activeTab === 'home-events') && (
        <SectionCard icon={Calendar} title="Campus Events Block" subtitle="4 event cards on dark background" defaultOpen={true}>
        <SectionItemsManager
          pageKey="home"
          sectionKey="home-events"
          onToast={onToast}
          fields={[
            { key: 'title', label: 'Event Name', placeholder: 'Alumni Teaching Series' },
            { key: 'subtitle', label: 'Date', placeholder: 'Aug 01 2026' },
            { key: 'button_text', label: 'Details (Day|Time|Location)', placeholder: '01 Aug | 08:00 AM - 10:00 AM | JKKM Campus' },
            'image_url',
            { key: 'pdf', label: 'PDF / Link' }
          ]}
        />
        </SectionCard>
      )}

      {/* ── 8. News & Circulars ──────────────────── */}
      {(activeTab === 'home-news') && (
        <SectionCard icon={Newspaper} title="News & Circulars Block" subtitle="Scrolling circulars + newsletter links" defaultOpen={true}>
        <SectionItemsManager
          pageKey="home"
          sectionKey="home-news"
          onToast={onToast}
          fields={[
            { key: 'title', label: 'Notice Title', placeholder: 'Latest Circular' },
            { key: 'subtitle', label: 'Date', placeholder: 'July 28, 2026' },
            { key: 'description', label: 'Notice Description', placeholder: 'Short description...' },
            { key: 'button_text', label: 'Badge', placeholder: 'Type NEW to highlight' },
            { key: 'pdf', label: 'PDF / Link' }
          ]}
        />
        </SectionCard>
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
