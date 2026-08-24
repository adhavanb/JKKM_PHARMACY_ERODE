import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Plus, Trash2, GripVertical, ArrowUp, ArrowDown, Eye, EyeOff, Save, CheckCircle2, X, Image as ImageIcon } from 'lucide-react';
import FloatingRichText from './FloatingRichText';
import ImageCropUploader from './ImageCropUploader';
import EmojiPicker from 'emoji-picker-react';

async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', 'page_items');
  const res = await fetch('/api/upload.php', { method: 'POST', body: formData });
  const data = await res.json();
  if (data.status === 'success') return data.file_path;
  throw new Error(data.message || 'Upload failed');
}

export default function SectionItemsManager({ pageKey, sectionKey, onToast, fields = ['title', 'description', 'image_url'] }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null); // 'new' for adding, ID for editing
  const [formData, setFormData] = useState({});
  const [uploading, setUploading] = useState(false);
  const [showCropper, setShowCropper] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const fetchItems = useCallback(() => {
    setLoading(true);
    fetch(`/api/page_items.php?page_key=${pageKey}&section_key=${sectionKey}`)
      .then(r => r.json())
      .then(d => { if (d.status === 'success') setItems(d.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [pageKey, sectionKey]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const normalizedFields = fields.map(f => typeof f === 'string' ? { key: f, label: f.replace('_', ' ').toUpperCase() } : f);
  const hasField = (key) => normalizedFields.some(f => f.key === key);
  const getLabel = (key) => normalizedFields.find(f => f.key === key)?.label || key.toUpperCase();

  const handleEdit = (item) => {
    setFormData(item || { page_key: pageKey, section_key: sectionKey });
    setEditingId(item ? item.id : 'new');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/page_items.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: editingId === 'new' ? 'add' : 'edit', ...formData })
      });
      const d = await res.json();
      if (d.status === 'success') {
        onToast(`Item ${editingId === 'new' ? 'added' : 'updated'}!`, 'success');
        setEditingId(null);
        fetchItems();
      } else {
        onToast(d.message, 'error');
      }
    } catch {
      onToast('Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await fetch('/api/page_items.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id })
      });
      fetchItems();
      onToast('Item deleted successfully', 'success');
    } catch (err) {
      console.error(err);
      onToast('Failed to delete item', 'error');
    }
  };

  const handleToggle = async (id) => {
    await fetch('/api/page_items.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id })
    });
    fetchItems();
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
    onToast('Order updated', 'success');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setFormData(prev => ({ ...prev, image_url: url }));
    } catch {
      onToast('Upload failed', 'error');
    }
    setUploading(false);
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setFormData(prev => ({ ...prev, link_url: url }));
    } catch {
      onToast('Upload failed', 'error');
    }
    setUploading(false);
  };

  if (editingId) {
    return (
      <form onSubmit={handleSave} className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h4 className="font-bold text-sm text-slate-800">{editingId === 'new' ? 'Add New Item' : 'Edit Item'}</h4>
          <button type="button" onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>
        
        {hasField('image_url') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">{getLabel('image_url')}</label>
            <div className="flex gap-4 items-center">
              {formData.image_url && <img src={formData.image_url} alt="preview" className="w-24 h-24 object-cover rounded-xl border border-slate-200" />}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setShowCropper(true)}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-indigo-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {formData.image_url ? 'Change Image' : 'Upload Image'}
                </button>
                {formData.image_url && <button type="button" onClick={() => setFormData(p => ({...p, image_url: ''}))} className="text-xs text-rose-500 font-bold">Remove</button>}
              </div>
            </div>
          </div>
        )}
        {showCropper && (
          <ImageCropUploader
            currentImage={formData.image_url}
            onUploadComplete={(url) => { setFormData(p => ({ ...p, image_url: url })); setShowCropper(false); }}
            onClose={() => setShowCropper(false)}
          />
        )}

        {hasField('pdf') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">{getLabel('pdf')}</label>
            <div className="flex flex-col gap-3">
              <FloatingRichText 
                placeholder="Paste URL (e.g. https://google.com) or upload a file below"
                value={formData.link_url || ''} 
                onChange={e => setFormData(p => ({...p, link_url: e.target.value}))} 
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" 
              />
              <div className="flex gap-4 items-center">
                <label className="inline-flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-indigo-700 w-fit">
                  {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  {uploading ? 'Uploading...' : 'Upload File (PDF)'}
                  <input type="file" accept=".pdf,image/*" className="hidden" onChange={handlePdfUpload} disabled={uploading} />
                </label>
                {formData.link_url && (formData.link_url.startsWith('/uploads') || formData.link_url.startsWith('data:')) && (
                  <a href={formData.link_url} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 font-bold hover:underline">
                    View Uploaded File
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {hasField('title') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{getLabel('title')}</label>
            <input type="text" value={formData.title || ''} onChange={e => setFormData(p => ({...p, title: e.target.value}))} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="Enter title..." />
          </div>
        )}
        
        {hasField('subtitle') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{getLabel('subtitle')}</label>
            <div className="flex gap-2 relative">
              <input 
                type="text" 
                value={formData.subtitle || ''} 
                onChange={e => setFormData(p => ({...p, subtitle: e.target.value}))} 
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500" 
                placeholder="Enter subtitle (or select an emoji)..." 
              />
              <button
                type="button"
                onClick={() => setShowEmojiPicker(p => !p)}
                className="px-3 bg-slate-150 hover:bg-slate-200 border border-slate-250 rounded-lg text-lg flex items-center justify-center transition-colors"
                title="Select Emoji"
              >
                😊
              </button>

              {showEmojiPicker && (
                <div className="absolute right-0 bottom-full mb-2 z-[99999] shadow-2xl">
                  <div className="fixed inset-0" onClick={() => setShowEmojiPicker(false)}></div>
                  <div className="relative">
                    <EmojiPicker 
                      onEmojiClick={(emojiData) => {
                        setFormData(p => ({ ...p, subtitle: emojiData.emoji }));
                        setShowEmojiPicker(false);
                      }} 
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        
        {hasField('description') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{getLabel('description')}</label>
            <FloatingRichText isTextarea={true} rows={4} value={formData.description || ''} onChange={e => setFormData(p => ({...p, description: e.target.value}))} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"></FloatingRichText>
          </div>
        )}

        {hasField('button_text') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{getLabel('button_text')}</label>
            <input type="text" value={formData.button_text || ''} onChange={e => setFormData(p => ({...p, button_text: e.target.value}))} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="Enter button text..." />
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700">Cancel</button>
          <button type="submit" className="flex items-center gap-2 px-5 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700">
            <Save className="w-4 h-4" /> Save Item
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Items ({items.filter(s => s.is_active).length} active)
        </p>
        <button type="button" onClick={() => handleEdit(null)} className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md">
          <Plus className="w-3.5 h-3.5" /> Add Item
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-slate-400 text-xs">Loading items...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
          <ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-semibold">No items added yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={item.id} className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${item.is_active ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
              <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
              
              {hasField('image_url') && (
                <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-100 shrink-0 bg-slate-100 flex items-center justify-center">
                  {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-4 h-4 text-slate-300" />}
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-700 truncate">{item.title || `Item ${idx + 1}`}</p>
                {item.subtitle && <p className="text-[10px] text-slate-400 truncate">{item.subtitle}</p>}
                {!item.is_active && <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider">Hidden</span>}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => handleMove(idx, -1)} disabled={idx === 0} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 disabled:opacity-30 transition-colors"><ArrowUp className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleMove(idx, 1)} disabled={idx === items.length - 1} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 disabled:opacity-30 transition-colors"><ArrowDown className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleToggle(item.id)} className={`p-1.5 rounded-lg transition-colors ${item.is_active ? 'hover:bg-amber-50 text-amber-500' : 'hover:bg-emerald-50 text-emerald-500'}`}>
                  {item.is_active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button onClick={() => handleEdit(item)} className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-400 transition-colors"><CheckCircle2 className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
