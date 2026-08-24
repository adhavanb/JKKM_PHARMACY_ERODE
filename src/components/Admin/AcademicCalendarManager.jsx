import React, { useState, useEffect, useCallback } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2, GripVertical, ArrowUp, ArrowDown, Eye, EyeOff, Save, CheckCircle2, X } from 'lucide-react';
import FloatingRichText from './FloatingRichText';

export default function AcademicCalendarManager({ onToast }) {
  const [header, setHeader] = useState({ title: '', subtitle: '', content_text: '' });
  const [savingHeader, setSavingHeader] = useState(false);
  
  const [months, setMonths] = useState([]);
  const [expandedMonthId, setExpandedMonthId] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [editingSchedule, setEditingSchedule] = useState(null); // { id: 'new' | number, session_name, timeline_range, status }
  
  // Event Edit State
  const [editingEvent, setEditingEvent] = useState(null); // { id: 'new' | number, month_id, date_label, event_name }

  const fetchHeader = useCallback(() => {
    fetch(`/api/content.php?page_key=academics&section_key=academics-annual-calendar&t=${Date.now()}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && data.data) {
          setHeader({
            title: data.data.title || '',
            subtitle: data.data.subtitle || '',
            content_text: data.data.content_text || ''
          });
        }
      })
      .catch(() => {});
  }, []);

  const fetchCalendar = useCallback(() => {
    setLoading(true);
    fetch(`/api/academic_calendar.php?t=${Date.now()}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setMonths(data.data || []);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const fetchSchedules = useCallback(() => {
    setLoadingSchedules(true);
    fetch(`/api/academic_schedule.php?t=${Date.now()}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSchedules(data.data || []);
        }
        setLoadingSchedules(false);
      })
      .catch(() => setLoadingSchedules(false));
  }, []);

  useEffect(() => {
    fetchHeader();
    fetchCalendar();
    fetchSchedules();
  }, [fetchHeader, fetchCalendar, fetchSchedules]);

  const saveHeader = (e) => {
    e.preventDefault();
    setSavingHeader(true);
    fetch('/api/content.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        page_key: 'academics',
        section_key: 'academics-annual-calendar',
        ...header
      })
    })
    .then(res => res.json())
    .then(data => {
      setSavingHeader(false);
      if (data.status === 'success') {
        onToast('Header saved successfully!', 'success');
      } else {
        onToast('Failed to save header', 'error');
      }
    })
    .catch(() => {
      setSavingHeader(false);
      onToast('Network error while saving header', 'error');
    });
  };

  const handleMonthToggle = (id) => {
    fetch('/api/academic_calendar.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_month', id })
    }).then(() => fetchCalendar());
  };

  const handleMonthMove = (idx, dir) => {
    const newMonths = [...months];
    const target = idx + dir;
    if (target < 0 || target >= newMonths.length) return;
    [newMonths[idx], newMonths[target]] = [newMonths[target], newMonths[idx]];
    setMonths(newMonths);
    fetch('/api/academic_calendar.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reorder_months', order: newMonths.map(m => m.id) })
    });
  };

  const handleEventToggle = (id) => {
    fetch('/api/academic_calendar.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_event', id })
    }).then(() => fetchCalendar());
  };

  const handleEventDelete = (id) => {
    if (!window.confirm("Delete this event?")) return;
    fetch('/api/academic_calendar.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_event', id })
    }).then(() => {
      onToast('Event deleted', 'success');
      fetchCalendar();
    });
  };

  const handleEventMove = (monthId, idx, dir) => {
    const month = months.find(m => m.id === monthId);
    if (!month) return;
    const newEvents = [...month.events];
    const target = idx + dir;
    if (target < 0 || target >= newEvents.length) return;
    [newEvents[idx], newEvents[target]] = [newEvents[target], newEvents[idx]];
    
    // Optimistic UI update
    setMonths(prev => prev.map(m => m.id === monthId ? { ...m, events: newEvents } : m));
    
    fetch('/api/academic_calendar.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reorder_events', order: newEvents.map(e => e.id) })
    });
  };

  const saveEvent = (e) => {
    e.preventDefault();
    const isNew = editingEvent.id === 'new';
    fetch('/api/academic_calendar.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: isNew ? 'add_event' : 'edit_event',
        id: editingEvent.id,
        month_id: editingEvent.month_id,
        date_label: editingEvent.date_label,
        event_name: editingEvent.event_name
      })
    }).then(res => res.json()).then(data => {
      if (data.status === 'success') {
        onToast(`Event ${isNew ? 'added' : 'updated'}`, 'success');
        setEditingEvent(null);
        fetchCalendar();
      } else {
        onToast(data.message, 'error');
      }
    });
  };

  const handleScheduleMove = (idx, dir) => {
    const newSchedules = [...schedules];
    const target = idx + dir;
    if (target < 0 || target >= newSchedules.length) return;
    [newSchedules[idx], newSchedules[target]] = [newSchedules[target], newSchedules[idx]];
    
    setSchedules(newSchedules);
    fetch('/api/academic_schedule.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reorder', order: newSchedules.map(s => s.id) })
    });
  };

  const handleScheduleToggle = (id) => {
    fetch('/api/academic_schedule.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id })
    }).then(() => fetchSchedules());
  };

  const handleScheduleDelete = (id) => {
    if (!window.confirm("Delete this schedule item?")) return;
    fetch('/api/academic_schedule.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id })
    }).then(() => {
      onToast('Schedule item deleted', 'success');
      fetchSchedules();
    });
  };

  const saveSchedule = (e) => {
    e.preventDefault();
    const isNew = editingSchedule.id === 'new';
    fetch('/api/academic_schedule.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: isNew ? 'add' : 'edit',
        id: editingSchedule.id,
        session_name: editingSchedule.session_name,
        timeline_range: editingSchedule.timeline_range,
        status: editingSchedule.status
      })
    }).then(res => res.json()).then(data => {
      if (data.status === 'success') {
        onToast(`Schedule ${isNew ? 'added' : 'updated'}`, 'success');
        setEditingSchedule(null);
        fetchSchedules();
      } else {
        onToast(data.message, 'error');
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* HEADER MANAGER */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Calendar Header</h3>
        <form onSubmit={saveHeader} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Badge / Eyebrow</label>
            <input type="text" value={header.subtitle} onChange={e => setHeader({...header, subtitle: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Main Title</label>
            <input type="text" value={header.title} onChange={e => setHeader({...header, title: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Description</label>
            <FloatingRichText isTextarea={true} rows={3} value={header.content_text} onChange={e => setHeader({...header, content_text: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"></FloatingRichText>
          </div>
          <button type="submit" disabled={savingHeader} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700 disabled:opacity-50">
            <Save className="w-4 h-4" /> {savingHeader ? 'Saving...' : 'Save Header'}
          </button>
        </form>
      </div>

      {/* ACADEMIC SCHEDULE OUTLINE MANAGER */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-2">
          <h3 className="text-lg font-bold text-slate-800">Academic Schedule Outline</h3>
          <button onClick={() => setEditingSchedule({ id: 'new', session_name: '', timeline_range: '', status: 'Upcoming' })} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-700 transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add Schedule Item
          </button>
        </div>

        {/* Editor Form for Schedule */}
        {editingSchedule && (
          <form onSubmit={saveSchedule} className="mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl space-y-3">
            <div className="flex justify-between items-center mb-1">
              <h5 className="font-bold text-xs text-indigo-800 uppercase">{editingSchedule.id === 'new' ? 'Add New Schedule Item' : 'Edit Schedule Item'}</h5>
              <button type="button" onClick={() => setEditingSchedule(null)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Academic Session / Term</label>
                <input required type="text" value={editingSchedule.session_name} onChange={e => setEditingSchedule({...editingSchedule, session_name: e.target.value})} placeholder="e.g. Odd Semester Commencement" className="w-full px-3 py-2 border border-slate-200 rounded text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Timeline Range</label>
                <input required type="text" value={editingSchedule.timeline_range} onChange={e => setEditingSchedule({...editingSchedule, timeline_range: e.target.value})} placeholder="e.g. July - August" className="w-full px-3 py-2 border border-slate-200 rounded text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Status</label>
                <select required value={editingSchedule.status} onChange={e => setEditingSchedule({...editingSchedule, status: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded text-sm bg-white">
                  <option value="Completed">Completed</option>
                  <option value="Active">Active</option>
                  <option value="Upcoming">Upcoming</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end pt-1">
              <button type="submit" className="px-5 py-2 bg-indigo-500 text-white rounded text-xs font-bold shadow hover:bg-indigo-600 transition-colors">
                {editingSchedule.id === 'new' ? 'Create Schedule Item' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        {/* Schedule List */}
        {loadingSchedules ? (
          <div className="text-sm text-slate-500 text-center py-4">Loading schedule...</div>
        ) : schedules.length === 0 ? (
          <p className="text-xs text-slate-400 text-center italic py-4">No schedule items found.</p>
        ) : (
          <div className="space-y-2">
            {schedules.map((sched, idx) => (
              <div key={sched.id} className={`flex items-center justify-between p-3 border rounded-lg transition-colors ${sched.is_active ? 'border-slate-100 bg-slate-50' : 'border-rose-100 bg-rose-50'}`}>
                <div className="flex items-center gap-3">
                  <GripVertical className="w-4 h-4 text-slate-300" />
                  <div>
                    <span className={`block text-xs font-bold ${sched.is_active ? 'text-slate-800' : 'text-slate-400 line-through'}`}>{sched.session_name}</span>
                    <span className="block text-[10px] text-slate-500">{sched.timeline_range}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${sched.status === 'Completed' ? 'bg-slate-200 text-slate-600' : sched.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{sched.status}</span>
                  
                  <div className="flex items-center gap-1 border-l border-slate-200 pl-4">
                    <button onClick={() => handleScheduleMove(idx, -1)} disabled={idx === 0} className="p-1.5 text-slate-400 hover:bg-slate-200 rounded disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleScheduleMove(idx, 1)} disabled={idx === schedules.length - 1} className="p-1.5 text-slate-400 hover:bg-slate-200 rounded disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleScheduleToggle(sched.id)} className={`p-1.5 rounded ${sched.is_active ? 'text-emerald-500 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-100'}`}>
                      {sched.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => setEditingSchedule(sched)} className="p-1.5 text-indigo-400 hover:bg-indigo-50 rounded"><CheckCircle2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleScheduleDelete(sched.id)} className="p-1.5 text-rose-400 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MONTHS & EVENTS MANAGER */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">Manage Months & Observances</h3>
        
        {loading ? (
          <div className="text-sm text-slate-500 text-center py-8">Loading calendar data...</div>
        ) : (
          <div className="space-y-3">
            {months.map((month, mIdx) => (
              <div key={month.id} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                
                {/* Month Header */}
                <div className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${expandedMonthId === month.id ? 'bg-indigo-50 border-b border-indigo-100' : 'bg-slate-50 hover:bg-slate-100'}`} onClick={() => setExpandedMonthId(expandedMonthId === month.id ? null : month.id)}>
                  <div className="flex items-center gap-3">
                    <button onClick={(e) => { e.stopPropagation(); handleMonthMove(mIdx, -1); }} disabled={mIdx === 0} className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button onClick={(e) => { e.stopPropagation(); handleMonthMove(mIdx, 1); }} disabled={mIdx === months.length - 1} className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <h4 className={`font-bold text-sm uppercase tracking-wider ${month.is_active ? 'text-slate-800' : 'text-slate-400 line-through'}`}>{month.month_name}</h4>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={(e) => { e.stopPropagation(); handleMonthToggle(month.id); }} className={`px-3 py-1 rounded text-[10px] font-bold ${month.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {month.is_active ? 'VISIBLE' : 'HIDDEN'}
                    </button>
                    {expandedMonthId === month.id ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                  </div>
                </div>

                {/* Events Body */}
                {expandedMonthId === month.id && (
                  <div className="p-4 bg-white">
                    <div className="flex justify-end mb-4">
                      <button onClick={() => setEditingEvent({ id: 'new', month_id: month.id, date_label: '', event_name: '' })} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-700 transition-colors">
                        <Plus className="w-3.5 h-3.5" /> Add Observance
                      </button>
                    </div>

                    {/* Editor Form */}
                    {editingEvent && editingEvent.month_id === month.id && (
                      <form onSubmit={saveEvent} className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-xl space-y-3">
                        <div className="flex justify-between items-center mb-1">
                          <h5 className="font-bold text-xs text-amber-800 uppercase">{editingEvent.id === 'new' ? 'Add New Event' : 'Edit Event'}</h5>
                          <button type="button" onClick={() => setEditingEvent(null)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Date / Date Label</label>
                            <input required type="text" value={editingEvent.date_label} onChange={e => setEditingEvent({...editingEvent, date_label: e.target.value})} placeholder="e.g. 4 JANUARY" className="w-full px-3 py-2 border border-slate-200 rounded text-sm" />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Event Name</label>
                            <input required type="text" value={editingEvent.event_name} onChange={e => setEditingEvent({...editingEvent, event_name: e.target.value})} placeholder="e.g. World Braille Day" className="w-full px-3 py-2 border border-slate-200 rounded text-sm" />
                          </div>
                        </div>
                        <div className="flex justify-end pt-1">
                          <button type="submit" className="px-5 py-2 bg-amber-500 text-white rounded text-xs font-bold shadow hover:bg-amber-600 transition-colors">
                            {editingEvent.id === 'new' ? 'Create Event' : 'Update Event'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Events List */}
                    {month.events.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center italic py-4">No events found for this month.</p>
                    ) : (
                      <div className="space-y-2">
                        {month.events.map((ev, eIdx) => (
                          <div key={ev.id} className={`flex items-center justify-between p-3 border rounded-lg transition-colors ${ev.is_active ? 'border-slate-100 bg-slate-50/50' : 'border-rose-100 bg-rose-50/30'}`}>
                            <div className="flex items-center gap-3">
                              <GripVertical className="w-4 h-4 text-slate-300" />
                              <div>
                                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">{ev.date_label}</span>
                                <span className={`block text-xs font-bold ${ev.is_active ? 'text-slate-700' : 'text-slate-400 line-through'}`}>{ev.event_name}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1">
                              <button onClick={() => handleEventMove(month.id, eIdx, -1)} disabled={eIdx === 0} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                              <button onClick={() => handleEventMove(month.id, eIdx, 1)} disabled={eIdx === month.events.length - 1} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                              <button onClick={() => handleEventToggle(ev.id)} className={`p-1.5 rounded ${ev.is_active ? 'text-emerald-500 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-100'}`}>
                                {ev.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                              </button>
                              <button onClick={() => setEditingEvent(ev)} className="p-1.5 text-indigo-400 hover:bg-indigo-50 rounded"><CheckCircle2 className="w-3.5 h-3.5" /></button>
                              <button onClick={() => handleEventDelete(ev.id)} className="p-1.5 text-rose-400 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
