import React, { useState, useRef, useCallback } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { X, Upload, Check, RefreshCw, Crop } from 'lucide-react';

// ─── Helper: Convert canvas crop to WebP blob ─────────────────────────────────
function getCroppedImageBlob(image, crop, quality = 0.88) {
  const canvas = document.createElement('canvas');
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;

  canvas.width = Math.round(crop.width * scaleX);
  canvas.height = Math.round(crop.height * scaleY);

  const ctx = canvas.getContext('2d');
  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/webp', quality);
  });
}

// ─── Upload a blob to the server ──────────────────────────────────────────────
async function uploadBlob(blob, originalName) {
  const formData = new FormData();
  const fileName = (originalName || 'image').replace(/\.[^.]+$/, '') + '.webp';
  formData.append('file', blob, fileName);
  formData.append('category', 'page_image');
  const res = await fetch('/api/upload.php', { method: 'POST', body: formData });
  const data = await res.json();
  if (data.status === 'success') return data.file_path;
  throw new Error(data.message || 'Upload failed');
}

// ─── Aspect ratio presets ────────────────────────────────────────────────────
const ASPECT_PRESETS = [
  { label: 'Free', value: undefined },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:4 Portrait', value: 3 / 4 },
];

// ─── Main Component ───────────────────────────────────────────────────────────
/**
 * ImageCropUploader - Drop-in image upload with manual crop & auto WebP conversion.
 *
 * Props:
 *   onUploadComplete(url: string) - Called with the final server URL after crop + upload.
 *   onClose() - Called when the modal is dismissed.
 *   currentImage(string) - Optional existing image URL to show as preview.
 *   label(string) - Button label.
 */
export default function ImageCropUploader({ onUploadComplete, onClose, currentImage, label = 'Upload Image' }) {
  const [src, setSrc] = useState(null); // raw data URL of selected file
  const [originalName, setOriginalName] = useState('image');
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const [aspect, setAspect] = useState(undefined); // free by default
  const [uploading, setUploading] = useState(false);
  const [step, setStep] = useState('select'); // 'select' | 'crop' | 'done'

  const imgRef = useRef(null);
  const fileInputRef = useRef(null);

  // When file is selected, load it as a data URL
  const onFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOriginalName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setSrc(reader.result);
      setStep('crop');
    };
    reader.readAsDataURL(file);
  };

  // When image loads in the cropper, set a default centered crop
  const onImageLoad = useCallback((e) => {
    const { width, height } = e.currentTarget;
    const initial = centerCrop(
      makeAspectCrop({ unit: '%', width: 80 }, aspect || width / height, width, height),
      width,
      height
    );
    setCrop(initial);
  }, [aspect]);

  // Crop & convert to WebP, then upload
  const handleCropAndUpload = async () => {
    if (!imgRef.current || !completedCrop) return;
    setUploading(true);
    try {
      const blob = await getCroppedImageBlob(imgRef.current, completedCrop);
      const url = await uploadBlob(blob, originalName);
      setStep('done');
      onUploadComplete(url);
    } catch (err) {
      alert('Upload failed: ' + err.message);
    }
    setUploading(false);
  };

  // Skip crop, convert original to WebP and upload
  const handleUploadFull = async () => {
    if (!imgRef.current) return;
    setUploading(true);
    try {
      // Convert full image to webp via canvas
      const canvas = document.createElement('canvas');
      canvas.width = imgRef.current.naturalWidth;
      canvas.height = imgRef.current.naturalHeight;
      canvas.getContext('2d').drawImage(imgRef.current, 0, 0);
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', 0.88));
      const url = await uploadBlob(blob, originalName);
      setStep('done');
      onUploadComplete(url);
    } catch (err) {
      alert('Upload failed: ' + err.message);
    }
    setUploading(false);
  };

  // Change aspect and reset crop
  const handleAspectChange = (newAspect) => {
    setAspect(newAspect);
    if (imgRef.current) {
      const { width, height } = imgRef.current;
      const newCrop = centerCrop(
        makeAspectCrop({ unit: '%', width: 80 }, newAspect || width / height, width, height),
        width,
        height
      );
      setCrop(newCrop);
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Crop className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="font-extrabold text-sm text-slate-900">Image Uploader</p>
              <p className="text-[11px] text-slate-400">Crop & auto-convert to WebP</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {step === 'select' && (
            <div className="space-y-4">
              {/* Existing image preview */}
              {currentImage && (
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2">Current Image</p>
                  <img src={currentImage} alt="current" className="max-h-48 mx-auto rounded-xl object-contain border border-slate-100" />
                </div>
              )}
              {/* Drop zone */}
              <label className="flex flex-col items-center justify-center gap-4 p-10 border-2 border-dashed border-indigo-200 rounded-2xl cursor-pointer hover:bg-indigo-50/40 transition-colors">
                <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center">
                  <Upload className="w-8 h-8 text-indigo-500" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-slate-800">Click to select image</p>
                  <p className="text-xs text-slate-400 mt-1">JPG, PNG, WEBP — Will be converted to WebP automatically</p>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileSelect} />
              </label>
            </div>
          )}

          {step === 'crop' && src && (
            <div className="space-y-4">
              {/* Aspect ratio selector */}
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-bold text-slate-500 self-center mr-1">Aspect:</span>
                {ASPECT_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => handleAspectChange(p.value)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border ${
                      aspect === p.value
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Cropper */}
              <div className="flex justify-center bg-slate-900 rounded-2xl overflow-hidden p-2">
                <ReactCrop
                  crop={crop}
                  onChange={(c) => setCrop(c)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={aspect}
                  minWidth={40}
                  minHeight={40}
                  keepSelection
                >
                  <img
                    ref={imgRef}
                    src={src}
                    alt="crop preview"
                    onLoad={onImageLoad}
                    style={{ maxHeight: '50vh', maxWidth: '100%', display: 'block' }}
                  />
                </ReactCrop>
              </div>
              <p className="text-[11px] text-slate-400 text-center">Drag the handles to position the crop. Drag from inside to move.</p>
            </div>
          )}

          {step === 'done' && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                <Check className="w-8 h-8 text-emerald-600" />
              </div>
              <p className="font-bold text-slate-800">Uploaded Successfully!</p>
              <p className="text-xs text-slate-400">Image cropped & converted to WebP</p>
              <button onClick={onClose} className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700">
                Done
              </button>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {step === 'crop' && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              onClick={() => { setSrc(null); setStep('select'); }}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl hover:bg-slate-50"
            >
              ← Choose different
            </button>
            <div className="flex gap-2">
              <button
                onClick={handleUploadFull}
                disabled={uploading}
                className="px-4 py-2 text-xs font-bold text-indigo-600 border border-indigo-200 rounded-xl hover:bg-indigo-50 disabled:opacity-50"
              >
                Upload Full (no crop)
              </button>
              <button
                onClick={handleCropAndUpload}
                disabled={uploading || !completedCrop?.width}
                className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 disabled:opacity-50"
              >
                {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Crop className="w-3.5 h-3.5" />}
                {uploading ? 'Uploading...' : 'Crop & Upload'}
              </button>
            </div>
          </div>
        )}
        {step === 'select' && currentImage && (
          <div className="px-6 py-4 border-t border-slate-100 flex justify-end">
            <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800">
              Keep existing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}