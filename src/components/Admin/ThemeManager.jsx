import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Save, Loader2, Upload, Palette, Image as ImageIcon, Sparkles, RotateCcw, Video, FileCode2, Crop, Check, X } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import FloatingRichText from './FloatingRichText';

// ─── Video / Image Crop Modal ───────────────────────────────────────────────
function CropModal({ file, aspectRatio, onCrop, onCancel }) {
  const canvasRef   = useRef(null);
  const videoRef    = useRef(null);
  const previewRef  = useRef(null);
  const [ready, setReady]       = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [cropTime, setCropTime] = useState(0);
  const isVideo = file?.type?.startsWith('video/');

  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (isVideo) {
      videoRef.current.src = url;
      videoRef.current.load();
      videoRef.current.onloadeddata = () => setReady(true);
    } else {
      const img = new Image();
      img.onload = () => {
        setReady(true);
        const canvas = canvasRef.current;
        const [w, h] = aspectRatio === '16:9' ? [1280, 720] : aspectRatio === '4:3' ? [800, 600] : [800, 800];
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        const scale = Math.max(w / img.width, h / img.height);
        const sw = w / scale, sh = h / scale;
        const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      };
      img.src = url;
    }
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const captureFrame = () => {
    if (!isVideo) {
      // For images: crop and pass the cropped blob
      canvasRef.current.toBlob(blob => onCrop(blob, file.name, null), file.type === 'image/svg+xml' ? 'image/png' : file.type, 0.92);
      return;
    }
    // For VIDEO: pass the ORIGINAL video file directly — never upload a frame blob
    setCapturing(true);
    onCrop(null, file.name, file); // null blob, original file passed as 3rd arg
    setCapturing(false);
  };

  const [ar_w, ar_h] = aspectRatio === '16:9' ? [16, 9] : aspectRatio === '4:3' ? [4, 3] : [1, 1];

  return (
    <div className="fixed inset-0 bg-black/70 z-[200] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Crop className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-slate-800 text-lg">
              {isVideo ? 'Video Preview & Capture Frame' : 'Image Crop Preview'} — {aspectRatio}
            </h3>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-4">
          {/* Preview Area */}
          <div
            className="relative bg-slate-900 rounded-2xl overflow-hidden mx-auto"
            style={{ aspectRatio: `${ar_w}/${ar_h}`, maxHeight: '360px' }}
          >
            {isVideo ? (
              <video
                ref={videoRef}
                controls
                className="w-full h-full object-cover"
                onTimeUpdate={e => setCropTime(e.target.currentTime)}
              />
            ) : (
              <canvas ref={canvasRef} className="w-full h-full object-contain" style={{ imageRendering: 'crisp-edges' }} />
            )}
            {/* Hidden canvas for video frame capture */}
            {isVideo && <canvas ref={canvasRef} className="hidden" />}
          </div>

          {isVideo && (
            <p className="text-xs text-slate-500 text-center">
              Seek to the frame you want as the <strong>poster thumbnail</strong>, then click Capture Frame below.
              The full video will still play as background.
            </p>
          )}

          <div className="flex gap-3 justify-end">
            <button onClick={onCancel} className="px-5 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
              Cancel
            </button>
            <button
              onClick={captureFrame}
              disabled={!ready || capturing}
              className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-xl transition-colors disabled:opacity-50"
            >
              {capturing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {isVideo ? 'Use This Video' : 'Crop & Use Image'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main ThemeManager ──────────────────────────────────────────────────────
export default function ThemeManager() {
  const { theme, setTheme } = useTheme();

  const [formData, setFormData] = useState({
    primaryColor: '#6C3BFF',
    secondaryColor: '#1A73E8',
    accentColor: '#00D4FF',
    bgType: 'gradient',
    bgValue: 'linear-gradient(to top right, #FAF5FF, #FFFFFF, #F3E8FF)'
  });

  const [saving, setSaving]       = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast]         = useState(null);
  const [cropFile, setCropFile]   = useState(null);
  const [cropField, setCropField] = useState(null);
  const [cropAspect, setCropAspect] = useState('16:9');
  const [videoAspect, setVideoAspect] = useState('16:9');

  useEffect(() => { if (theme) setFormData(theme); }, [theme]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Upload a Blob/File to API and get back URL (with detailed error)
  const uploadToAPIWithError = async (file) => {
    const form = new FormData();
    form.append('image', file);
    setUploading(true);
    try {
      const res  = await fetch('/api/upload_image.php', { method: 'POST', body: form });
      const data = await res.json();
      setUploading(false);
      if (data.status === 'success') return { url: data.url };
      return { url: null, error: data.message || 'Server error' };
    } catch (err) {
      setUploading(false);
      return { url: null, error: 'Network error — check PHP server' };
    }
  };

  // Legacy wrapper (used by SVG / image paths)
  const uploadToAPI = async (file) => {
    const result = await uploadToAPIWithError(file);
    return result.url;
  };

  // Main upload handler — triggers crop modal first for images/videos
  const handleFileSelect = (e, field = 'bgValue', aspect = '16:9') => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';  // reset so same file can be re-selected

    const ext = file.name.split('.').pop().toLowerCase();

    // SVG — no crop needed, upload directly
    if (ext === 'svg') {
      uploadToAPI(file).then(url => {
        if (url) {
          if (field === 'bgValue') {
            setFormData(f => ({ ...f, bgType: 'svg', bgValue: url }));
          } else {
            setFormData(f => ({ ...f, [field]: url }));
          }
          showToast('SVG uploaded!');
        } else {
          showToast('Upload failed', 'error');
        }
      });
      return;
    }

    // For images and videos — show crop/preview modal
    setCropField(field);
    setCropAspect(aspect);
    setCropFile(file);
  };

  // After crop confirm
  // blob = cropped image blob (for images), or null (for videos where originalFile is passed)
  const handleCropConfirm = async (blob, name, originalFile) => {
    setCropFile(null);

    let fileToUpload;
    if (originalFile) {
      // VIDEO: upload the original video file as-is
      fileToUpload = originalFile;
    } else {
      // IMAGE: upload the cropped canvas blob
      fileToUpload = new File([blob], name, { type: blob.type });
    }

    const result = await uploadToAPIWithError(fileToUpload);
    if (result.url) {
      if (cropField === 'bgValue') {
        setFormData(f => ({ ...f, bgValue: result.url }));
      } else {
        setFormData(f => ({ ...f, [cropField]: result.url }));
      }
      showToast(originalFile ? 'Video uploaded! ✓' : 'Image uploaded! ✓');
    } else {
      showToast(`Upload failed — ${result.error || 'check file size (max ~15MB)'}`, 'error');
    }
  };

  const handleUploadParticle = (e, field) => handleFileSelect(e, field, '1:1');

  const handleSave = () => {
    setSaving(true);
    fetch('/api/theme_settings.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme_data: formData })
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          showToast('Theme saved!');
          setTheme(formData);
        } else {
          showToast(data.message || 'Error saving', 'error');
        }
        setSaving(false);
      })
      .catch(() => { showToast('Connection error', 'error'); setSaving(false); });
  };

  const handleReset = () => {
    setFormData({
      primaryColor: '#6C3BFF', secondaryColor: '#1A73E8', accentColor: '#00D4FF',
      bgType: 'gradient', bgValue: 'linear-gradient(to top right, #FAF5FF, #FFFFFF, #F3E8FF)',
      floatingImageCapsule: '', floatingImageDna: '', floatingSizeCapsule: 64, floatingSizeDna: 64
    });
    showToast('Reset to defaults. Click Apply to save.');
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-fade-in">

      {/* Crop Modal */}
      {cropFile && (
        <CropModal
          file={cropFile}
          aspectRatio={cropAspect}
          onCrop={handleCropConfirm}
          onCancel={() => setCropFile(null)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-poppins">Global Theme Settings</h1>
          <p className="text-slate-500 mt-1">Customize colors and backgrounds across the entire website.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleReset} disabled={saving}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50">
            <RotateCcw className="w-5 h-5" /> Reset to Original
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/25 transition-all active:scale-95 disabled:opacity-50">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {saving ? 'Saving...' : 'Apply Theme'}
          </button>
        </div>
      </div>

      {toast && (
        <div className={`p-4 rounded-xl border ${toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'} flex items-center gap-3`}>
          <div className={`w-2 h-2 rounded-full ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          <p className="font-semibold text-sm">{toast.msg}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Colors Panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><Palette className="w-5 h-5" /></div>
            <h2 className="text-lg font-bold text-slate-800">Brand Colors</h2>
          </div>
          <div className="space-y-4">
            <ColorPicker label="Primary Color" value={formData.primaryColor} onChange={v => setFormData({ ...formData, primaryColor: v })}
              desc="Main brand color used for buttons, headers, and highlights."
              preview={<div className="px-4 py-1.5 rounded-lg text-white text-xs font-bold" style={{ backgroundColor: formData.primaryColor }}>Primary Button</div>} />
            <ColorPicker label="Secondary Color" value={formData.secondaryColor} onChange={v => setFormData({ ...formData, secondaryColor: v })}
              desc="Secondary color used for gradients and accents."
              preview={<div className="px-4 py-1.5 rounded-lg text-white text-xs font-bold" style={{ backgroundImage: `linear-gradient(to right, ${formData.primaryColor}, ${formData.secondaryColor})` }}>Gradient Button</div>} />
            <ColorPicker label="Accent Color" value={formData.accentColor} onChange={v => setFormData({ ...formData, accentColor: v })}
              desc="Electric bright color for special badges or tags."
              preview={<div className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ backgroundColor: `${formData.accentColor}20`, color: formData.accentColor }}><Sparkles className="w-3 h-3" />Accent Badge</div>} />
          </div>
        </div>

        {/* Background Panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><Sparkles className="w-5 h-5" /></div>
            <h2 className="text-lg font-bold text-slate-800">Website Background</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Background Type</label>
              <div className="grid grid-cols-5 gap-1.5">
                <BgTypeButton active={formData.bgType === 'solid'}    onClick={() => setFormData({ ...formData, bgType: 'solid',    bgValue: '#F8FAFC' })} icon={Palette}    label="Solid" />
                <BgTypeButton active={formData.bgType === 'gradient'} onClick={() => setFormData({ ...formData, bgType: 'gradient', bgValue: 'linear-gradient(to right, #6C3BFF, #1A73E8)' })} icon={Sparkles} label="Gradient" />
                <BgTypeButton active={formData.bgType === 'image'}    onClick={() => setFormData({ ...formData, bgType: 'image',    bgValue: '' })} icon={ImageIcon} label="Image" />
                <BgTypeButton active={formData.bgType === 'svg'}      onClick={() => setFormData({ ...formData, bgType: 'svg',      bgValue: '' })} icon={FileCode2} label="SVG" />
                <BgTypeButton active={formData.bgType === 'video'}    onClick={() => setFormData({ ...formData, bgType: 'video',    bgValue: '' })} icon={Video}     label="Video" />
              </div>
            </div>

            <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              {/* SOLID */}
              {formData.bgType === 'solid' && (
                <ColorPicker label="Background Color" value={formData.bgValue} onChange={v => setFormData({ ...formData, bgValue: v })} desc="A solid hex color (e.g., #F8FAFC)." />
              )}

              {/* GRADIENT */}
              {formData.bgType === 'gradient' && (
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Gradient CSS</label>
                  <FloatingRichText isTextarea={true} value={formData.bgValue} onChange={e => setFormData({ ...formData, bgValue: e.target.value })}
                    className="w-full p-3 border border-slate-300 rounded-lg text-sm font-mono" rows={3}
                    placeholder="linear-gradient(to top right, #0f172a, #1e1b4b)" />
                  <p className="text-xs text-slate-500">Paste standard CSS gradient code.</p>
                </div>
              )}

              {/* IMAGE */}
              {formData.bgType === 'image' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-slate-700">Upload Background Image</label>
                    <select
                      className="text-xs border border-slate-300 rounded-lg px-2 py-1 text-slate-600 font-semibold"
                      value={cropAspect} onChange={e => setCropAspect(e.target.value)}
                    >
                      <option value="16:9">Crop 16:9 (Widescreen)</option>
                      <option value="4:3">Crop 4:3</option>
                      <option value="1:1">Crop 1:1 (Square)</option>
                      <option value="none">No Crop</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input type="text" value={formData.bgValue} onChange={e => setFormData({ ...formData, bgValue: e.target.value })}
                      placeholder="data:image/... or URL" className="flex-1 p-2 border border-slate-300 rounded-lg text-sm" />
                    <label className={`flex items-center justify-center gap-2 bg-slate-800 text-white px-4 rounded-lg cursor-pointer hover:bg-slate-700 transition-colors ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      <span>Upload</span>
                      <input type="file" accept="image/*,.svg" className="hidden" onChange={e => handleFileSelect(e, 'bgValue', cropAspect)} />
                    </label>
                  </div>
                  {formData.bgValue && (
                    <div className="h-32 rounded-lg border border-slate-300 overflow-hidden bg-slate-200 relative">
                      <img src={formData.bgValue} alt="Background Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <p className="text-xs text-slate-500">Supports JPG, PNG, WebP. Image will be cropped to selected ratio.</p>
                </div>
              )}

              {/* SVG */}
              {formData.bgType === 'svg' && (
                <div className="space-y-4">
                  <label className="text-sm font-bold text-slate-700">Upload SVG Background</label>
                  <div className="flex gap-2">
                    <input type="text" value={formData.bgValue} onChange={e => setFormData({ ...formData, bgValue: e.target.value })}
                      placeholder="data:image/svg+xml;base64,..." className="flex-1 p-2 border border-slate-300 rounded-lg text-sm font-mono text-xs" />
                    <label className={`flex items-center justify-center gap-2 bg-slate-800 text-white px-4 rounded-lg cursor-pointer hover:bg-slate-700 transition-colors ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      <span>Upload SVG</span>
                      <input type="file" accept=".svg,image/svg+xml" className="hidden" onChange={e => handleFileSelect(e, 'bgValue', 'none')} />
                    </label>
                  </div>
                  {formData.bgValue && (
                    <div className="h-32 rounded-lg border border-slate-300 overflow-hidden bg-slate-100 relative flex items-center justify-center">
                      <img src={formData.bgValue} alt="SVG Preview" className="max-h-full max-w-full object-contain" />
                      <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur-sm text-xs font-bold text-slate-600 px-2 py-1 rounded-lg border">SVG</div>
                    </div>
                  )}
                  <p className="text-xs text-slate-500">Upload an SVG file — perfect for patterns, geometric art, and illustrations. Will tile/cover the background.</p>
                </div>
              )}

              {/* VIDEO */}
              {formData.bgType === 'video' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-slate-700">Background Video</label>
                    <select
                      className="text-xs border border-slate-300 rounded-lg px-2 py-1 text-slate-600 font-semibold"
                      value={videoAspect} onChange={e => setVideoAspect(e.target.value)}
                    >
                      <option value="16:9">16:9 Widescreen (Recommended)</option>
                      <option value="9:16">9:16 Portrait</option>
                      <option value="4:3">4:3 Standard</option>
                    </select>
                  </div>

                  {/* Path / URL input — editable so admin can type path directly */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">📂 Video Path or URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.bgValue?.startsWith('data:video') ? '' : (formData.bgValue || '')}
                        onChange={e => setFormData(f => ({ ...f, bgValue: e.target.value }))}
                        placeholder="e.g. /uploads/video_abc123.mp4 or https://..."
                        className="flex-1 p-2 border border-slate-300 rounded-lg text-sm font-mono"
                      />
                      {formData.bgValue && (
                        <button onClick={() => setFormData(f => ({ ...f, bgValue: '' }))}
                          className="px-3 bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-100 transition-colors font-bold text-sm border border-rose-200">
                          Clear
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">Paste the server video path directly, or use Upload below to upload a file.</p>
                  </div>

                  {/* Upload button */}
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700 font-medium">
                    💡 Keep file under <strong>15 MB</strong>. MP4 (H.264) recommended.
                  </div>
                  <label className={`flex items-center justify-center gap-2 w-full py-2.5 bg-slate-800 text-white rounded-xl cursor-pointer hover:bg-slate-700 transition-colors font-semibold text-sm ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploading ? 'Uploading...' : 'Upload Video File (MP4 / WebM)'}</span>
                    <input type="file" accept="video/mp4,video/webm,video/ogg" className="hidden"
                      onChange={e => {
                        const file = e.target.files[0];
                        if (!file) return;
                        e.target.value = '';
                        setCropField('bgValue');
                        setCropAspect(videoAspect);
                        setCropFile(file);
                      }}
                    />
                  </label>

                  {/* Video preview — works for file URLs, paths, and base64 */}
                  {formData.bgValue && formData.bgValue !== '__video__' && (
                    <div className="rounded-xl border border-slate-300 overflow-hidden bg-slate-900 relative" style={{aspectRatio: videoAspect.replace(':', '/')}}>
                      <video src={formData.bgValue} muted loop autoPlay playsInline className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2 bg-black/50 text-white text-xs font-bold px-2 py-1 rounded-lg">{videoAspect}</div>
                      {!formData.bgValue.startsWith('data:') && (
                        <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded-lg truncate max-w-[200px]">{formData.bgValue}</div>
                      )}
                    </div>
                  )}
                  {formData.bgValue === '__video__' && (
                    <div className="h-16 rounded-lg border border-emerald-200 bg-emerald-50 flex items-center justify-center">
                      <span className="text-emerald-600 font-semibold text-sm">✓ Video saved in database</span>
                    </div>
                  )}
                  <p className="text-xs text-slate-500">Video loops silently as the website background. Use compressed MP4 for fastest load.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Particles Panel */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><ImageIcon className="w-5 h-5" /></div>
          <h2 className="text-lg font-bold text-slate-800">Floating Background Particles</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <ParticleUploader label="Custom Capsule Image" field="floatingImageCapsule" sizeField="floatingSizeCapsule"
            formData={formData} setFormData={setFormData} uploading={uploading} onSelect={handleUploadParticle}
            hint="Replaces the floating pill icon. PNG/SVG with transparent background recommended." />
          <ParticleUploader label="Custom DNA Image" field="floatingImageDna" sizeField="floatingSizeDna"
            formData={formData} setFormData={setFormData} uploading={uploading} onSelect={handleUploadParticle}
            hint="Replaces the floating DNA icon. PNG/SVG with transparent background recommended." />
        </div>
      </div>
    </div>
  );
}

// ─── Particle Uploader Sub-component ─────────────────────────────────────────
function ParticleUploader({ label, field, sizeField, formData, setFormData, uploading, onSelect, hint }) {
  return (
    <div className="space-y-4">
      <label className="text-sm font-bold text-slate-700">{label}</label>
      <div className="flex gap-2">
        <input type="text" value={formData[field] || ''} onChange={e => setFormData({ ...formData, [field]: e.target.value })}
          placeholder="Leave empty for default SVG" className="flex-1 p-2 border border-slate-300 rounded-lg text-sm" />
        <label className={`flex items-center justify-center gap-2 bg-slate-800 text-white px-4 rounded-lg cursor-pointer hover:bg-slate-700 transition-colors ${uploading ? 'opacity-50' : ''}`}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>Upload</span>
          <input type="file" accept="image/*,.svg" className="hidden" onChange={e => onSelect(e, field)} />
        </label>
        <button onClick={() => setFormData({ ...formData, [field]: '' })}
          className="px-4 bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-100 transition-colors font-bold text-sm">
          Clear
        </button>
      </div>
      {formData[field] && (
        <div className="space-y-3">
          <div className="h-24 w-24 rounded-lg border border-slate-300 overflow-hidden bg-slate-200">
            <img src={formData[field]} alt="Preview" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-700">Image Size</label>
              <span className="text-xs text-slate-500 font-mono">{formData[sizeField] || 64}px</span>
            </div>
            <input type="range" min="32" max="200" value={formData[sizeField] || 64}
              onChange={e => setFormData({ ...formData, [sizeField]: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary" />
          </div>
        </div>
      )}
      <p className="text-xs text-slate-500">{hint}</p>
    </div>
  );
}

// ─── Color Picker ─────────────────────────────────────────────────────────────
const ColorPicker = ({ label, value, onChange, desc, preview }) => (
  <div>
    <div className="flex items-center justify-between mb-1">
      <label className="flex items-center text-sm font-bold text-slate-700">
        {label}
        <span className="ml-2 text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded uppercase">{value}</span>
      </label>
      {preview && <div>{preview}</div>}
    </div>
    <div className="flex gap-3 items-center">
      <div className="relative w-10 h-10 rounded-lg overflow-hidden border-2 border-slate-200 shadow-sm shrink-0 cursor-pointer hover:scale-105 transition-transform">
        <input type="color" value={value} onChange={e => onChange(e.target.value)} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" />
      </div>
      <input type="text" value={value} onChange={e => onChange(e.target.value)}
        className="flex-1 p-2 border border-slate-300 rounded-lg text-sm font-mono uppercase focus:border-primary outline-none" />
    </div>
    {desc && <p className="text-xs text-slate-500 mt-1.5">{desc}</p>}
  </div>
);

// ─── BgType Button ────────────────────────────────────────────────────────────
const BgTypeButton = ({ active, onClick, icon: Icon, label }) => (
  <button onClick={onClick}
    className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-lg border-2 transition-all ${
      active ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 bg-white text-slate-500 hover:border-primary/30 hover:bg-slate-50'
    }`}>
    <Icon className="w-4 h-4" />
    <span className="text-[9px] font-bold uppercase tracking-wider">{label}</span>
  </button>
);
