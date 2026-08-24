import React, { useState, useEffect, useRef } from 'react';
import { Save, Loader2, Plus, Trash2, Check, Upload } from 'lucide-react';
import FloatingRichText from './FloatingRichText';

export default function StudyInIndiaManager({ onToast }) {
  const [data, setData] = useState({
    slides: [],
    whyIndia: [],
    programmes: [],
    higherStudy: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('slides');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    fetch('/api/study_in_india_settings.php')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && resData.data) {
          setData(resData.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSave = () => {
    setSaving(true);
    setSaveError('');
    setSaveSuccess(false);

    fetch('/api/study_in_india_settings.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success') {
          setSaveSuccess(true);
          if (onToast) onToast('Study in India data saved successfully!', 'success');
        } else {
          setSaveError(resData.message || 'Error saving data');
        }
        setSaving(false);
        setTimeout(() => setSaveSuccess(false), 3000);
      })
      .catch(err => {
        setSaveError('Failed to connect to the server');
        setSaving(false);
      });
  };

  const handleDataChange = (section, idx, field, value) => {
    const newData = { ...data };
    if (field === null) {
      newData[section][idx] = value;
    } else {
      newData[section][idx][field] = value;
    }
    setData(newData);
  };

  const [uploadingSlide, setUploadingSlide] = useState(null);

  const handleImageUpload = (idx, file) => {
    if (!file) return;
    setUploadingSlide(idx);
    
    const formData = new FormData();
    formData.append('file', file);
    
    fetch('/api/upload.php', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success') {
          handleDataChange('slides', idx, 'image', resData.file_path);
          if (onToast) onToast('Image uploaded successfully', 'success');
        } else {
          if (onToast) onToast(resData.message || 'Upload failed', 'error');
        }
        setUploadingSlide(null);
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Failed to connect to upload server', 'error');
        setUploadingSlide(null);
      });
  };

  const addArrayItem = (section, defaultItem) => {
    const newData = { ...data };
    newData[section] = [...(newData[section] || []), defaultItem];
    setData(newData);
  };

  const removeArrayItem = (section, idx) => {
    const newData = { ...data };
    newData[section].splice(idx, 1);
    setData(newData);
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500">Loading data...</div>;
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div>
          <h2 className="text-xl font-bold font-poppins text-dark">Study in India Manager</h2>
          <p className="text-xs text-slate-500 mt-1">Manage banner slides, programmes, and why study in india sections.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-primary/20 transition-all flex items-center gap-2 disabled:opacity-70"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {saveSuccess && (
        <div className="mx-6 mt-6 p-4 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center gap-3 border border-emerald-100">
          <Check className="w-4 h-4" />
          <span className="font-bold text-sm">Data saved and live on website!</span>
        </div>
      )}

      {saveError && (
        <div className="mx-6 mt-6 p-4 bg-rose-50 text-rose-700 rounded-2xl border border-rose-100 text-sm font-bold">
          {saveError}
        </div>
      )}

      <div className="p-6">
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'slides', label: 'Banner Slides' },
            { id: 'whyIndia', label: 'Why India?' },
            { id: 'programmes', label: 'Programmes' },
            { id: 'higherStudy', label: 'Higher Studies' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === t.id ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'slides' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Banner Slides</h3>
              <button onClick={() => addArrayItem('slides', { title: 'New Title', subtitle: 'New Subtitle', image: '' })} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Slide</button>
            </div>
            <div className="grid gap-4">
              {data.slides?.map((slide, idx) => (
                <div key={idx} className="flex gap-3 items-start border border-slate-200 p-4 rounded-2xl bg-slate-50">
                  <div className="flex-1 space-y-3">
                    <input type="text" value={slide.title} onChange={e => handleDataChange('slides', idx, 'title', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm font-bold bg-white" placeholder="Slide Title" />
                    <input type="text" value={slide.subtitle} onChange={e => handleDataChange('slides', idx, 'subtitle', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white" placeholder="Slide Subtitle" />
                    <div className="flex gap-2">
                      <input type="text" value={slide.image} onChange={e => handleDataChange('slides', idx, 'image', e.target.value)} className="flex-1 p-2 border border-slate-200 rounded-lg text-sm bg-white" placeholder="Image URL" />
                      <label className="cursor-pointer bg-primary/10 hover:bg-primary/20 text-primary p-2 rounded-lg flex items-center justify-center transition-colors">
                        {uploadingSlide === idx ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(idx, e.target.files[0])} disabled={uploadingSlide === idx} />
                      </label>
                    </div>
                  </div>
                  <button onClick={() => removeArrayItem('slides', idx)} className="p-2 text-slate-400 hover:text-rose-500 mt-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'whyIndia' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Why Study in India Points</h3>
              <button onClick={() => addArrayItem('whyIndia', 'New point')} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Point</button>
            </div>
            <div className="grid gap-2">
              {data.whyIndia?.map((point, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input type="text" value={point} onChange={e => handleDataChange('whyIndia', idx, null, e.target.value)} className="flex-1 p-2 border border-slate-200 rounded-lg text-sm bg-white" />
                  <button onClick={() => removeArrayItem('whyIndia', idx)} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'programmes' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Academic Programmes</h3>
              <button onClick={() => addArrayItem('programmes', { title: 'Programme Title', short: 'Short Name', icon: 'FaGraduationCap' })} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Programme</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.programmes?.map((prog, idx) => (
                <div key={idx} className="flex gap-3 items-center border border-slate-200 p-3 rounded-xl bg-slate-50">
                  <input type="text" value={prog.title} onChange={e => handleDataChange('programmes', idx, 'title', e.target.value)} className="flex-1 p-2 border border-slate-200 rounded-lg text-sm font-bold bg-white" placeholder="Title" />
                  <input type="text" value={prog.short} onChange={e => handleDataChange('programmes', idx, 'short', e.target.value)} className="w-24 p-2 border border-slate-200 rounded-lg text-sm bg-white text-center" placeholder="Short" />
                  <button onClick={() => removeArrayItem('programmes', idx)} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'higherStudy' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Higher Study Opportunities</h3>
              <button onClick={() => addArrayItem('higherStudy', { category: 'New Category', gradient: 'from-blue-500 to-cyan-600', items: [] })} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Category</button>
            </div>
            
            <div className="grid gap-6">
              {data.higherStudy?.map((cat, idx) => (
                <div key={idx} className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 flex gap-4 mr-4">
                      <div className="flex-1">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Category</label>
                        <input type="text" value={cat.category} onChange={e => handleDataChange('higherStudy', idx, 'category', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm font-bold" />
                      </div>
                      <div className="w-1/3">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Color Gradient</label>
                        <input type="text" value={cat.gradient} onChange={e => handleDataChange('higherStudy', idx, 'gradient', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
                      </div>
                    </div>
                    <button onClick={() => removeArrayItem('higherStudy', idx)} className="p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 rounded-lg mt-5"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Opportunities</label>
                      <button onClick={() => {
                        const newHs = [...data.higherStudy];
                        newHs[idx].items.push('New Opportunity');
                        setData({ ...data, higherStudy: newHs });
                      }} className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Add Item</button>
                    </div>
                    <div className="space-y-2">
                      {cat.items?.map((item, iIdx) => (
                        <div key={iIdx} className="flex gap-2 items-center">
                          <input type="text" value={item} onChange={e => {
                            const newHs = [...data.higherStudy];
                            newHs[idx].items[iIdx] = e.target.value;
                            setData({ ...data, higherStudy: newHs });
                          }} className="flex-1 p-2 border border-slate-200 rounded-lg text-sm" />
                          <button onClick={() => {
                            const newHs = [...data.higherStudy];
                            newHs[idx].items.splice(iIdx, 1);
                            setData({ ...data, higherStudy: newHs });
                          }} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
