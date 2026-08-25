import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, GripVertical, ArrowUp, ArrowDown, Eye, EyeOff, Save, CheckCircle2, X } from 'lucide-react';
import FloatingRichText from './FloatingRichText';

export default function IICManager({ activeSection, onToast }) {
  const [loading, setLoading] = useState(true);

  // Content States
  const [header, setHeader] = useState({ title: '', subtitle: '', content_text: '' });
  const [aboutMain, setAboutMain] = useState({ title: '', content_text: '' });
  const [aboutFooter, setAboutFooter] = useState({ content_text: '' });
  
  const [data, setData] = useState({
    members: [],
    activities: [],
    achievements: [],
    about_lists: { objective: [], activity: [], outcome: [] }
  });

  // Editor States
  const [editingItem, setEditingItem] = useState(null); // { type, data }

  const fetchData = useCallback(() => {
    setLoading(true);
    // Fetch generic content blocks
    Promise.all([
      fetch('/api/content.php?page_key=research-iic&section_key=iic-header').then(r => r.json()),
      fetch('/api/content.php?page_key=research-iic&section_key=iic-about-main').then(r => r.json()),
      fetch('/api/content.php?page_key=research-iic&section_key=iic-about-footer').then(r => r.json()),
      fetch('/api/iic_manager.php').then(r => r.json())
    ]).then(([h, am, af, d]) => {
      if (h.status === 'success' && h.data) setHeader(h.data);
      if (am.status === 'success' && am.data) setAboutMain(am.data);
      if (af.status === 'success' && af.data) setAboutFooter(af.data);
      if (d.status === 'success' && d.data) setData(d.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveContent = (sectionKey, contentData) => {
    fetch('/api/content.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page_key: 'research-iic', section_key: sectionKey, ...contentData })
    }).then(res => res.json()).then(resData => {
      if (resData.status === 'success') {
        onToast('Content saved successfully!', 'success');
      } else {
        onToast('Failed to save content', 'error');
      }
    });
  };

  const handleAction = (action, itemType, idOrOrder, additionalData = null) => {
    let payload = { action, item_type: itemType };
    if (action === 'delete' || action === 'toggle') payload.id = idOrOrder;
    if (action === 'reorder') payload.order = idOrOrder;
    if (action === 'add' || action === 'edit') payload = { ...payload, ...additionalData };
    
    fetch('/api/iic_manager.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(r => r.json()).then(res => {
      if (res.status === 'success') {
        onToast(`Operation successful`, 'success');
        setEditingItem(null);
        fetchData();
      } else {
        onToast(res.message, 'error');
      }
    });
  };

  const handleMove = (type, list, idx, dir, subListType = null) => {
    const newList = [...list];
    const target = idx + dir;
    if (target < 0 || target >= newList.length) return;
    [newList[idx], newList[target]] = [newList[target], newList[idx]];
    
    // Optimistic Update
    if (type === 'list_item') {
      setData(prev => ({ ...prev, about_lists: { ...prev.about_lists, [subListType]: newList } }));
    } else {
      setData(prev => ({ ...prev, [type + 's']: newList }));
    }
    
    handleAction('reorder', type, newList.map(i => i.id));
  };

  if (loading) return <div className="p-12 text-center text-slate-500">Loading IIC Manager...</div>;

  return (
    <div className="space-y-8">
      {/* HEADER SECTION */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">IIC Page Header</h3>
        <form onSubmit={e => { e.preventDefault(); saveContent('iic-header', header); }} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Badge / Eyebrow</label>
            <input type="text" value={header.subtitle || ''} onChange={e => setHeader({...header, subtitle: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Main Title</label>
            <input type="text" value={header.title || ''} onChange={e => setHeader({...header, title: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Description</label>
            <FloatingRichText isTextarea={true} rows={2} value={header.content_text || ''} onChange={e => setHeader({...header, content_text: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"></FloatingRichText>
          </div>
          <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow hover:bg-indigo-700">
            <Save className="w-4 h-4" /> Save Header
          </button>
        </form>
      </div>

      {/* ABOUT TAB */}
      {activeSection === 'about' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
            <h4 className="font-bold text-slate-800 mb-4 border-b pb-2">Main About Text</h4>
            <form onSubmit={e => { e.preventDefault(); saveContent('iic-about-main', aboutMain); }} className="space-y-4">
              <input type="text" value={aboutMain.title || ''} onChange={e => setAboutMain({...aboutMain, title: e.target.value})} placeholder="Section Title (e.g. Institution's Innovation Council)" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-bold" />
              <FloatingRichText isTextarea={true} rows={4} value={aboutMain.content_text || ''} onChange={e => setAboutMain({...aboutMain, content_text: e.target.value})} placeholder="Main paragraphs" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"></FloatingRichText>
              <button type="submit" className="px-5 py-2 bg-slate-800 text-white rounded-lg text-xs font-bold">Save Main Text</button>
            </form>
          </div>

          {['objective', 'activity', 'outcome'].map(listType => (
            <div key={listType} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h4 className="font-bold text-slate-800 capitalize">{listType === 'activity' ? 'Major Activities' : listType + 's'} List</h4>
                <button onClick={() => setEditingItem({ type: 'list_item', subType: listType, data: { id: 'new', list_type: listType, content: '' } })} className="flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-bold">
                  <Plus className="w-3 h-3" /> Add Item
                </button>
              </div>

              {editingItem?.type === 'list_item' && editingItem.subType === listType && (
                <form onSubmit={e => { e.preventDefault(); handleAction(editingItem.data.id === 'new' ? 'add' : 'edit', 'list_item', null, editingItem.data); }} className="mb-4 p-4 border border-indigo-200 bg-indigo-50 rounded-xl space-y-3">
                  <FloatingRichText isTextarea={true} required value={editingItem.data.content} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, content: e.target.value}})} rows={2} className="w-full px-3 py-2 rounded border" placeholder="Enter content..." />
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-1.5 text-xs text-slate-500">Cancel</button>
                    <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white rounded text-xs font-bold">Save</button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {data.about_lists[listType].map((item, idx) => (
                  <div key={item.id} className={`flex items-center justify-between p-3 border rounded-lg ${item.is_active ? 'bg-slate-50' : 'bg-rose-50'}`}>
                    <div className="flex gap-3 flex-1 items-start">
                      <GripVertical className="w-4 h-4 text-slate-300 mt-0.5" />
                      <p className={`text-sm ${item.is_active ? 'text-slate-700' : 'text-slate-400 line-through'}`}>{item.content}</p>
                    </div>
                    <div className="flex gap-1 border-l pl-3 ml-3">
                      <button onClick={() => handleMove('list_item', data.about_lists[listType], idx, -1, listType)} disabled={idx===0} className="p-1 text-slate-400 disabled:opacity-30"><ArrowUp className="w-4 h-4"/></button>
                      <button onClick={() => handleMove('list_item', data.about_lists[listType], idx, 1, listType)} disabled={idx===data.about_lists[listType].length-1} className="p-1 text-slate-400 disabled:opacity-30"><ArrowDown className="w-4 h-4"/></button>
                      <button onClick={() => handleAction('toggle', 'list_item', item.id)} className="p-1 text-emerald-500"><Eye className="w-4 h-4"/></button>
                      <button onClick={() => setEditingItem({ type: 'list_item', subType: listType, data: item })} className="p-1 text-indigo-500"><CheckCircle2 className="w-4 h-4"/></button>
                      <button onClick={() => { if(window.confirm('Delete?')) handleAction('delete', 'list_item', item.id); }} className="p-1 text-rose-500"><Trash2 className="w-4 h-4"/></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
            <h4 className="font-bold text-slate-800 mb-4 border-b pb-2">About Footer Text</h4>
            <form onSubmit={e => { e.preventDefault(); saveContent('iic-about-footer', aboutFooter); }} className="space-y-4">
              <FloatingRichText isTextarea={true} rows={3} value={aboutFooter.content_text || ''} onChange={e => setAboutFooter({...aboutFooter, content_text: e.target.value})} placeholder="Footer paragraph" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"></FloatingRichText>
              <button type="submit" className="px-5 py-2 bg-slate-800 text-white rounded-lg text-xs font-bold">Save Footer</button>
            </form>
          </div>
        </div>
      )}

      {/* MEMBERS TAB */}
      {activeSection === 'members' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex justify-between items-center mb-6 border-b pb-2">
            <h3 className="font-bold text-slate-800">Members & Committees</h3>
            <button onClick={() => setEditingItem({ type: 'member', data: { id: 'new', name: '', member_type: 'Teaching', role: '' } })} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow hover:bg-indigo-700">
              <Plus className="w-4 h-4" /> Add Member
            </button>
          </div>

          {editingItem?.type === 'member' && (
            <form onSubmit={e => { e.preventDefault(); handleAction(editingItem.data.id === 'new' ? 'add' : 'edit', 'member', null, editingItem.data); }} className="mb-6 p-5 border border-indigo-200 bg-indigo-50 rounded-2xl space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Name</label>
                  <input required type="text" value={editingItem.data.name} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, name: e.target.value}})} className="w-full p-2 border rounded text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Type</label>
                  <input required type="text" value={editingItem.data.member_type} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, member_type: e.target.value}})} className="w-full p-2 border rounded text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Role / Position</label>
                  <input required type="text" value={editingItem.data.role} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, role: e.target.value}})} className="w-full p-2 border rounded text-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded text-xs font-bold">Save Member</button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto" data-lenis-prevent="true">
            <table className="w-full text-left text-sm text-slate-600">
              <thead>
                <tr className="bg-slate-50 uppercase text-[10px] font-bold text-slate-400">
                  <th className="p-3 w-10"></th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Role</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.members.map((m, idx) => (
                  <tr key={m.id} className={m.is_active ? 'hover:bg-slate-50' : 'bg-rose-50/50 opacity-60'}>
                    <td className="p-3 text-slate-300"><GripVertical className="w-4 h-4" /></td>
                    <td className={`p-3 font-bold ${m.is_active ? 'text-slate-800' : 'line-through'}`}>{m.name}</td>
                    <td className="p-3">{m.member_type}</td>
                    <td className="p-3">{m.role}</td>
                    <td className="p-3">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => handleMove('member', data.members, idx, -1)} disabled={idx===0} className="p-1 text-slate-400"><ArrowUp className="w-4 h-4"/></button>
                        <button onClick={() => handleMove('member', data.members, idx, 1)} disabled={idx===data.members.length-1} className="p-1 text-slate-400"><ArrowDown className="w-4 h-4"/></button>
                        <button onClick={() => handleAction('toggle', 'member', m.id)} className="p-1 text-emerald-500"><Eye className="w-4 h-4"/></button>
                        <button onClick={() => setEditingItem({ type: 'member', data: m })} className="p-1 text-indigo-500"><CheckCircle2 className="w-4 h-4"/></button>
                        <button onClick={() => { if(window.confirm('Delete?')) handleAction('delete', 'member', m.id); }} className="p-1 text-rose-500"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ACTIVITIES TAB */}
      {activeSection === 'activities' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex justify-between items-center mb-6 border-b pb-2">
            <h3 className="font-bold text-slate-800">Activities & Events</h3>
            <button onClick={() => setEditingItem({ type: 'activity', data: { id: 'new', title: '', event_date: '', activity_type: '' } })} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow hover:bg-indigo-700">
              <Plus className="w-4 h-4" /> Add Event
            </button>
          </div>

          {editingItem?.type === 'activity' && (
            <form onSubmit={e => { e.preventDefault(); handleAction(editingItem.data.id === 'new' ? 'add' : 'edit', 'activity', null, editingItem.data); }} className="mb-6 p-5 border border-indigo-200 bg-indigo-50 rounded-2xl space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Title</label>
                  <input required type="text" value={editingItem.data.title} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, title: e.target.value}})} className="w-full p-2 border rounded text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Category / Type</label>
                  <input required type="text" value={editingItem.data.activity_type} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, activity_type: e.target.value}})} className="w-full p-2 border rounded text-sm" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Date</label>
                  <input required type="text" value={editingItem.data.event_date} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, event_date: e.target.value}})} placeholder="e.g. August 15, 2026" className="w-full p-2 border rounded text-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded text-xs font-bold">Save Event</button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {data.activities.map((act, idx) => (
              <div key={act.id} className={`flex items-center justify-between p-4 border rounded-xl ${act.is_active ? 'bg-slate-50' : 'bg-rose-50'}`}>
                <div className="flex gap-4 items-center">
                  <GripVertical className="w-5 h-5 text-slate-300" />
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase bg-white border px-2 py-0.5 rounded">{act.activity_type}</span>
                    <h4 className={`text-sm font-bold mt-1 ${act.is_active ? 'text-slate-800' : 'line-through'}`}>{act.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{act.event_date}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleMove('activity', data.activities, idx, -1)} disabled={idx===0} className="p-1.5 text-slate-400 hover:bg-slate-200 rounded"><ArrowUp className="w-4 h-4"/></button>
                  <button onClick={() => handleMove('activity', data.activities, idx, 1)} disabled={idx===data.activities.length-1} className="p-1.5 text-slate-400 hover:bg-slate-200 rounded"><ArrowDown className="w-4 h-4"/></button>
                  <button onClick={() => handleAction('toggle', 'activity', act.id)} className="p-1.5 text-emerald-500 hover:bg-emerald-50 rounded"><Eye className="w-4 h-4"/></button>
                  <button onClick={() => setEditingItem({ type: 'activity', data: act })} className="p-1.5 text-indigo-500 hover:bg-indigo-50 rounded"><CheckCircle2 className="w-4 h-4"/></button>
                  <button onClick={() => { if(window.confirm('Delete?')) handleAction('delete', 'activity', act.id); }} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"><Trash2 className="w-4 h-4"/></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS TAB */}
      {activeSection === 'achievements' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex justify-between items-center mb-6 border-b pb-2">
            <h3 className="font-bold text-slate-800">Key Achievements</h3>
            <button onClick={() => setEditingItem({ type: 'achievement', data: { id: 'new', title: '', description: '' } })} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow hover:bg-indigo-700">
              <Plus className="w-4 h-4" /> Add Achievement
            </button>
          </div>

          {editingItem?.type === 'achievement' && (
            <form onSubmit={e => { e.preventDefault(); handleAction(editingItem.data.id === 'new' ? 'add' : 'edit', 'achievement', null, editingItem.data); }} className="mb-6 p-5 border border-indigo-200 bg-indigo-50 rounded-2xl space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Title</label>
                <input required type="text" value={editingItem.data.title} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, title: e.target.value}})} className="w-full p-2 border rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Description</label>
                <FloatingRichText isTextarea={true} required rows={3} value={editingItem.data.description} onChange={e => setEditingItem({...editingItem, data: {...editingItem.data, description: e.target.value}})} className="w-full p-2 border rounded text-sm"></FloatingRichText>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded text-xs font-bold">Save Achievement</button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {data.achievements.map((ach, idx) => (
              <div key={ach.id} className={`flex items-start justify-between p-5 border rounded-2xl ${ach.is_active ? 'bg-gradient-to-r from-amber-50 to-orange-50' : 'bg-rose-50'}`}>
                <div className="flex gap-4 items-start">
                  <GripVertical className="w-5 h-5 text-amber-300 mt-1" />
                  <div>
                    <h4 className={`text-lg font-bold font-poppins text-slate-800 ${!ach.is_active && 'line-through'}`}>{ach.title}</h4>
                    <p className="text-sm text-slate-600 mt-2">{ach.description}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleMove('achievement', data.achievements, idx, -1)} disabled={idx===0} className="p-1.5 text-slate-400 bg-white shadow-sm rounded-full"><ArrowUp className="w-4 h-4"/></button>
                  <button onClick={() => handleMove('achievement', data.achievements, idx, 1)} disabled={idx===data.achievements.length-1} className="p-1.5 text-slate-400 bg-white shadow-sm rounded-full"><ArrowDown className="w-4 h-4"/></button>
                  <button onClick={() => handleAction('toggle', 'achievement', ach.id)} className="p-1.5 text-emerald-500 bg-white shadow-sm rounded-full"><Eye className="w-4 h-4"/></button>
                  <button onClick={() => setEditingItem({ type: 'achievement', data: ach })} className="p-1.5 text-indigo-500 bg-white shadow-sm rounded-full"><CheckCircle2 className="w-4 h-4"/></button>
                  <button onClick={() => { if(window.confirm('Delete?')) handleAction('delete', 'achievement', ach.id); }} className="p-1.5 text-rose-500 bg-white shadow-sm rounded-full"><Trash2 className="w-4 h-4"/></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
