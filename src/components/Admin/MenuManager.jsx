import React, { useState, useEffect } from 'react';
import { Save, Loader2, Plus, Trash2, GripVertical, ChevronDown, ChevronRight, Edit2 } from 'lucide-react';
import { motion } from 'framer-motion';
import FloatingRichText from './FloatingRichText';

export default function MenuManager({ onToast }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/menu_settings.php')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setMenuItems(data.data);
        } else {
          if (onToast) onToast('Failed to load menu data', 'error');
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Error connecting to server', 'error');
        setLoading(false);
      });
  }, []);

  const saveMenu = () => {
    setSaving(true);
    fetch('/api/menu_settings.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ menu_data: menuItems })
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          if (onToast) onToast('Menu updated successfully!', 'success');
        } else {
          if (onToast) onToast(data.message || 'Failed to update menu', 'error');
        }
        setSaving(false);
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Error connecting to server', 'error');
        setSaving(false);
      });
  };

  const handleParentChange = (idx, field, value) => {
    const updated = [...menuItems];
    updated[idx][field] = value;
    if (field === 'path' && updated[idx].dropdown) {
        delete updated[idx].dropdown;
    }
    setMenuItems(updated);
  };

  const handleChildChange = (pIdx, cIdx, field, value) => {
    const updated = [...menuItems];
    updated[pIdx].dropdown[cIdx][field] = value;
    setMenuItems(updated);
  };

  const addParent = () => {
    setMenuItems([...menuItems, { name: 'New Item', path: '/' }]);
  };

  const addChild = (pIdx) => {
    const updated = [...menuItems];
    if (!updated[pIdx].dropdown) {
      updated[pIdx].dropdown = [];
      delete updated[pIdx].path;
    }
    updated[pIdx].dropdown.push({ name: 'New Sub-item', path: '/' });
    setMenuItems(updated);
  };

  const removeParent = (idx) => {
    if (!window.confirm('Remove this menu item?')) return;
    const updated = [...menuItems];
    updated.splice(idx, 1);
    setMenuItems(updated);
  };

  const removeChild = (pIdx, cIdx) => {
    const updated = [...menuItems];
    updated[pIdx].dropdown.splice(cIdx, 1);
    if (updated[pIdx].dropdown.length === 0) {
        delete updated[pIdx].dropdown;
        updated[pIdx].path = '/';
    }
    setMenuItems(updated);
  };

  const moveParent = (idx, dir) => {
    if (idx + dir < 0 || idx + dir >= menuItems.length) return;
    const updated = [...menuItems];
    const temp = updated[idx];
    updated[idx] = updated[idx + dir];
    updated[idx + dir] = temp;
    setMenuItems(updated);
  };

  const moveChild = (pIdx, cIdx, dir) => {
    if (cIdx + dir < 0 || cIdx + dir >= menuItems[pIdx].dropdown.length) return;
    const updated = [...menuItems];
    const temp = updated[pIdx].dropdown[cIdx];
    updated[pIdx].dropdown[cIdx] = updated[pIdx].dropdown[cIdx + dir];
    updated[pIdx].dropdown[cIdx + dir] = temp;
    setMenuItems(updated);
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-poppins text-dark">Menu Builder</h2>
          <p className="text-sm text-slate-500 mt-1">Manage the top navigation menu dynamically.</p>
        </div>
        <button
          onClick={saveMenu}
          disabled={saving}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
        <div className="space-y-4">
          {menuItems.map((item, pIdx) => (
            <div key={pIdx} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50">
              {/* Parent Item */}
              <div className="p-4 flex flex-wrap items-center gap-4 bg-white">
                <div className="flex flex-col gap-1">
                  <button onClick={() => moveParent(pIdx, -1)} disabled={pIdx === 0} className="p-1 hover:bg-slate-100 rounded text-slate-400 disabled:opacity-30"><ChevronDown className="w-4 h-4 rotate-180" /></button>
                  <button onClick={() => moveParent(pIdx, 1)} disabled={pIdx === menuItems.length - 1} className="p-1 hover:bg-slate-100 rounded text-slate-400 disabled:opacity-30"><ChevronDown className="w-4 h-4" /></button>
                </div>
                
                <div className="flex-1 min-w-[200px] flex items-center gap-2">
                  <input type="text"
                    value={item.name}
                    onChange={(e) => handleParentChange(pIdx, 'name', e.target.value)}
                    className="w-full sm:w-1/2 p-2 border border-slate-200 rounded-lg font-bold text-slate-700 bg-slate-50 focus:bg-white outline-none focus:border-primary transition-colors"
                    placeholder="Menu Label"
                  />
                  {!item.dropdown && (
                    <input type="text"
                      value={item.path || ''}
                      onChange={(e) => handleParentChange(pIdx, 'path', e.target.value)}
                      className="w-full sm:w-1/2 p-2 border border-slate-200 rounded-lg text-sm text-slate-600 bg-slate-50 focus:bg-white outline-none focus:border-primary transition-colors"
                      placeholder="/path/to/page"
                    />
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button onClick={() => addChild(pIdx)} className="text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-primary/20 transition-colors">
                    <Plus className="w-3 h-3" /> Sub-menu
                  </button>
                  <button onClick={() => removeParent(pIdx)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub Items */}
              {item.dropdown && (
                <div className="p-4 pl-14 space-y-2 border-t border-slate-100 border-dashed">
                  {item.dropdown.map((subItem, cIdx) => (
                    <div key={cIdx} className="flex flex-wrap items-center gap-3">
                      <div className="flex flex-col gap-0.5">
                        <button onClick={() => moveChild(pIdx, cIdx, -1)} disabled={cIdx === 0} className="p-0.5 hover:bg-slate-200 rounded text-slate-400 disabled:opacity-30"><ChevronDown className="w-3 h-3 rotate-180" /></button>
                        <button onClick={() => moveChild(pIdx, cIdx, 1)} disabled={cIdx === item.dropdown.length - 1} className="p-0.5 hover:bg-slate-200 rounded text-slate-400 disabled:opacity-30"><ChevronDown className="w-3 h-3" /></button>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                      <input type="text"
                        value={subItem.name}
                        onChange={(e) => handleChildChange(pIdx, cIdx, 'name', e.target.value)}
                        className="flex-1 sm:flex-none sm:w-48 p-1.5 border border-slate-200 rounded-md text-sm font-medium text-slate-700 bg-white outline-none focus:border-primary transition-colors"
                        placeholder="Sub-menu Label"
                      />
                      <input type="text"
                        value={subItem.path || ''}
                        onChange={(e) => handleChildChange(pIdx, cIdx, 'path', e.target.value)}
                        className="flex-1 min-w-[150px] p-1.5 border border-slate-200 rounded-md text-xs text-slate-600 bg-white outline-none focus:border-primary transition-colors"
                        placeholder="/path/to/page"
                      />
                      <button onClick={() => removeChild(pIdx, cIdx)} className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={addParent}
          className="mt-6 w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-500 font-bold hover:bg-slate-50 hover:border-primary/50 hover:text-primary transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add New Menu Item
        </button>
      </div>
    </div>
  );
}
