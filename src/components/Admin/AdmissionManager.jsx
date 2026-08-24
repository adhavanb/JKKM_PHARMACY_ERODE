import React, { useState, useEffect } from 'react';
import { Save, Loader2, Plus, Trash2, ChevronDown, Check } from 'lucide-react';
import FloatingRichText from './FloatingRichText';

export default function AdmissionManager({ onToast }) {
  const [data, setData] = useState({
    fees: [],
    steps: [],
    facilities: [],
    faqs: [],
    eligibility: [],
    reservation: { description: '', community: [], special: [], horizontal: [], programmes: [] },
    refund: { rules: [], timeline: '' }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('fees');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    fetch('/api/admission_settings.php')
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

    fetch('/api/admission_settings.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success') {
          setSaveSuccess(true);
          if (onToast) onToast('Admissions data saved successfully!', 'success');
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
      // It's a primitive array like facilities
      newData[section][idx] = value;
    } else {
      newData[section][idx][field] = value;
    }
    setData(newData);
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
    return <div className="p-12 text-center text-slate-500">Loading admission data...</div>;
  }

  const renderTabs = () => {
    const tabs = [
      { id: 'fees', label: 'Fee Structure' },
      { id: 'reservation', label: 'Reservation' },
      { id: 'eligibility', label: 'Eligibility' },
      { id: 'international', label: 'International' },
      { id: 'refund', label: 'Refund Policy' },
      { id: 'faq', label: 'FAQs' }
    ];
    return (
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map(t => (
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
    );
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div>
          <h2 className="text-xl font-bold font-poppins text-dark">Admissions Manager</h2>
          <p className="text-xs text-slate-500 mt-1">Manage fees, eligibility criteria, FAQs, and international policies.</p>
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
          <span className="font-bold text-sm">Admissions data saved and live on website!</span>
        </div>
      )}

      {saveError && (
        <div className="mx-6 mt-6 p-4 bg-rose-50 text-rose-700 rounded-2xl border border-rose-100 text-sm font-bold">
          {saveError}
        </div>
      )}

      <div className="p-6">
        {renderTabs()}

        {/* FEES */}
        {activeTab === 'fees' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Fee Structure Table</h3>
              <button onClick={() => addArrayItem('fees', { name: 'New Course', gq: '₹0', mq: '₹0', label: 'Quota Label' })} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Row</button>
            </div>
            <div className="overflow-x-auto" data-lenis-prevent="true">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-100 text-xs font-bold text-slate-600 uppercase">
                    <th className="p-3 rounded-l-xl">Course Name</th>
                    <th className="p-3">GQ Fee</th>
                    <th className="p-3">MQ Fee</th>
                    <th className="p-3">Label</th>
                    <th className="p-3 rounded-r-xl"></th>
                  </tr>
                </thead>
                <tbody>
                  {data.fees?.map((fee, idx) => (
                    <tr key={idx} className="border-b border-slate-100">
                      <td className="p-2"><input type="text" value={fee.name} onChange={e => handleDataChange('fees', idx, 'name', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm font-bold" /></td>
                      <td className="p-2"><input type="text" value={fee.gq} onChange={e => handleDataChange('fees', idx, 'gq', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm" /></td>
                      <td className="p-2"><input type="text" value={fee.mq} onChange={e => handleDataChange('fees', idx, 'mq', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm" /></td>
                      <td className="p-2"><input type="text" value={fee.label} onChange={e => handleDataChange('fees', idx, 'label', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-xs text-slate-500" /></td>
                      <td className="p-2 text-center"><button onClick={() => removeArrayItem('fees', idx)} className="text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* RESERVATION */}
        {activeTab === 'reservation' && (
          <div className="space-y-8">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Main Description</label>
              <FloatingRichText isTextarea={true} value={data.reservation?.description || ''} onChange={e => setData({ ...data, reservation: { ...data.reservation, description: e.target.value } })} rows="3" className="w-full p-3 border border-slate-200 rounded-lg text-sm resize-none"></FloatingRichText>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Community Reservation Quota</h3>
                <button onClick={() => {
                  const newRes = { ...data.reservation };
                  newRes.community = [...(newRes.community || []), { category: 'New Category', pct: '0%' }];
                  setData({ ...data, reservation: newRes });
                }} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Row</button>
              </div>
              <div className="grid gap-2">
                {data.reservation?.community?.map((row, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input type="text" value={row.category} onChange={e => {
                      const newRes = { ...data.reservation };
                      newRes.community[idx].category = e.target.value;
                      setData({ ...data, reservation: newRes });
                    }} className="flex-1 p-2 border border-slate-200 rounded-lg text-sm" />
                    <input type="text" value={row.pct} onChange={e => {
                      const newRes = { ...data.reservation };
                      newRes.community[idx].pct = e.target.value;
                      setData({ ...data, reservation: newRes });
                    }} className="w-24 p-2 border border-slate-200 rounded-lg text-sm font-bold text-center" />
                    <button onClick={() => {
                      const newRes = { ...data.reservation };
                      newRes.community.splice(idx, 1);
                      setData({ ...data, reservation: newRes });
                    }} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Special Reservation Points</h3>
                <button onClick={() => {
                  const newRes = { ...data.reservation };
                  newRes.special = [...(newRes.special || []), ''];
                  setData({ ...data, reservation: newRes });
                }} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Point</button>
              </div>
              <div className="grid gap-2">
                {data.reservation?.special?.map((pt, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <FloatingRichText isTextarea={true} value={pt} onChange={e => {
                      const newRes = { ...data.reservation };
                      newRes.special[idx] = e.target.value;
                      setData({ ...data, reservation: newRes });
                    }} rows="2" className="flex-1 p-2 border border-slate-200 rounded-lg text-sm resize-none"></FloatingRichText>
                    <button onClick={() => {
                      const newRes = { ...data.reservation };
                      newRes.special.splice(idx, 1);
                      setData({ ...data, reservation: newRes });
                    }} className="p-2 text-slate-400 hover:text-rose-500 mt-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Horizontal Reservation Points</h3>
                <button onClick={() => {
                  const newRes = { ...data.reservation };
                  newRes.horizontal = [...(newRes.horizontal || []), ''];
                  setData({ ...data, reservation: newRes });
                }} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Point</button>
              </div>
              <div className="grid gap-2">
                {data.reservation?.horizontal?.map((pt, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <FloatingRichText isTextarea={true} value={pt} onChange={e => {
                      const newRes = { ...data.reservation };
                      newRes.horizontal[idx] = e.target.value;
                      setData({ ...data, reservation: newRes });
                    }} rows="2" className="flex-1 p-2 border border-slate-200 rounded-lg text-sm resize-none"></FloatingRichText>
                    <button onClick={() => {
                      const newRes = { ...data.reservation };
                      newRes.horizontal.splice(idx, 1);
                      setData({ ...data, reservation: newRes });
                    }} className="p-2 text-slate-400 hover:text-rose-500 mt-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Applicable Programmes</h3>
                <button onClick={() => {
                  const newRes = { ...data.reservation };
                  newRes.programmes = [...(newRes.programmes || []), ''];
                  setData({ ...data, reservation: newRes });
                }} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Programme</button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {data.reservation?.programmes?.map((prog, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input type="text" value={prog} onChange={e => {
                      const newRes = { ...data.reservation };
                      newRes.programmes[idx] = e.target.value;
                      setData({ ...data, reservation: newRes });
                    }} className="flex-1 p-2 border border-slate-200 rounded-lg text-sm" />
                    <button onClick={() => {
                      const newRes = { ...data.reservation };
                      newRes.programmes.splice(idx, 1);
                      setData({ ...data, reservation: newRes });
                    }} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ELIGIBILITY */}
        {activeTab === 'eligibility' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Eligibility Criteria</h3>
              <button onClick={() => addArrayItem('eligibility', { id: 'new-course', label: 'New Course', seats: '0 Seats', duration: 'X Years', content: [] })} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Course</button>
            </div>
            
            <div className="grid gap-6">
              {data.eligibility?.map((item, idx) => (
                <div key={idx} className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50">
                  <div className="flex justify-between items-start mb-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-1 mr-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">ID (URL key)</label>
                        <input type="text" value={item.id} onChange={e => handleDataChange('eligibility', idx, 'id', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Course Label</label>
                        <input type="text" value={item.label} onChange={e => handleDataChange('eligibility', idx, 'label', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm font-bold" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Seats</label>
                        <input type="text" value={item.seats} onChange={e => handleDataChange('eligibility', idx, 'seats', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Duration</label>
                        <input type="text" value={item.duration} onChange={e => handleDataChange('eligibility', idx, 'duration', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
                      </div>
                    </div>
                    <button onClick={() => removeArrayItem('eligibility', idx)} className="p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 rounded-lg mt-5"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Criteria Points</label>
                      <button onClick={() => {
                        const newElig = [...data.eligibility];
                        newElig[idx].content.push('');
                        setData({ ...data, eligibility: newElig });
                      }} className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Add Point</button>
                    </div>
                    <div className="space-y-2">
                      {item.content?.map((point, pIdx) => (
                        <div key={pIdx} className="flex gap-2 items-start">
                          <FloatingRichText isTextarea={true} value={point} onChange={e => {
                            const newElig = [...data.eligibility];
                            newElig[idx].content[pIdx] = e.target.value;
                            setData({ ...data, eligibility: newElig });
                          }} rows="2" className="flex-1 p-2 border border-slate-200 rounded-lg text-sm resize-none"></FloatingRichText>
                          <button onClick={() => {
                            const newElig = [...data.eligibility];
                            newElig[idx].content.splice(pIdx, 1);
                            setData({ ...data, eligibility: newElig });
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

        {/* INTERNATIONAL */}
        {activeTab === 'international' && (
          <div className="space-y-10">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Application Steps</h3>
                <button onClick={() => addArrayItem('steps', { step: String((data.steps?.length || 0) + 1), title: 'New Step', desc: '' })} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Step</button>
              </div>
              <div className="grid gap-3">
                {data.steps?.map((step, idx) => (
                  <div key={idx} className="flex gap-3 items-center border border-slate-200 p-3 rounded-xl bg-slate-50">
                    <input type="text" value={step.step} onChange={e => handleDataChange('steps', idx, 'step', e.target.value)} className="w-12 p-2 border border-slate-200 rounded-lg text-sm text-center font-bold" />
                    <input type="text" value={step.title} onChange={e => handleDataChange('steps', idx, 'title', e.target.value)} className="w-1/3 p-2 border border-slate-200 rounded-lg text-sm font-bold" />
                    <input type="text" value={step.desc} onChange={e => handleDataChange('steps', idx, 'desc', e.target.value)} className="flex-1 p-2 border border-slate-200 rounded-lg text-sm" />
                    <button onClick={() => removeArrayItem('steps', idx)} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Facilities for International Students</h3>
                <button onClick={() => addArrayItem('facilities', 'New Facility')} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Facility</button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {data.facilities?.map((fac, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input type="text" value={fac} onChange={e => handleDataChange('facilities', idx, null, e.target.value)} className="flex-1 p-2 border border-slate-200 rounded-lg text-sm" />
                    <button onClick={() => removeArrayItem('facilities', idx)} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REFUND */}
        {activeTab === 'refund' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Refund Rules</h3>
              <button onClick={() => {
                const newRef = { ...data.refund };
                newRef.rules = [...(newRef.rules || []), { title: 'New Rule', desc: '' }];
                setData({ ...data, refund: newRef });
              }} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add Rule</button>
            </div>
            
            <div className="grid gap-4">
              {data.refund?.rules?.map((rule, idx) => (
                <div key={idx} className="flex gap-3 items-start border border-slate-200 p-4 rounded-2xl bg-slate-50">
                  <div className="flex-1 space-y-3">
                    <input type="text" value={rule.title} onChange={e => {
                      const newRef = { ...data.refund };
                      newRef.rules[idx].title = e.target.value;
                      setData({ ...data, refund: newRef });
                    }} className="w-full p-2 border border-slate-200 rounded-lg text-sm font-bold bg-white" placeholder="Rule Title" />
                    <FloatingRichText isTextarea={true} value={rule.desc} onChange={e => {
                      const newRef = { ...data.refund };
                      newRef.rules[idx].desc = e.target.value;
                      setData({ ...data, refund: newRef });
                    }} className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white resize-none" rows="3" placeholder="Description"></FloatingRichText>
                  </div>
                  <button onClick={() => {
                    const newRef = { ...data.refund };
                    newRef.rules.splice(idx, 1);
                    setData({ ...data, refund: newRef });
                  }} className="p-2 text-slate-400 hover:text-rose-500 mt-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-6">
              <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Process Timeline Text</label>
              <FloatingRichText isTextarea={true} value={data.refund?.timeline || ''} onChange={e => setData({ ...data, refund: { ...data.refund, timeline: e.target.value } })} rows="3" className="w-full p-3 border border-slate-200 rounded-lg text-sm resize-none"></FloatingRichText>
            </div>
          </div>
        )}

        {/* FAQS */}
        {activeTab === 'faq' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Frequently Asked Questions</h3>
              <button onClick={() => addArrayItem('faqs', { q: 'New Question?', a: 'Answer here.' })} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-4 h-4" /> Add FAQ</button>
            </div>
            <div className="space-y-4">
              {data.faqs?.map((faq, idx) => (
                <div key={idx} className="flex gap-3 items-start border border-slate-200 p-4 rounded-2xl bg-slate-50">
                  <div className="flex-1 space-y-3">
                    <input type="text" value={faq.q} onChange={e => handleDataChange('faqs', idx, 'q', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm font-bold bg-white" placeholder="Question" />
                    <FloatingRichText isTextarea={true} value={faq.a} onChange={e => handleDataChange('faqs', idx, 'a', e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white resize-none" rows="3" placeholder="Answer"></FloatingRichText>
                  </div>
                  <button onClick={() => removeArrayItem('faqs', idx)} className="p-2 text-slate-400 hover:text-rose-500 mt-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
