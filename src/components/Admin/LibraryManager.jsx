import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Plus, Trash2, Loader2, CheckCircle2 } from 'lucide-react';
import FloatingRichText from './FloatingRichText';

export default function LibraryManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [data, setData] = useState({
    name: 'Central Library',
    desc: '',
    stats: {
      totalBooks: '',
      totalTitles: '',
      eJournals: '',
      printedJournals: '',
      eBooks: '',
      backVolumes: '',
      projectReports: '',
      overallTotal: ''
    },
    departments: [],
    automation: {
      opac: '',
      searchEngine: '',
      digitalLibrary: '',
      serverSetup: '',
      connectivity: ''
    },
    staff: [],
    workingHours: '',
    delnetAccess: '',
    delnetLink: '',
    subjectCollection: '',
    subjectLink: '',
    subjects: []
  });

  useEffect(() => {
    fetch('/api/library_settings.php')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && resData.data) {
          setData(prev => ({ ...prev, ...resData.data }));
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
    
    fetch('/api/library_settings.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(resData => {
      setSaving(false);
      if (resData.status === 'success') {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError(resData.message || 'Error saving data');
      }
    })
    .catch(err => {
      setSaving(false);
      setSaveError('Failed to save to server.');
    });
  };

  const handleStatChange = (key, value) => {
    setData(prev => ({ ...prev, stats: { ...prev.stats, [key]: value } }));
  };

  const handleAutoChange = (key, value) => {
    setData(prev => ({ ...prev, automation: { ...prev.automation, [key]: value } }));
  };

  const addDepartment = () => {
    setData(prev => ({
      ...prev,
      departments: [...prev.departments, { name: '', books: '', titles: '', ejournals: '', pjournals: '' }]
    }));
  };

  const updateDepartment = (index, key, value) => {
    const newDeps = [...data.departments];
    newDeps[index][key] = value;
    setData(prev => ({ ...prev, departments: newDeps }));
  };

  const removeDepartment = (index) => {
    const newDeps = [...data.departments];
    newDeps.splice(index, 1);
    setData(prev => ({ ...prev, departments: newDeps }));
  };

  const addStaff = () => {
    setData(prev => ({
      ...prev,
      staff: [...prev.staff, { name: '', degree: '', role: '' }]
    }));
  };

  const updateStaff = (index, key, value) => {
    const newStaff = [...data.staff];
    newStaff[index][key] = value;
    setData(prev => ({ ...prev, staff: newStaff }));
  };

  const removeStaff = (index) => {
    const newStaff = [...data.staff];
    newStaff.splice(index, 1);
    setData(prev => ({ ...prev, staff: newStaff }));
  };

  const addSubject = () => {
    setData(prev => ({
      ...prev,
      subjects: [...prev.subjects, { id: prev.subjects.length + 1, subject: '', titles: '', volumes: '' }]
    }));
  };

  const updateSubject = (index, key, value) => {
    const newSubs = [...data.subjects];
    newSubs[index][key] = value;
    setData(prev => ({ ...prev, subjects: newSubs }));
  };

  const removeSubject = (index) => {
    const newSubs = [...data.subjects];
    newSubs.splice(index, 1);
    setData(prev => ({ ...prev, subjects: newSubs }));
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500">Loading library data...</div>;
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div>
          <h2 className="text-xl font-bold font-poppins text-dark">Library Details Manager</h2>
          <p className="text-xs text-slate-500 mt-1">Manage the complete structured content for the Library page.</p>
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
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <span className="font-bold text-sm">Library data saved successfully!</span>
        </div>
      )}

      {saveError && (
        <div className="mx-6 mt-6 p-4 bg-rose-50 text-rose-700 rounded-2xl flex items-center gap-3 border border-rose-100 text-sm font-bold">
          {saveError}
        </div>
      )}

      <div className="p-6 flex flex-col gap-10">
        {/* Main Info */}
        <section>
          <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Main Information</h3>
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">Library Name</label>
              <input type="text" value={data.name} onChange={e => setData({...data, name: e.target.value})} className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">Main Description</label>
              <FloatingRichText isTextarea={true} value={data.desc} onChange={e => setData({...data, desc: e.target.value})} rows="3" className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm resize-none"></FloatingRichText>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section>
          <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Key Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.keys(data.stats).map(key => (
              <div key={key}>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">{key.replace(/([A-Z])/g, ' $1')}</label>
                <input type="text" value={data.stats[key]} onChange={e => handleStatChange(key, e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary outline-none transition-all text-sm font-bold text-dark" />
              </div>
            ))}
          </div>
        </section>

        {/* Departments */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Program-wise Collection</h3>
            <button onClick={addDepartment} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-3 h-3" /> Add Department</button>
          </div>
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase">Department</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase">Books</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase">Titles</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase">E-Journals</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase">Print Journals</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.departments?.map((dep, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-2"><input type="text" value={dep.name} onChange={e => updateDepartment(idx, 'name', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm" placeholder="e.g. B.PHARM" /></td>
                    <td className="p-2"><input type="number" value={dep.books} onChange={e => updateDepartment(idx, 'books', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm" /></td>
                    <td className="p-2"><input type="number" value={dep.titles} onChange={e => updateDepartment(idx, 'titles', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm" /></td>
                    <td className="p-2"><input type="number" value={dep.ejournals} onChange={e => updateDepartment(idx, 'ejournals', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm" /></td>
                    <td className="p-2"><input type="number" value={dep.pjournals} onChange={e => updateDepartment(idx, 'pjournals', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm" /></td>
                    <td className="p-2"><button onClick={() => removeDepartment(idx)} className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Automation */}
        <section>
          <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Automation Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.keys(data.automation).map(key => (
              <div key={key}>
                <label className="block text-xs font-bold text-slate-500 mb-2 capitalize">{key.replace(/([A-Z])/g, ' $1')}</label>
                <FloatingRichText isTextarea={true} value={data.automation[key]} onChange={e => handleAutoChange(key, e.target.value)} rows="2" className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary outline-none text-sm resize-none"></FloatingRichText>
              </div>
            ))}
          </div>
        </section>

        {/* Staff */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Library Staff</h3>
            <button onClick={addStaff} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-3 h-3" /> Add Staff</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.staff?.map((stf, idx) => (
              <div key={idx} className="p-4 border border-slate-200 rounded-2xl flex gap-4 bg-slate-50 relative">
                <button onClick={() => removeStaff(idx)} className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
                <div className="flex-1 space-y-3">
                  <input type="text" value={stf.name} onChange={e => updateStaff(idx, 'name', e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm font-bold" placeholder="Name" />
                  <input type="text" value={stf.degree} onChange={e => updateStaff(idx, 'degree', e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm" placeholder="Degree (e.g. M.A., M.L.I.Sc)" />
                  <input type="text" value={stf.role} onChange={e => updateStaff(idx, 'role', e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm text-primary" placeholder="Role (e.g. Librarian)" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Additional Info */}
        <section>
          <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Additional Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">Working Hours</label>
              <input type="text" value={data.workingHours} onChange={e => setData({...data, workingHours: e.target.value})} className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary outline-none transition-all text-sm" placeholder="e.g. 8:45 AM – 6:30 PM (Daily)" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">Delnet Access Description</label>
              <FloatingRichText isTextarea={true} value={data.delnetAccess} onChange={e => setData({...data, delnetAccess: e.target.value})} rows="2" className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary outline-none transition-all text-sm resize-none"></FloatingRichText>
              <input type="text" value={data.delnetLink} onChange={e => setData({...data, delnetLink: e.target.value})} className="w-full mt-2 p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary outline-none text-sm" placeholder="Delnet Portal Link" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">Subject Collection Description</label>
              <FloatingRichText isTextarea={true} value={data.subjectCollection} onChange={e => setData({...data, subjectCollection: e.target.value})} rows="2" className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary outline-none transition-all text-sm resize-none"></FloatingRichText>
              <input type="text" value={data.subjectLink} onChange={e => setData({...data, subjectLink: e.target.value})} className="w-full mt-2 p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary outline-none text-sm" placeholder="Subject Collection Link" />
            </div>
          </div>
        </section>

        {/* Subjects Collection List */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Extensive Subject Collection Table</h3>
              <p className="text-xs text-slate-500 mt-1">Manage the complete list of 100+ subjects displayed at the bottom of the page.</p>
            </div>
            <button onClick={addSubject} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-3 h-3" /> Add Subject</button>
          </div>
          <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-[500px] overflow-y-auto" data-lenis-prevent="true">
            <table className="w-full text-left relative">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase w-16">S.No</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase">Subject Name</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase w-32">Titles</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase w-32">Volumes</th>
                  <th className="p-3 text-xs font-bold text-slate-500 uppercase w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.subjects?.map((sub, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-2"><input type="number" value={sub.id} onChange={e => updateSubject(idx, 'id', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm font-bold text-slate-500 text-center" /></td>
                    <td className="p-2"><input type="text" value={sub.subject} onChange={e => updateSubject(idx, 'subject', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm" placeholder="e.g. Drug Delivery System" /></td>
                    <td className="p-2"><input type="number" value={sub.titles} onChange={e => updateSubject(idx, 'titles', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm" /></td>
                    <td className="p-2"><input type="number" value={sub.volumes} onChange={e => updateSubject(idx, 'volumes', e.target.value)} className="w-full p-2 rounded-lg border border-transparent hover:border-slate-200 focus:border-primary outline-none text-sm" /></td>
                    <td className="p-2"><button onClick={() => removeSubject(idx)} className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  );
}
