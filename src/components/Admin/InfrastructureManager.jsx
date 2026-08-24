import React, { useState, useEffect } from 'react';
import { Save, Loader2, Plus, Trash2, Image, GripVertical } from 'lucide-react';
import FloatingRichText from './FloatingRichText';

export default function InfrastructureManager({ onToast }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    fetch('/api/infrastructure_settings.php')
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
    
    fetch('/api/infrastructure_settings.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success') {
          setSaveSuccess(true);
          if (onToast) onToast('Infrastructure saved successfully', 'success');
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

  const addFacility = () => {
    setData([
      ...data, 
      { id: 'new-facility-' + Date.now(), name: 'New Facility', iconName: 'FaBuilding', images: [], desc: '', highlights: [] }
    ]);
  };

  const removeFacility = (idx) => {
    const newData = [...data];
    newData.splice(idx, 1);
    setData(newData);
  };

  const updateFacility = (idx, key, value) => {
    const newData = [...data];
    newData[idx][key] = value;
    setData(newData);
  };

  const addImage = (facilityIdx) => {
    const newData = [...data];
    newData[facilityIdx].images.push('/assets/images/aboutimg.jpg');
    setData(newData);
  };

  const removeImage = (facilityIdx, imgIdx) => {
    const newData = [...data];
    newData[facilityIdx].images.splice(imgIdx, 1);
    setData(newData);
  };

  const updateImage = (facilityIdx, imgIdx, value) => {
    const newData = [...data];
    newData[facilityIdx].images[imgIdx] = value;
    setData(newData);
  };

  const addHighlight = (facilityIdx) => {
    const newData = [...data];
    newData[facilityIdx].highlights.push('');
    setData(newData);
  };

  const removeHighlight = (facilityIdx, highIdx) => {
    const newData = [...data];
    newData[facilityIdx].highlights.splice(highIdx, 1);
    setData(newData);
  };

  const updateHighlight = (facilityIdx, highIdx, value) => {
    const newData = [...data];
    newData[facilityIdx].highlights[highIdx] = value;
    setData(newData);
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500">Loading infrastructure data...</div>;
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div>
          <h2 className="text-xl font-bold font-poppins text-dark">Infrastructure Manager</h2>
          <p className="text-xs text-slate-500 mt-1">Manage Hostels, Canteen, Labs, Transport, and Sports all in one place.</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={addFacility}
            className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Facility
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-primary/20 transition-all flex items-center gap-2 disabled:opacity-70"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="mx-6 mt-6 p-4 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center gap-3 border border-emerald-100">
          <span className="font-bold text-sm">Infrastructure data saved successfully! (Live on public site)</span>
        </div>
      )}

      {saveError && (
        <div className="mx-6 mt-6 p-4 bg-rose-50 text-rose-700 rounded-2xl flex items-center gap-3 border border-rose-100 text-sm font-bold">
          {saveError}
        </div>
      )}

      <div className="p-6 flex flex-col gap-10">
        {data.map((facility, idx) => (
          <div key={idx} className="border border-slate-200 rounded-3xl p-6 md:p-8 relative bg-slate-50/50 shadow-sm group">
            <button 
              onClick={() => removeFacility(idx)} 
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-rose-500 bg-white border border-slate-100 rounded-xl hover:bg-rose-50 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
              title="Delete Facility"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              
              {/* Left Column: Info & Highlights */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">{idx + 1}</span> 
                    Facility Details
                  </h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">ID (URL key)</label>
                      <input type="text" value={facility.id} onChange={e => updateFacility(idx, 'id', e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary outline-none text-sm font-bold" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Icon (React Icon Name)</label>
                      <input type="text" value={facility.iconName || ''} onChange={e => updateFacility(idx, 'iconName', e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary outline-none text-sm font-mono text-slate-600" placeholder="e.g. FaBook" />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Display Name</label>
                    <input type="text" value={facility.name} onChange={e => updateFacility(idx, 'name', e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary outline-none text-base font-bold text-dark" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Main Description</label>
                    <FloatingRichText isTextarea={true} value={facility.desc} onChange={e => updateFacility(idx, 'desc', e.target.value)} rows="3" className="w-full p-3 rounded-xl border border-slate-200 bg-white focus:border-primary outline-none text-sm resize-none text-slate-600 leading-relaxed"></FloatingRichText>
                  </div>
                </div>

                {/* Highlights */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Highlights & Amenities</label>
                    <button onClick={() => addHighlight(idx)} className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Add Highlight</button>
                  </div>
                  <div className="space-y-2">
                    {facility.highlights?.map((high, hIdx) => (
                      <div key={hIdx} className="flex gap-2">
                        <div className="w-6 shrink-0 flex items-center justify-center text-primary mt-3">✓</div>
                        <FloatingRichText isTextarea={true} value={high} onChange={e => updateHighlight(idx, hIdx, e.target.value)} rows="2" className="flex-1 p-2 rounded-lg border border-slate-200 bg-white focus:border-primary outline-none text-sm resize-none"></FloatingRichText>
                        <button onClick={() => removeHighlight(idx, hIdx)} className="p-2 text-slate-300 hover:text-rose-500 self-start mt-1"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Image Slider */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <Image className="w-4 h-4 text-primary" /> Image Slider ({facility.images?.length || 0})
                  </h3>
                  <button onClick={() => addImage(idx)} className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Add Slide</button>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                  {facility.images?.map((img, iIdx) => (
                    <div key={iIdx} className="flex gap-3 group/img">
                      <div className="w-20 h-16 rounded-lg bg-slate-100 border border-slate-200 shrink-0 overflow-hidden relative">
                        <img src={img} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.src = "/assets/images/aboutimg.jpg"; }} />
                        <div className="absolute top-1 left-1 text-[8px] bg-black/60 text-white px-1.5 py-0.5 rounded backdrop-blur-sm">Slide {iIdx + 1}</div>
                      </div>
                      <div className="flex-1 flex flex-col justify-center gap-1">
                        <input type="text" value={img} onChange={e => updateImage(idx, iIdx, e.target.value)} className="w-full p-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary outline-none text-xs font-mono" placeholder="Image URL / Path" />
                      </div>
                      <button onClick={() => removeImage(idx, iIdx)} className="p-2 text-slate-300 hover:text-rose-500 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  {(!facility.images || facility.images.length === 0) && (
                    <div className="text-center p-8 text-slate-400 text-xs border-2 border-dashed border-slate-200 rounded-xl">No images added for slider.</div>
                  )}
                </div>
              </div>

            </div>
          </div>
        ))}
        {data.length === 0 && (
          <div className="text-center p-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">No facilities found. Add one above.</div>
        )}
      </div>
    </div>
  );
}
