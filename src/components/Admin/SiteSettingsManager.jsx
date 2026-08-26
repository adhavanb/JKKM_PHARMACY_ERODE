import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, RefreshCw, Upload, Layout } from 'lucide-react';
import FloatingRichText from './FloatingRichText';

export default function SiteSettingsManager() {
  const [settings, setSettings] = useState({ site_name: 'JKKMIHSCP COLLEGE OF PHARMACY', site_logo: '/assets/images/favicon.png', admin_email: '' });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  const fetchSettings = () => {
    setLoading(true);
    fetch('/api/settings.php')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSettings(data.data);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingLogo(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'settings');

    fetch('/api/upload.php', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSettings(prev => ({ ...prev, site_logo: data.file_path }));
        } else {
          setError(data.message || 'Error uploading logo');
        }
      })
      .catch(() => setError('Error uploading logo'))
      .finally(() => setUploadingLogo(false));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setError('');

    fetch('/api/settings.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSaveSuccess(true);
          setTimeout(() => setSaveSuccess(false), 3000);
        } else {
          setError(data.message || 'Error saving settings');
        }
      })
      .catch(() => setError('Network error while saving settings'))
      .finally(() => setSaving(false));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Global Site Settings</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">Manage global configuration like site logo and name.</p>
        </div>
        <button onClick={fetchSettings} className="p-2.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-xs font-bold transition-all">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Settings saved successfully! Refresh the page to see changes.</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Site Name</label>
          <textarea
            value={settings.site_name || ''}
            onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
            placeholder="e.g. JKKM INSTITUTE OF HEALTH SCIENCES&#10;COLLEGE OF PHARMACY"
            rows={2}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all resize-y"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Admin Notification Email</label>
          <input type="email"
            value={settings.admin_email || ''}
            onChange={(e) => setSettings({ ...settings, admin_email: e.target.value })}
            placeholder="e.g. admin@jkkmihscp.org"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
            required
          />
          <p className="text-[11px] text-slate-500 mt-2">This email will receive notifications for Contact Us and Admission enquiries.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Public Contact Phone</label>
            <input type="text"
              value={settings.contact_phone || ''}
              onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
              placeholder="e.g. +91 99524 79006"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
            />
            <p className="text-[11px] text-slate-500 mt-2">Displayed on the website top bar and footer.</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Public Contact Email</label>
            <input type="email"
              value={settings.contact_email || ''}
              onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
              placeholder="e.g. principal309@gmail.com"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
            />
            <p className="text-[11px] text-slate-500 mt-2">Displayed on the website top bar and footer.</p>
          </div>
        </div>

        <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-4">
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">Site Logo</label>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-40 h-16 bg-white border border-slate-200 rounded-xl flex items-center justify-center overflow-hidden shadow-sm p-2">
              {settings.site_logo ? (
                <img src={settings.site_logo} alt="Site Logo Preview" className="h-full object-contain" />
              ) : (
                <span className="text-[10px] text-slate-400 font-bold">No Logo</span>
              )}
            </div>

            <div className="space-y-2 w-full">
              <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer inline-flex items-center gap-2">
                <Upload className={`w-3.5 h-3.5 ${uploadingLogo ? 'animate-spin' : ''}`} />
                <span>{uploadingLogo ? 'Uploading...' : 'Upload New Logo'}</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, image/webp, image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                  disabled={uploadingLogo}
                />
              </label>
              <p className="text-[11px] text-slate-500">Supported formats: PNG, JPG, WEBP, SVG.</p>
            </div>
          </div>
        </div>

        {/* UI Zoom Settings */}
        <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-4">
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">Navigation Zoom Settings</label>
          <p className="text-[11px] text-slate-500">Adjust the size of the logo and menu items in the navigation bar. Values are percentages (e.g. 100 is default).</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Logo Zoom: {settings.logo_zoom || 100}%</label>
              <input
                type="range"
                min="50"
                max="200"
                value={settings.logo_zoom || 100}
                onChange={(e) => setSettings({ ...settings, logo_zoom: e.target.value })}
                className="w-full accent-indigo-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Menu Zoom: {settings.menu_zoom || 100}%</label>
              <input
                type="range"
                min="50"
                max="115"
                value={settings.menu_zoom || 100}
                onChange={(e) => setSettings({ ...settings, menu_zoom: e.target.value })}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* Social Media Links */}
        {/* Social Media Links */}
        <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-4">
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">Social Media Links</label>
          <p className="text-[11px] text-slate-500">These links will appear in the website footer. Leave blank to hide the icon.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'facebook_url', label: 'Facebook URL', placeholder: 'https://facebook.com/jkkmihscp' },
              { key: 'twitter_url', label: 'Twitter / X URL', placeholder: 'https://twitter.com/jkkmihscp' },
              { key: 'youtube_url', label: 'YouTube URL', placeholder: 'https://youtube.com/@jkkmihscp' },
              { key: 'linkedin_url', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/school/jkkm' },
              { key: 'instagram_url', label: 'Instagram URL', placeholder: 'https://instagram.com/jkkmihscp' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">{label}</label>
                <input
                  type="url"
                  value={settings[key] || ''}
                  onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                  placeholder={placeholder}
                  className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Security & IP Whitelist Settings */}
        <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">Security & Rate Limit Whitelist</label>
              <p className="text-[11px] text-slate-500">Whitelist IP addresses to completely bypass login rate limits, brute-force lockouts, and security blocking.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!window.confirm('Clear all IP blocks and reset all login attempt lockouts?')) return;
                fetch('/api/security_manager.php?action=unblock_all')
                  .then(r => r.json())
                  .then(res => {
                    alert(res.message || 'All lockouts and blocked IPs have been cleared successfully!');
                  })
                  .catch(() => alert('Failed to clear lockouts'));
              }}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all shrink-0 self-start sm:self-auto"
            >
              🔓 Clear Lockouts & Unblock All IPs
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Whitelisted IP Addresses (Comma separated)</label>
            <input
              type="text"
              value={settings.whitelisted_ips || ''}
              onChange={(e) => setSettings({ ...settings, whitelisted_ips: e.target.value })}
              placeholder="e.g. 127.0.0.1, 192.168.1.1, * (Use * to disable rate-limit for all)"
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
            <p className="text-[10px] text-slate-500 mt-1.5">
              Whitelisted IPs will never be locked out or blocked, even with repeated login attempts. Enter <strong>*</strong> to disable login lockout protection everywhere.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-600/30 hover:opacity-95 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
