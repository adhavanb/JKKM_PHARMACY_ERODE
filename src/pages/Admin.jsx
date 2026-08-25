import React, { useState, useEffect } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import AdminLayout from '../components/Admin/AdminLayout';
import AdminDashboardView from '../components/Admin/AdminDashboardView';
import HomeManagement from '../components/Admin/HomeManagement';
import SectionItemsManager from '../components/Admin/SectionItemsManager';
import AcademicCalendarManager from '../components/Admin/AcademicCalendarManager';
import IICManager from '../components/Admin/IICManager';
import IQACManager from '../components/Admin/IQACManager';
import CommitteesManager from '../components/Admin/CommitteesManager';
import HealthFacilitiesManager from '../components/Admin/HealthFacilitiesManager';
import LibraryManager from '../components/Admin/LibraryManager';
import InfrastructureManager from '../components/Admin/InfrastructureManager';
import AdmissionManager from '../components/Admin/AdmissionManager';
import StudyInIndiaManager from '../components/Admin/StudyInIndiaManager';
import AdmissionEnquiriesManager from '../components/Admin/AdmissionEnquiriesManager';
import NewsManager from '../components/Admin/NewsManager';
import ContactManager from '../components/Admin/ContactManager';
import AdminUsersManager from '../components/Admin/AdminUsersManager';
import MenuManager from '../components/Admin/MenuManager';
import PageBuilderManager from '../components/Admin/PageBuilderManager';
import ThemeManager from '../components/Admin/ThemeManager';
import SiteSettingsManager from '../components/Admin/SiteSettingsManager';
import BugReportsManager from '../components/Admin/BugReportsManager';
import FloatingRichText from '../components/Admin/FloatingRichText';
import ImageCropUploader from '../components/Admin/ImageCropUploader';
import {
  Users,
  Newspaper,
  Image,
  MessageSquare,
  ShieldCheck,
  Home,
  Plus,
  Trash2,
  Building2,
  UserCheck,
  Search,
  Upload,
  X,
  FileText,
  Save,
  CheckCircle2,
  RefreshCw,
  Edit,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

// Reusable Page Content Editor for Informational Sections (With Full Content & Image Management)
function PageContentEditor({ activeTab, tabLabel, pageKey, sectionKey, fields }) {
  const hasField = (key) => !fields || fields.some(f => (typeof f === 'string' ? f : f.key) === key);
  const getLabel = (key, defaultLabel) => {
    if (!fields) return defaultLabel;
    const field = fields.find(f => (typeof f === 'string' ? f : f.key) === key);
    return field && field.label ? field.label : defaultLabel;
  };
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [personName, setPersonName] = useState('');
  const [designation, setDesignation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [buttonText, setButtonText] = useState('');
  const [buttonLink, setButtonLink] = useState('');
  const [content, setContent] = useState('');
  const [secondaryContent, setSecondaryContent] = useState('');

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [showCropper, setShowCropper] = useState(false);

  useEffect(() => {
    setLoading(true);
    setSaveSuccess(false);
    setSaveError('');
    fetch(`/api/content.php?page_key=${pageKey}&section_key=${sectionKey}`)
      .then((res) => res.json())
      .then((resData) => {
        setLoading(false);
        if (resData.status === 'success' && resData.data) {
          setTitle(resData.data.title || tabLabel);
          setSubtitle(resData.data.subtitle || '');
          setPersonName(resData.data.person_name || '');
          setDesignation(resData.data.designation || '');
          setImageUrl(resData.data.image_url || '');
          setButtonText(resData.data.button_text || '');
          setButtonLink(resData.data.button_link || '');
          setContent(resData.data.content_text || '');
          setSecondaryContent(resData.data.secondary_content || '');
        } else {
          setTitle(tabLabel);
          setSubtitle('');
          setPersonName('');
          setDesignation('');
          setImageUrl('');
          setButtonText('');
          setButtonLink('');
          setContent('');
          setSecondaryContent('');
        }
      })
      .catch((err) => {
        setLoading(false);
        setSaveError('Failed to connect to backend database server.');
        setTitle(tabLabel);
      });
  }, [pageKey, sectionKey, tabLabel]);

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setSaveError('Invalid image format. Supported formats: JPG, PNG, WEBP, GIF');
      return;
    }

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setSaveError('Image file size exceeds 10MB limit.');
      return;
    }

    setUploadingImage(true);
    setSaveError('');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'page_image');

    fetch('/api/upload.php', {
      method: 'POST',
      body: formData
    })
      .then((res) => res.json())
      .then((data) => {
        setUploadingImage(false);
        if (data.status === 'success') {
          setImageUrl(data.file_path);
          setSaveSuccess(true);
          setTimeout(() => setSaveSuccess(false), 3000);
        } else {
          setSaveError(`Image upload failed: ${data.message}`);
        }
      })
      .catch(() => {
        setUploadingImage(false);
        setSaveError('Image upload failed: Connection error');
      });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaveSuccess(false);
    setSaveError('');
    fetch('/api/content.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        page_key: pageKey,
        section_key: sectionKey,
        title: title,
        subtitle: subtitle,
        person_name: personName,
        designation: designation,
        image_url: imageUrl,
        button_text: buttonText,
        button_link: buttonLink,
        content_text: content,
        secondary_content: secondaryContent
      })
    })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success') {
          setSaveSuccess(true);
          setTimeout(() => setSaveSuccess(false), 4000);
        } else {
          setSaveError(`Save failed: ${resData.message || 'Error updating MySQL database'}`);
        }
      })
      .catch((err) => {
        console.error('Save failed:', err);
        setSaveError('Save failed: Network error or invalid response from server.');
      });
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
            <span>{pageKey.toUpperCase()}</span>
            <span>/</span>
            <span className="text-indigo-600 font-bold">{sectionKey}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {tabLabel} Management
          </h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Edit full content, leader details, profile photo, and text displayed on the public website for <code className="text-indigo-600 font-semibold">{tabLabel}</code>.
          </p>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Changes saved to MySQL database successfully! Public website updated live.</span>
        </div>
      )}

      {saveError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
          <X className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        
        {/* IMAGE MANAGEMENT SECTION */}
        {hasField('image_url') && (
        <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-4">
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
            {getLabel('image_url', 'Profile / Section Image')}
          </label>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* CURRENT IMAGE PREVIEW */}
            <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-slate-200 bg-white shadow-sm shrink-0 flex flex-col items-center justify-center relative">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Section Content Image"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = "/assets/images/profile_placeholder.jpg";
                  }}
                />
              ) : (
                <div className="text-center p-2">
                  <Image className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                  <span className="text-[10px] font-bold text-slate-400 block">No Image</span>
                </div>
              )}
            </div>

             {/* ACTION CONTROLS */}
             <div className="space-y-3 w-full">
               <div className="flex flex-wrap items-center gap-3">
                 <button
                   type="button"
                   onClick={() => setShowCropper(true)}
                   className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer inline-flex items-center gap-2"
                 >
                   <Upload className="w-3.5 h-3.5" />
                   <span>Upload & Crop Image</span>
                 </button>
 
                 {imageUrl && (
                   <button
                     type="button"
                     onClick={() => setImageUrl('')}
                     className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5"
                   >
                     <Trash2 className="w-3.5 h-3.5" /> Clear Image Reference
                   </button>
                 )}
               </div>
               
               <input
                 type="text"
                 value={imageUrl.startsWith('data:') ? `[Base64 Uploaded Image - ${imageUrl.substring(0, 30)}...]` : imageUrl}
                 onChange={(e) => {
                   if (!e.target.value.startsWith('[Base64')) {
                     setImageUrl(e.target.value);
                   }
                 }}
                 disabled={imageUrl.startsWith('data:')}
                 placeholder="or paste image URL..."
                 className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all disabled:opacity-75 disabled:cursor-not-allowed"
               />
 
               <p className="text-[11px] text-slate-500 leading-snug">
                 Supported formats: JPG, PNG, WEBP, GIF. Uploading a new image allows manual crop focusing and converts it to WebP.
               </p>
             </div>
           </div>
           {showCropper && (
             <ImageCropUploader
               currentImage={imageUrl}
               onUploadComplete={(url) => {
                 setImageUrl(url);
                 setShowCropper(false);
               }}
               onClose={() => setShowCropper(false)}
             />
           )}
         </div>
         )}

        {/* LEADER / PERSON DETAILS GRID */}
        {(hasField('person_name') || hasField('designation')) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {hasField('person_name') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              {getLabel('person_name', 'Person / Leader Name')}
            </label>
            <input type="text"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="e.g. Dr. J.K.K. Munirajah M.Tech., Bolton (D.Lit)"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
            />
          </div>
          )}

          {hasField('designation') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              {getLabel('designation', 'Designation / Role')}
            </label>
            <input type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Founder & Visionary"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
            />
          </div>
          )}
        </div>
        )}

        {/* TITLE & SUBTITLE GRID */}
        {(hasField('title') || hasField('subtitle')) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {hasField('title') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              {getLabel('title', 'Section Title')}
            </label>
            <input type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Section Title"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
              required
            />
          </div>
          )}

          {hasField('subtitle') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              {getLabel('subtitle', 'Subtitle / Tagline')}
            </label>
            <input type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Subtitle"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
            />
          </div>
          )}
        </div>
        )}

        {/* BUTTON ACTION LINK (IF PRESENT) */}
        {(hasField('button_text') || hasField('button_link')) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {hasField('button_text') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              {getLabel('button_text', 'Action Button Text (Optional)')}
            </label>
            <input type="text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="e.g. Apply Now"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
            />
          </div>
          )}

          {hasField('button_link') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              {getLabel('button_link', 'Action Button Link / URL (Optional)')}
            </label>
            <div className="flex gap-2">
              <input type="text"
                value={buttonLink}
                onChange={(e) => setButtonLink(e.target.value)}
                placeholder="e.g. /admission or upload PDF"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
              />
              <label className="shrink-0 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer inline-flex items-center gap-2">
                <RefreshCw className={`w-3.5 h-3.5 ${uploadingImage ? 'animate-spin' : ''}`} />
                <span>Upload PDF</span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    setUploadingImage(true);
                    try {
                      const formData = new FormData();
                      formData.append('file', file);
                      const res = await fetch('/api/upload.php', { method: 'POST', body: formData });
                      const data = await res.json();
                      if (data.status === 'success') {
                        setButtonLink(data.url);
                      } else {
                        setSaveError(data.message || 'Upload failed');
                      }
                    } catch (err) {
                      setSaveError('Upload failed: Network error');
                    }
                    setUploadingImage(false);
                  }}
                  className="hidden"
                  disabled={uploadingImage}
                />
              </label>
            </div>
          </div>
          )}
        </div>
        )}

        {/* BODY CONTENT TEXTAREA */}
        {hasField('content_text') && (
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            {getLabel('content_text', 'Body Content (Text / Details)')}
          </label>
          <FloatingRichText isTextarea={true}
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter section content details..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all font-mono"
            required
          />

          {/* Context-aware formatting hints for Home sections */}
          {sectionKey === 'home-stats' && (
            <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
              <strong>Format (one stat per line):</strong><br />
              <code>2015|Established Year</code><br />
              <code>250+|Acres of Campus</code><br />
              <code>100%|Placement Rate</code><br />
              <code>15+|Research Projects</code>
            </div>
          )}
          {sectionKey === 'home-core-strengths' && (
            <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
              <strong>Format (4 cards, one per line, pipe-separated title|description):</strong><br />
              <code>Well Reputation in Pharmacy Education|The reputation is built on...</code><br />
              <code>Student Success and Outcomes|The success of graduates...</code><br />
              <code>Facilities and Resources|Adequate resources...</code><br />
              <code>Research and Innovation|Encouraging advancements...</code>
            </div>
          )}
          {sectionKey === 'home-about' && (
            <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
              <strong>Format:</strong> Write paragraphs separated by a blank line.<br />
              For <strong>checkmarks</strong>: put them in the <em>Action Button Text</em> field above, separated by <code>|</code> (e.g. <code>Qualified Research Faculty|Modern Laboratories|Best Placement Cell|Spacious Green Campus</code>)
            </div>
          )}
          {sectionKey === 'home-vision' && (
            <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
              <strong>Format (one item per line, prefix with V: for vision, M: for mission):</strong><br />
              <code>V: Providing excellence in Pharmacy education...</code><br />
              <code>M: Providing exemplary, professional education...</code><br />
              <code>M: Cultivating research and leadership qualities...</code>
            </div>
          )}
          {sectionKey === 'home-events' && (
            <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
              <strong>Format (one event per line):</strong><br />
              <code>Aug 01 2026|Event Title Here|01 Aug|08:00 AM - 10:00 AM|Campus Location</code>
            </div>
          )}
          {sectionKey === 'home-news' && (
            <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
              <strong>Format:</strong> Circulars first (one per line), then <code>---</code> separator, then newsletter titles.<br />
              <strong>Circular:</strong> <code>July 28, 2026|Notice Title|Short description|NEW</code><br />
              <code>---</code><br />
              <strong>Newsletter:</strong> <code>Vigil Pharm Newsletter - Volume 1|/news</code><br />
              <em>(Remove |NEW for non-highlighted items)</em>
            </div>
          )}
          {sectionKey === 'home-programs' && (
            <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
              <strong>Format:</strong> First line is the section description (no pipe). Then program lines:<br />
              <code>Pharm.D|6 Years</code><br />
              <code>B.Pharm|4 Years</code><br />
              <code>M.Pharm|2 Years</code><br />
              <code>D.Pharm|2 Years</code>
            </div>
          )}
        </div>
        )}

        {hasField('secondary_content') && (
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            {getLabel('secondary_content', 'Additional Content / Content Below Objectives')}
          </label>
          <FloatingRichText isTextarea={true}
            rows={6}
            value={secondaryContent}
            onChange={(e) => setSecondaryContent(e.target.value)}
            placeholder="Enter additional content details..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all font-mono"
          />
        </div>
        )}


        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div className="text-[11px] text-slate-400 font-medium">
            Database Table: <code className="text-slate-600">page_content</code>
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-600/30 hover:opacity-95 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Changes to MySQL
          </button>
        </div>
      </form>
    </div>
  );
}

// Reusable PDF & Document Vault Manager Component
function DocumentVaultManager() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newDoc, setNewDoc] = useState({
    title: '',
    description: '',
    category: 'Syllabus',
    page_key: 'academics',
    section_key: 'academics-syllabus'
  });
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchDocs = () => {
    setLoading(true);
    fetch('/api/documents.php')
      .then((res) => res.json())
      .then((resData) => {
        setLoading(false);
        if (resData.status === 'success') {
          setDocuments(resData.data);
        }
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!newDoc.title || !selectedFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    fetch('/api/upload.php', {
      method: 'POST',
      body: formData
    })
      .then((res) => res.json())
      .then((uploadRes) => {
        if (uploadRes.status === 'success') {
          return fetch('/api/documents.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: newDoc.title,
              description: newDoc.description,
              file_path: uploadRes.file_path,
              original_name: uploadRes.original_name,
              file_type: uploadRes.file_type,
              category: newDoc.category,
              page_key: newDoc.page_key,
              section_key: newDoc.section_key
            })
          });
        } else {
          throw new Error(uploadRes.message || 'File upload failed');
        }
      })
      .then((res) => res.json())
      .then((resData) => {
        setUploading(false);
        if (resData.status === 'success') {
          setShowModal(false);
          setNewDoc({ title: '', description: '', category: 'Syllabus', page_key: 'academics', section_key: 'academics-syllabus' });
          setSelectedFile(null);
          fetchDocs();
        }
      })
      .catch((err) => {
        setUploading(false);
        alert(err.message || 'Error uploading document');
      });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this document record from MySQL?')) {
      fetch(`/api/documents.php?id=${id}&action=delete`, { method: 'POST' })
        .then(() => fetchDocs())
        .catch(() => {});
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            PDF & Document Vault Management
          </h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Central repository to view, upload, replace, and manage all downloadable PDFs (Syllabus, NAAC, NIRF, Prospectus, IQAC MOM, RTI).
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Upload New PDF Document
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="p-5 border border-slate-100 rounded-2xl flex flex-col sm:flex-row items-start justify-between gap-4 hover:border-slate-200 transition-all"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-xs text-slate-900" dangerouslySetInnerHTML={{ __html: doc.title }}></h3>
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100" dangerouslySetInnerHTML={{ __html: doc.category }}>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {(doc.file_type || 'pdf').toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-600" dangerouslySetInnerHTML={{ __html: doc.description }}></p>
              <span className="text-[11px] text-slate-400 block pt-1 font-mono">
                Path: {doc.file_path}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={doc.file_path}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center gap-1 shrink-0"
              >
                <FileText className="w-3.5 h-3.5" /> View/Download
              </a>
              <button
                onClick={() => handleDelete(doc.id)}
                className="px-3 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors flex items-center gap-1 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Upload PDF / Document to Vault</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Document Title</label>
                <input type="text"
                  placeholder="e.g. NAAC SSR Report 2026"
                  value={newDoc.title}
                  onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Description</label>
                <FloatingRichText isTextarea={true}
                  placeholder="Details or year of the document..."
                  value={newDoc.description}
                  onChange={(e) => setNewDoc({ ...newDoc, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs h-16"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
                <select
                  value={newDoc.category}
                  onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="Syllabus">Syllabus</option>
                  <option value="Prospectus">Prospectus</option>
                  <option value="NAAC">NAAC</option>
                  <option value="NIRF">NIRF</option>
                  <option value="IQAC MOM">IQAC MOM</option>
                  <option value="RTI">RTI</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Select File (PDF / DOC)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="w-full text-xs"
                  required
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Save to MySQL'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('home');

  // Dynamic States from PHP / MySQL Database
  const [statsData, setStatsData] = useState({
    facultyCount: 0,
    newsCount: 0,
    galleryCount: 0,
    messagesCount: 0
  });

  const [facultyList, setFacultyList] = useState([]);
  const [selectedFacultyDept, setSelectedFacultyDept] = useState('All');
  const [newsList, setNewsList] = useState([]);
  const [galleryList, setGalleryList] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);

  // Modals state
  const [showFacultyModal, setShowFacultyModal] = useState(false);
  const [newFaculty, setNewFaculty] = useState({ id: null, name: '', role: 'ASSISTANT PROFESSOR', dept: 'Pharmaceutics', qualification: 'M.Pharm.', image_url: '', is_teaching: 1 });
  const [uploadingFacultyImage, setUploadingFacultyImage] = useState(false);
  const [showFacultyCropper, setShowFacultyCropper] = useState(false);
  const [showGalleryCropper, setShowGalleryCropper] = useState(false);

  const [showNewsModal, setShowNewsModal] = useState(false);
  const [newNews, setNewNews] = useState({ title: '', category: 'Event', description: '', date: '' });

  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [newGallery, setNewGallery] = useState({ id: null, title: '', category: 'Laboratories', url: '' });
  const [uploadingGalleryImage, setUploadingGalleryImage] = useState(false);

  // Initial Load: Seed DB and Fetch All Data
  useEffect(() => {
    fetch('/api/seed.php')
      .then((res) => res.json())
      .then(() => refreshAllData())
      .catch(() => refreshAllData());

    fetch('/api/admin_api.php?action=check_auth', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data.logged_in) {
          setLoggedIn(true);
          setCurrentUser(data.user);
          if (data.csrfToken) {
            window.csrfToken = data.csrfToken;
            sessionStorage.setItem('csrf_token', data.csrfToken);
          }
        }
      })
      .catch(() => {});

    // Poll statsData every 15 seconds for real-time notification badges
    const statsInterval = setInterval(() => {
      fetch('/api/admin_api.php?action=dashboard_stats')
        .then((res) => res.json())
        .then((resData) => {
          if (resData.status === 'success') setStatsData(resData.data);
        })
        .catch(() => {});
    }, 15000);

    return () => clearInterval(statsInterval);
  }, []);

  const refreshAllData = () => {
    fetch('/api/admin_api.php?action=dashboard_stats')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success') setStatsData(resData.data);
      })
      .catch(() => {});

    fetch('/api/faculty.php')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success') {
          setFacultyList(
            resData.data.map((f) => ({
              id: f.id,
              name: f.name,
              role: f.designation,
              dept: f.department,
              qualification: f.qualification,
              image_url: f.image_url,
              is_teaching: f.is_teaching
            }))
          );
        }
      })
      .catch(() => {});

    fetch('/api/news.php')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success') setNewsList(resData.data);
      })
      .catch(() => {});

    fetch('/api/gallery.php')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success') setGalleryList(resData.data);
      })
      .catch(() => {});

    fetch('/api/contact.php')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success') setContactMessages(resData.data);
      })
      .catch(() => {});
  };

  const handleLogin = (e) => {
    e.preventDefault();
    fetch('/api/admin_api.php?action=login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    })
      .then((res) => res.json().catch(() => ({ status: 'error', message: 'Invalid server response' })))
      .then((resData) => {
        if (resData.status === 'success') {
          setLoggedIn(true);
          setCurrentUser(resData.user);
          if (resData.csrfToken) {
            window.csrfToken = resData.csrfToken;
            sessionStorage.setItem('csrf_token', resData.csrfToken);
          }
          refreshAllData();
        } else {
          setLoggedIn(false);
          alert(resData.message || 'Login failed');
        }
      })
      .catch(() => {
        setLoggedIn(false);
        alert('Network or server connection failed.');
      });
  };

  const handleLogout = () => {
    fetch('/api/admin_api.php?action=logout', { credentials: 'include' }).catch(() => {});
    setLoggedIn(false);
    setCurrentUser(null);
    window.csrfToken = null;
    sessionStorage.removeItem('csrf_token');
  };

  const handleAddFaculty = (e) => {
    e.preventDefault();
    if (!newFaculty.name) return;

    fetch('/api/faculty.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: newFaculty.id,
        name: newFaculty.name,
        designation: newFaculty.role,
        department: newFaculty.dept,
        qualification: newFaculty.qualification,
        image_url: newFaculty.image_url,
        is_teaching: newFaculty.is_teaching
      })
    })
      .then((res) => res.json())
      .then(() => {
        refreshAllData();
        setNewFaculty({ id: null, name: '', role: 'ASSISTANT PROFESSOR', dept: 'Pharmaceutics', qualification: 'M.Pharm.', image_url: '', is_teaching: activeTab === 'faculty' ? 1 : 0 });
        setShowFacultyModal(false);
      })
      .catch(() => {
        const item = { id: newFaculty.id || Date.now(), ...newFaculty };
        setFacultyList(newFaculty.id ? facultyList.map(f => f.id === newFaculty.id ? item : f) : [item, ...facultyList]);
        setNewFaculty({ id: null, name: '', role: 'ASSISTANT PROFESSOR', dept: 'Pharmaceutics', qualification: 'M.Pharm.', image_url: '', is_teaching: activeTab === 'faculty' ? 1 : 0 });
        setShowFacultyModal(false);
      });
  };

  const handleFacultyImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingFacultyImage(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'faculty_image');
    fetch('/api/upload.php', { method: 'POST', body: formData })
      .then((res) => res.json())
      .then((data) => {
        setUploadingFacultyImage(false);
        if (data.status === 'success') {
          setNewFaculty(prev => ({ ...prev, image_url: data.file_path }));
        } else {
          alert(`Upload failed: ${data.message}`);
        }
      })
      .catch(() => {
        setUploadingFacultyImage(false);
        alert('Upload failed: Connection error');
      });
  };

  const handleDeleteFaculty = (id) => {
    if (window.confirm('Are you sure you want to delete this faculty record from MySQL?')) {
      fetch(`/api/faculty.php?id=${id}&action=delete`, { method: 'POST' })
        .then(() => refreshAllData())
        .catch(() => setFacultyList(facultyList.filter((f) => f.id !== id)));
    }
  };

  const handleReorderFaculty = (index, direction) => {
    const isTeachingTab = activeTab === 'faculty' ? 1 : 0;
    const filteredList = facultyList.filter(fac => fac.is_teaching == isTeachingTab && (selectedFacultyDept === 'All' || fac.dept === selectedFacultyDept));
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= filteredList.length) return;

    const item1 = filteredList[index];
    const item2 = filteredList[newIndex];
    
    const newList = [...facultyList];
    const i1 = newList.findIndex(f => f.id === item1.id);
    const i2 = newList.findIndex(f => f.id === item2.id);

    [newList[i1], newList[i2]] = [newList[i2], newList[i1]];
    setFacultyList(newList);

    fetch('/api/faculty.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reorder',
        order: newList.map(f => f.id)
      })
    }).catch(console.error);
  };

  const handleAddNews = (e) => {
    e.preventDefault();
    if (!newNews.title) return;

    fetch('/api/news.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNews)
    })
      .then((res) => res.json())
      .then(() => {
        refreshAllData();
        setNewNews({ title: '', category: 'Event', description: '', date: '' });
        setShowNewsModal(false);
      })
      .catch(() => {
        const item = { id: Date.now(), ...newNews, date: newNews.date || 'August 2026' };
        setNewsList([item, ...newsList]);
        setNewNews({ title: '', category: 'Event', description: '', date: '' });
        setShowNewsModal(false);
      });
  };

  const handleDeleteNews = (id) => {
    if (window.confirm('Are you sure you want to delete this news item from MySQL?')) {
      fetch(`/api/news.php?id=${id}&action=delete`, { method: 'POST' })
        .then(() => refreshAllData())
        .catch(() => setNewsList(newsList.filter((n) => n.id !== id)));
    }
  };

  const handleAddGallery = (e) => {
    e.preventDefault();
    if (!newGallery.title) return;

    const isEdit = !!newGallery.id;
    const url = isEdit ? '/api/gallery.php' : '/api/gallery.php';
    const method = isEdit ? 'PUT' : 'POST';

    fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: newGallery.id,
        title: newGallery.title,
        category: newGallery.category,
        image_url: newGallery.url
      })
    })
      .then((res) => res.json())
      .then(() => {
        refreshAllData();
        setNewGallery({ id: null, title: '', category: 'Laboratories', url: '' });
        setShowGalleryModal(false);
      })
      .catch(() => {
        refreshAllData();
        setNewGallery({ id: null, title: '', category: 'Laboratories', url: '' });
        setShowGalleryModal(false);
      });
  };

  const handleEditGallery = (item) => {
    setNewGallery({
      id: item.id,
      title: item.title,
      category: item.category,
      url: item.image_url || ''
    });
    setShowGalleryModal(true);
  };

  const handleDeleteGallery = (id) => {
    if (window.confirm('Are you sure you want to delete this photo record from MySQL?')) {
      fetch(`/api/gallery.php?id=${id}&action=delete`, { method: 'POST' })
        .then(() => refreshAllData())
        .catch(() => setGalleryList(galleryList.filter((g) => g.id !== id)));
    }
  };

  const handleDeleteContact = (id) => {
    if (window.confirm('Delete message from MySQL database?')) {
      fetch('/api/contact.php?action=delete_contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })
        .then(() => refreshAllData())
        .catch(() => setContactMessages(contactMessages.filter((c) => c.id !== id)));
    }
  };

  // Mapping of page_key and section_key for all public site menu items
  const menuConfig = {
    // HOME (Managed mostly by HomeManagement, but included for completeness if needed)
    'home-hero': { pageKey: 'home', sectionKey: 'home-hero', label: 'Hero / Banner Slideshow' },
    'home-core-strengths': { pageKey: 'home', sectionKey: 'home-core-strengths', label: 'Core Strengths Section' },
    'home-stats': { pageKey: 'home', sectionKey: 'home-stats', label: 'Stats & Highlights Bar' },
    'home-about': { pageKey: 'home', sectionKey: 'home-about', label: 'About Us Block' },
    'home-vision': { pageKey: 'home', sectionKey: 'home-vision', label: 'Vision & Mission Block' },
    'home-programs': { pageKey: 'home', sectionKey: 'home-programs', label: 'Programs Offered Block' },
    'home-events': { pageKey: 'home', sectionKey: 'home-events', label: 'Campus Events Block' },
    'home-news': { pageKey: 'home', sectionKey: 'home-news', label: 'News & Circulars Block' },

    // ABOUT
    'about-vision': { 
      pageKey: 'about', sectionKey: 'about-vision', label: 'Vision & Mission',
      editorFields: [{ key: 'title', label: 'Title' }, { key: 'subtitle', label: 'Vision' }, { key: 'content_text', label: 'Mission' }, { key: 'image_url', label: 'Image' }],
      itemFields: []
    },
    'about-founder': { 
      pageKey: 'about', sectionKey: 'about-founder', label: "Founder's Message",
      editorFields: [{ key: 'image_url', label: 'Profile Image' }, { key: 'person_name', label: 'Name' }, { key: 'designation', label: 'Role' }, { key: 'title', label: 'Heading' }, { key: 'content_text', label: 'Message' }],
      itemFields: []
    },
    'about-chairman': { 
      pageKey: 'about', sectionKey: 'about-chairman', label: "Chairman's Message",
      editorFields: [{ key: 'image_url', label: 'Profile Image' }, { key: 'person_name', label: 'Name' }, { key: 'designation', label: 'Role' }, { key: 'title', label: 'Heading' }, { key: 'content_text', label: 'Message' }],
      itemFields: []
    },
    'about-secretary': { 
      pageKey: 'about', sectionKey: 'about-secretary', label: "Secretary's Message",
      editorFields: [{ key: 'image_url', label: 'Profile Image' }, { key: 'person_name', label: 'Name' }, { key: 'designation', label: 'Role' }, { key: 'title', label: 'Heading' }, { key: 'content_text', label: 'Message' }],
      itemFields: []
    },
    'about-principal': { 
      pageKey: 'about', sectionKey: 'about-principal', label: "Principal's Message",
      editorFields: [{ key: 'image_url', label: 'Profile Image' }, { key: 'person_name', label: 'Name' }, { key: 'designation', label: 'Role' }, { key: 'title', label: 'Heading' }, { key: 'content_text', label: 'Message' }],
      itemFields: []
    },

    // ACADEMICS
    'academics-programs': { 
      pageKey: 'academics', sectionKey: 'academics-programs', label: 'Programs Offered',
      editorFields: [{ key: 'title', label: 'Page Title' }, { key: 'content_text', label: 'Intro Description' }],
      itemFields: [{ key: 'title', label: 'Program Title' }, { key: 'subtitle', label: 'Duration' }, { key: 'description', label: 'Detailed Description' }, { key: 'button_text', label: 'Eligibility Criteria' }, { key: 'link_url', label: 'Download PDF (Use Link URL)' }]
    },
    'academics-calendar': { 
      pageKey: 'academics', sectionKey: 'academics-calendar', label: 'Academic Calendar',
      editorFields: [{ key: 'title', label: 'Page Title' }, { key: 'content_text', label: 'Description' }, { key: 'button_link', label: 'Academic Calendar PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Term' }, { key: 'subtitle', label: 'Dates' }, { key: 'button_text', label: 'Status' }]
    },
    'academics-non-teaching': { 
      pageKey: 'academics', sectionKey: 'academics-non-teaching', label: 'Non-Teaching Faculty',
      editorFields: [{ key: 'title', label: 'Page Title' }, { key: 'content_text', label: 'Description' }],
      itemFields: []
    },
    'academics-syllabus': { 
      pageKey: 'academics', sectionKey: 'academics-syllabus', label: 'Syllabus Details',
      editorFields: [{ key: 'title', label: 'Page Title' }, { key: 'content_text', label: 'Description' }],
      itemFields: [{ key: 'title', label: 'Course Title' }, { key: 'subtitle', label: 'Syllabus Name' }, { key: 'pdf', label: 'Syllabus PDF' }]
    },

    // RESEARCH
    'research-cell': { 
      pageKey: 'research', sectionKey: 'research-cell', label: 'R & D Cell',
      editorFields: [{ key: 'title', label: 'Heading' }, { key: 'content_text', label: 'Intro Text / Description' }, { key: 'image_url', label: 'Cover Image' }, { key: 'button_link', label: 'Document PDF' }, { key: 'button_text', label: 'Button Text' }, { key: 'secondary_content', label: 'ADDITIONAL CONTENT / CONTENT BELOW OBJECTIVES' }],
      itemFields: [{ key: 'title', label: 'Objective Text' }]
    },
    'research-ecell': { 
      pageKey: 'research', sectionKey: 'research-ecell', label: 'Incubation Centre (E-Cell)',
      editorFields: [{ key: 'title', label: 'Heading' }, { key: 'content_text', label: 'Intro Text / Description' }, { key: 'image_url', label: 'Cover Image' }, { key: 'button_link', label: 'Document PDF' }, { key: 'button_text', label: 'Button Text' }, { key: 'secondary_content', label: 'ADDITIONAL CONTENT / CONTENT BELOW OBJECTIVES' }],
      itemFields: [{ key: 'title', label: 'Objective Text' }]
    },

    // PLACEMENT
    'placement-overview': {
      pageKey: 'placement', sectionKey: 'placement-overview', label: 'Placement Officer & Overview',
      editorFields: [
        { key: 'title', label: 'Heading' },
        { key: 'content_text', label: 'Officer Message / Overview' },
        { key: 'image_url', label: 'Placement Officer Photo' },
        { key: 'person_name', label: 'Officer Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'button_link', label: 'Placement Report PDF' },
        { key: 'button_text', label: 'Download Button Text' }
      ],
      itemFields: []
    },
    'placement-sectors': {
      pageKey: 'placement', sectionKey: 'placement-sectors', label: 'Job Sectors',
      editorFields: [],
      itemFields: [
        { key: 'title', label: 'Sector Name (e.g. Government Sector)' },
        { key: 'description', label: 'Jobs (Separate with | symbol)' }
      ]
    },
    'placement-recruiters': {
      pageKey: 'placement', sectionKey: 'placement-recruiters', label: 'Major Recruiters',
      editorFields: [],
      itemFields: [
        { key: 'title', label: 'Company Name' },
        { key: 'image_url', label: 'Company Logo' }
      ]
    },

    // QUALITY & COMMITTEES
    'quality-iic': { 
      pageKey: 'quality', sectionKey: 'quality-iic', label: 'Institutional Innovation Council (IIC)',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'quality-iqac': { 
      pageKey: 'quality', sectionKey: 'quality-iqac', label: 'IQAC Composition',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'quality-naac': { 
      pageKey: 'quality', sectionKey: 'quality-naac', label: 'NAAC Certifications',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'quality-nirf': { 
      pageKey: 'quality', sectionKey: 'quality-nirf', label: 'NIRF Cycle Reports',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'quality-rti': { 
      pageKey: 'quality', sectionKey: 'quality-rti', label: 'RTI Disclosures',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'committees': { 
      pageKey: 'quality', sectionKey: 'quality-anti-ragging', label: 'Anti Ragging Cell',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'quality-sexual-harassment': { 
      pageKey: 'quality', sectionKey: 'quality-sexual-harassment', label: 'Sexual Harassment Committee',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'quality-sc-st': { 
      pageKey: 'quality', sectionKey: 'quality-sc-st', label: 'SC/ST Cell Committee',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'quality-grievance': { 
      pageKey: 'quality', sectionKey: 'quality-grievance', label: 'Grievance Redressal',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },
    'quality-health': { 
      pageKey: 'quality', sectionKey: 'quality-health', label: 'Health & Ambulance Facilities',
      editorFields: [{ key: 'title', label: 'Committee Name' }, { key: 'content_text', label: 'About Committee' }, { key: 'button_link', label: 'Guidelines PDF' }, { key: 'button_text', label: 'Download Button Text' }],
      itemFields: [{ key: 'title', label: 'Member Name' }, { key: 'subtitle', label: 'Designation / Position' }]
    },

    // CAMPUS LIFE
    'campus-library': { 
      pageKey: 'campus', sectionKey: 'campus-library', label: 'Library & Digital Resources',
      editorFields: [
        { key: 'title', label: 'Library Name (e.g. Central Library)' }, 
        { key: 'content_text', label: 'Main Description' }, 
        { key: 'secondary_content', label: 'Library Stats & Automation Details (Text/HTML)' },
        { key: 'button_link', label: 'E-Library Portal Link' }
      ],
      itemFields: [{ key: 'title', label: 'Staff Name / Book Category' }, { key: 'subtitle', label: 'Designation / Count' }]
    },
    'campus-hostels': { 
      pageKey: 'campus', sectionKey: 'campus-hostels', label: 'Hostel Accommodations',
      editorFields: [{ key: 'title', label: 'Heading (e.g. Secure Hostels)' }, { key: 'content_text', label: 'Description' }],
      itemFields: [{ key: 'image_url', label: 'Slider Image' }, { key: 'title', label: 'Highlight Point' }]
    },
    'campus-transport': { 
      pageKey: 'campus', sectionKey: 'campus-transport', label: 'Transportation Services',
      editorFields: [{ key: 'title', label: 'Heading (e.g. Campus Transportation)' }, { key: 'content_text', label: 'Description' }],
      itemFields: [{ key: 'image_url', label: 'Slider Image' }, { key: 'title', label: 'Highlight Point' }]
    },
    'campus-canteen': { 
      pageKey: 'campus', sectionKey: 'campus-canteen', label: 'Canteen & Catering',
      editorFields: [{ key: 'title', label: 'Heading (e.g. Hygienic Canteen)' }, { key: 'content_text', label: 'Description' }],
      itemFields: [{ key: 'image_url', label: 'Slider Image' }, { key: 'title', label: 'Highlight Point' }]
    },
    'campus-sports': { 
      pageKey: 'campus', sectionKey: 'campus-sports', label: 'Sports & Athletics',
      editorFields: [{ key: 'title', label: 'Heading (e.g. Sports & Games)' }, { key: 'content_text', label: 'Description' }],
      itemFields: [{ key: 'image_url', label: 'Slider Image' }, { key: 'title', label: 'Highlight Point' }]
    },
    'campus-national-service': { 
      pageKey: 'campus', sectionKey: 'campus-national-service', label: 'National Service Scheme (NSS)',
      editorFields: [{ key: 'title', label: 'Heading' }, { key: 'content_text', label: 'About NSS Description' }],
      itemFields: [{ key: 'image_url', label: 'Initiative Photo' }, { key: 'title', label: 'NSS Initiative / Activity Name' }, { key: 'description', label: 'Activity Details' }]
    },
    'campus-alumni': { 
      pageKey: 'alumni', sectionKey: 'alumni-committee', label: 'Alumni Association (Committee)',
      editorFields: [{ key: 'title', label: 'Heading (e.g. Alumni Association)' }, { key: 'content_text', label: 'About Alumni Text' }, { key: 'secondary_content', label: 'Objectives' }, { key: 'button_link', label: 'Registration Google Form Link' }],
      itemFields: [{ key: 'button_text', label: 'Serial No (e.g. 1, 2, 3)' }, { key: 'title', label: 'Committee Member Name' }, { key: 'subtitle', label: 'Designation' }]
    },
    'campus-feedback': { 
      pageKey: 'campus', sectionKey: 'campus-feedback', label: 'Feedback Forms',
      editorFields: [{ key: 'title', label: 'Heading (e.g. Stakeholder Feedback)' }, { key: 'content_text', label: 'Description' }],
      itemFields: [
        { key: 'title', label: 'Feedback Type / Report Name' },
        { key: 'subtitle', label: 'Emoji (e.g. 🎓 for Form)' },
        { key: 'description', label: 'Description' },
        { key: 'button_link', label: 'Form or PDF Link' },
        { key: 'button_text', label: 'Link Text' },
        { key: 'category', label: 'Type (Enter exactly "Form" or "Report")', placeholder: 'Form or Report' }
      ]
    }
  };

  const getTabConfig = (tabId) => {
    if (menuConfig[tabId]) return menuConfig[tabId];
    const prefixes = ['about', 'academics', 'research', 'placement', 'quality', 'campus'];
    const matchedPrefix = prefixes.find(p => tabId.startsWith(`${p}-`));
    if (matchedPrefix) {
      const label = tabId.replace(`${matchedPrefix}-`, '').split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      return {
        pageKey: matchedPrefix,
        sectionKey: tabId,
        label: label,
        editorFields: [
          { key: 'image_url', label: 'Profile / Banner Image', type: 'image' },
          { key: 'person_name', label: 'Name (if applicable)' },
          { key: 'designation', label: 'Role / Designation (if applicable)' },
          { key: 'title', label: 'Page / Section Title' },
          { key: 'content_text', label: 'Page Content / Message', type: 'textarea', rows: 8 }
        ],
        itemFields: []
      };
    }
    return null;
  };

  const activeTabConfig = getTabConfig(activeTab);

  // LOGIN SCREEN
  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#0E1526] flex items-center justify-center p-4 antialiased">
        <div className="bg-white rounded-3xl shadow-2xl p-8 sm:p-10 w-full max-w-md border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600"></div>

          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/30 mb-4">
              <Building2 className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              JKKM PHARMACY
            </h1>
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-widest mt-1">
              Admin Portal (PHP + MySQL)
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Sign in to manage public college website content
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Username / Email
              </label>
              <input
                type="text"
                placeholder="e.g. admin@jkkmihscp.edu.in"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 hover:opacity-95 transition-all mt-2"
            >
              Sign In to Admin Panel
            </button>
          </form>


        </div>
      </div>
    );
  }

  // LOGGED IN ADMIN PANEL
  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} user={currentUser} statsData={statsData}>
      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <AdminDashboardView setActiveTab={setActiveTab} statsData={statsData} />
      )}

      {/* FACULTY MANAGEMENT TAB */}
      {(activeTab === 'faculty' || activeTab === 'academics-non-teaching') && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {activeTab === 'faculty' ? 'Faculty Directory Management' : 'Non-Teaching Faculty Management'}
              </h1>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Manage {activeTab === 'faculty' ? 'teaching' : 'non-teaching'} faculty members displayed under <span className="font-bold text-indigo-600">Academics → {activeTab === 'faculty' ? 'Teaching Faculty' : 'Non-Teaching Faculty'}</span>.
              </p>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedFacultyDept}
                onChange={(e) => setSelectedFacultyDept(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All Departments</option>
                <option value="Administration">Administration</option>
                <option value="Pharmaceutics">Pharmaceutics</option>
                <option value="Pharmaceutical Chemistry">Pharmaceutical Chemistry</option>
                <option value="Pharmacognosy">Pharmacognosy</option>
                <option value="Pharmacy Practice">Pharmacy Practice</option>
                <option value="Pharmacology">Pharmacology</option>
              </select>
              <button
                onClick={refreshAllData}
                className="p-2.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-xs font-bold transition-all"
                title="Refresh from MySQL"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              {currentUser?.role === 'superadmin' && (
                <button
                  onClick={() => {
                    setNewFaculty({ id: null, name: '', role: activeTab === 'faculty' ? 'ASSISTANT PROFESSOR' : 'Librarian', dept: activeTab === 'faculty' ? 'Pharmaceutics' : 'Administration', qualification: activeTab === 'faculty' ? 'M.Pharm.' : '', image_url: '', is_teaching: activeTab === 'faculty' ? 1 : 0 });
                    setShowFacultyModal(true);
                  }}
                  className="px-4 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add New {activeTab === 'faculty' ? 'Faculty' : 'Staff'}
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6">
            <div className="space-y-3">
              {facultyList
                .filter(fac => fac.is_teaching == (activeTab === 'faculty' ? 1 : 0))
                .filter(fac => selectedFacultyDept === 'All' || fac.dept === selectedFacultyDept)
                .map((fac, idx, arr) => (
                <div
                  key={fac.id}
                  className="p-4 border border-slate-100 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-200 transition-all"
                >
                  <div className="flex items-center gap-4">
                    {currentUser?.role === 'superadmin' && (
                      <div className="flex flex-col gap-1 shrink-0">
                        <button onClick={() => handleReorderFaculty(idx, -1)} disabled={idx === 0} className="p-1 rounded bg-slate-50 hover:bg-slate-100 disabled:opacity-30 text-slate-400">
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleReorderFaculty(idx, 1)} disabled={idx === arr.length - 1} className="p-1 rounded bg-slate-50 hover:bg-slate-100 disabled:opacity-30 text-slate-400">
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold flex items-center justify-center text-xs shrink-0 border border-indigo-100 overflow-hidden">
                      {fac.image_url ? (
                        <img src={fac.image_url} alt={fac.name} className="w-full h-full object-cover object-top" />
                      ) : (
                        fac.name.replace('DR.', '').replace('MR.', '').replace('MRS.', '').trim().slice(0, 2)
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900" dangerouslySetInnerHTML={{ __html: fac.name }}></h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        <span dangerouslySetInnerHTML={{ __html: fac.role }}></span> • <span dangerouslySetInnerHTML={{ __html: fac.dept }}></span> (<span dangerouslySetInnerHTML={{ __html: fac.qualification }}></span>)
                      </p>
                    </div>
                  </div>
                  {currentUser?.role === 'superadmin' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setNewFaculty({ id: fac.id, name: fac.name, role: fac.role, dept: fac.dept, qualification: fac.qualification, image_url: fac.image_url || '', is_teaching: fac.is_teaching });
                          setShowFacultyModal(true);
                        }}
                        className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center gap-1 shrink-0"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteFaculty(fac.id)}
                        className="px-3 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Add Faculty Modal */}
          {showFacultyModal && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">{newFaculty.id ? 'Edit Faculty Member' : 'Add Faculty Member'}</h3>
                  <button onClick={() => setShowFacultyModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleAddFaculty} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Profile Photo (Optional)</label>
                    <div className="flex items-center gap-4">
                      {newFaculty.image_url ? (
                        <img src={newFaculty.image_url} alt="preview" className="w-12 h-12 rounded-xl object-cover object-top border border-slate-200" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200">
                          <Image className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <button
                          type="button"
                          onClick={() => setShowFacultyCropper(true)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold cursor-pointer hover:bg-indigo-100 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Upload & Crop Photo</span>
                        </button>
                        {newFaculty.image_url && (
                          <button type="button" onClick={() => setNewFaculty(p => ({...p, image_url: ''}))} className="text-xs text-rose-500 font-bold ml-3 hover:underline">
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {showFacultyCropper && (
                    <ImageCropUploader
                      currentImage={newFaculty.image_url}
                      onUploadComplete={(url) => {
                        setNewFaculty(prev => ({ ...prev, image_url: url }));
                        setShowFacultyCropper(false);
                      }}
                      onClose={() => setShowFacultyCropper(false)}
                    />
                  )}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Faculty Name</label>
                    <input type="text"
                      placeholder="e.g. DR. A. RAMESH"
                      value={newFaculty.name}
                      onChange={(e) => setNewFaculty({ ...newFaculty, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Designation / Role</label>
                    <input type="text"
                      placeholder="e.g. PROFESSOR"
                      value={newFaculty.role}
                      onChange={(e) => setNewFaculty({ ...newFaculty, role: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Department</label>
                    <select
                      value={newFaculty.dept}
                      onChange={(e) => setNewFaculty({ ...newFaculty, dept: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                    >
                      <option value="Pharmaceutics">Pharmaceutics</option>
                      <option value="Pharmaceutical Chemistry">Pharmaceutical Chemistry</option>
                      <option value="Pharmacognosy">Pharmacognosy</option>
                      <option value="Pharmacy Practice">Pharmacy Practice</option>
                      <option value="Pharmacology">Pharmacology</option>
                    </select>
                  </div>
                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowFacultyModal(false)}
                      className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                    >
                      Save to MySQL
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* NEWS & ANNOUNCEMENTS TAB */}
      {activeTab === 'news' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                News & Announcements Management
              </h1>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Manage news, circulars, and bulletins displayed under <span className="font-bold text-indigo-600">Campus Life → Announcements / News</span> (<code className="text-indigo-600">/news</code>).
              </p>
            </div>
            {currentUser?.role === 'superadmin' && (
              <button
                onClick={() => setShowNewsModal(true)}
                className="px-4 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Publish News Item
              </button>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            {newsList.map((item) => (
              <div
                key={item.id}
                className="p-5 border border-slate-100 rounded-2xl flex flex-col sm:flex-row items-start justify-between gap-4 hover:border-slate-200 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-xs text-slate-900" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100" dangerouslySetInnerHTML={{ __html: item.category }}>
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {new Date(item.published_at || item.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-slate-600" dangerouslySetInnerHTML={{ __html: item.description }}></p>
                </div>
                {currentUser?.role === 'superadmin' && (
                  <button
                    onClick={() => handleDeleteNews(item.id)}
                    className="px-3 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add News Modal */}
          {showNewsModal && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">Publish News Item to MySQL</h3>
                  <button onClick={() => setShowNewsModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleAddNews} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Title</label>
                    <input type="text"
                      placeholder="e.g. Campus Seminar on Clinical Pharmacy"
                      value={newNews.title}
                      onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Description</label>
                    <FloatingRichText isTextarea={true}
                      placeholder="Summary details of the news item..."
                      value={newNews.description}
                      onChange={(e) => setNewNews({ ...newNews, description: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs h-20"
                    />
                  </div>
                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowNewsModal(false)}
                      className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                    >
                      Save to MySQL
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CAMPUS GALLERY TAB */}
      {activeTab === 'gallery' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Campus Gallery Management
              </h1>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Manage photo items displayed under <span className="font-bold text-indigo-600">Campus Life → Campus Gallery</span> (<code className="text-indigo-600">/gallery</code>).
              </p>
            </div>
            {currentUser?.role === 'superadmin' && (
              <button
                onClick={() => {
                  setNewGallery({ id: null, title: '', category: 'Laboratories', url: '' });
                  setShowGalleryModal(true);
                }}
                className="px-4 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Upload Photo
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryList.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="h-36 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 overflow-hidden mb-3 border border-slate-100 relative group">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <Image className="w-8 h-8 opacity-40" />
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-100" dangerouslySetInnerHTML={{ __html: item.category }}>
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 mt-1.5" dangerouslySetInnerHTML={{ __html: item.title }}></h4>
                </div>
                {currentUser?.role === 'superadmin' && (
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleEditGallery(item)}
                      className="w-1/2 py-1.5 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteGallery(item.id)}
                      className="w-1/2 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors flex items-center justify-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add Gallery Modal */}
          {showGalleryModal && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">{newGallery.id ? 'Edit Gallery Photo' : 'Add Gallery Photo'}</h3>
                  <button onClick={() => setShowGalleryModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleAddGallery} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Photo Title</label>
                    <input type="text"
                      placeholder="e.g. Pharmaceutics Lab Facility"
                      value={newGallery.title}
                      onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
                    <select
                      value={newGallery.category}
                      onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                    >
                      <option value="Laboratories">Laboratories</option>
                      <option value="Events">Events</option>
                      <option value="Campus">Campus</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Image URL</label>
                    <div className="flex gap-2">
                      <input type="text"
                        placeholder="Image URL or upload"
                        value={newGallery.url}
                        onChange={(e) => setNewGallery({ ...newGallery, url: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowGalleryCropper(true)}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer flex items-center gap-1 shrink-0 text-xs"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload & Crop</span>
                      </button>
                    </div>
                    {showGalleryCropper && (
                      <ImageCropUploader
                        currentImage={newGallery.url}
                        onUploadComplete={(url) => {
                          setNewGallery(prev => ({ ...prev, url: url }));
                          setShowGalleryCropper(false);
                        }}
                        onClose={() => setShowGalleryCropper(false)}
                      />
                    )}
                  </div>
                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowGalleryModal(false)}
                      className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                    >
                      Save to MySQL
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CONTACT MESSAGES TAB */}
      {activeTab === 'contacts' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Contact Messages & Inquiries
            </h1>
            <p className="text-xs font-medium text-slate-500 mt-1">
              Review inquiries submitted via the public Contact Us form (<code className="text-indigo-600">/contact</code>).
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            {contactMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-5 border border-slate-100 rounded-2xl hover:border-slate-200 bg-slate-50/40 hover:bg-white transition-all flex flex-col sm:flex-row gap-4 justify-between items-start"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-xs text-slate-900">{msg.name}</h3>
                    <span className="text-[11px] font-medium text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                      {msg.email}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">{msg.phone}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-800">{msg.subject}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{msg.message}</p>
                  <span className="text-[11px] text-slate-400 block pt-1">Received: {msg.created_at}</span>
                </div>
                {currentUser?.role === 'superadmin' && (
                  <button
                    onClick={() => handleDeleteContact(msg.id)}
                    className="px-3 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DOCUMENT VAULT TAB */}
      {activeTab === 'documents' && <DocumentVaultManager />}

      {/* HOME PAGE MANAGEMENT - handles all home-* sub-tabs */}
      {(activeTab === 'home' ||
        activeTab === 'home-hero' ||
        activeTab === 'home-slider' ||
        activeTab.startsWith('home-slider-') ||
        activeTab === 'home-management' ||
        activeTab === 'home-popup' ||
        activeTab === 'home-core-strengths' ||
        activeTab === 'home-stats' ||
        activeTab === 'home-about' ||
        activeTab === 'home-vision' ||
        activeTab === 'home-programs' ||
        activeTab === 'home-events' ||
        activeTab === 'home-news'
      ) && <HomeManagement activeTab={activeTab} />}

      {activeTab === 'academics-calendar' && (
        <AcademicCalendarManager onToast={(msg, type) => alert(`${type.toUpperCase()}: ${msg}`)} />
      )}

      {activeTab === 'quality-iic-about' && <IICManager activeSection="about" onToast={(msg, type) => alert(`${type.toUpperCase()}: ${msg}`)} />}
      {activeTab === 'quality-iic-members' && <IICManager activeSection="members" onToast={(msg, type) => alert(`${type.toUpperCase()}: ${msg}`)} />}
      {activeTab === 'quality-iic-activities' && <IICManager activeSection="activities" onToast={(msg, type) => alert(`${type.toUpperCase()}: ${msg}`)} />}
      {activeTab === 'quality-iic-achievements' && <IICManager activeSection="achievements" onToast={(msg, type) => alert(`${type.toUpperCase()}: ${msg}`)} />}

      {/* IQAC PARENT & 5 CHILD MODULES */}
      {(activeTab === 'quality-iqac' ||
        activeTab.startsWith('quality-iqac-') ||
        activeTab === 'quality-naac' ||
        activeTab === 'quality-nirf' ||
        activeTab === 'quality-rti') && (
        <IQACManager
          activeSubTab={
            activeTab === 'quality-naac'
              ? 'quality-iqac-naac'
              : activeTab === 'quality-nirf'
              ? 'quality-iqac-nirf'
              : activeTab === 'quality-rti'
              ? 'quality-iqac-rti'
              : activeTab
          }
          onToast={(msg, type) => console.log(msg, type)}
        />
      )}

      {/* ANTI RAGGING & COMMITTEES MANAGEMENT */}
      {(activeTab === 'committees' ||
        activeTab === 'committees-management' ||
        activeTab.startsWith('committees-') ||
        activeTab === 'quality-anti-ragging' ||
        activeTab === 'quality-sexual-harassment' ||
        activeTab === 'quality-sc-st' ||
        activeTab === 'quality-grievance') && (
        <CommitteesManager
          activeSubTab={
            activeTab === 'quality-anti-ragging' || activeTab === 'committees' || activeTab === 'committees-management'
              ? 'committees-anti-ragging'
              : activeTab === 'quality-sexual-harassment'
              ? 'committees-sexual-harassment'
              : activeTab === 'quality-sc-st'
              ? 'committees-sc-st'
              : activeTab === 'quality-grievance'
              ? 'committees-grievance'
              : activeTab
          }
          onToast={(msg, type) => console.log(msg, type)}
        />
      )}

      {/* HEALTH & AMBULANCE FACILITIES MANAGEMENT (7 CHILD MODULES) */}
      {(activeTab.startsWith('quality-health') || activeTab === 'health-facilities') && (
        <HealthFacilitiesManager
          activeSubTab={activeTab === 'quality-health-management' || activeTab === 'quality-health' ? 'quality-health-centre' : activeTab}
          onToast={(msg, type) => console.log(msg, type)}
        />
      )}

      {/* ANNOUNCEMENTS & NEWS MANAGEMENT (3 CHILD MODULES) */}
      {(activeTab.startsWith('news') || activeTab === 'news-management') && (
        <NewsManager
          activeSubTab={activeTab === 'news-management' || activeTab === 'news' ? 'news-bell-signals' : activeTab}
          onToast={(msg, type) => console.log(msg, type)}
        />
      )}

      {/* CONTACT US MANAGEMENT (9 CHILD MODULES) */}
      {(activeTab.startsWith('contact-') && activeTab !== 'contacts') && (
        <ContactManager
          activeSubTab={activeTab === 'contact-management' || activeTab === 'contact-management-parent' ? 'contact-header' : activeTab}
          onToast={(msg, type) => console.log(msg, type)}
        />
      )}

      {/* LIBRARY MANAGER */}
      {activeTab === 'campus-library' && <LibraryManager />}

      {/* INFRASTRUCTURE MANAGER */}
      {(activeTab === 'campus-hostels' || activeTab === 'campus-transport' || activeTab === 'campus-canteen' || activeTab === 'campus-sports') && (
        <InfrastructureManager onToast={(msg, type) => console.log(msg, type)} />
      )}

      {/* ADMISSION MANAGER */}
      {activeTab === 'admissions-info' && (
        <AdmissionManager onToast={(msg, type) => console.log(msg, type)} />
      )}

      {/* STUDY IN INDIA MANAGER */}
      {activeTab === 'admissions-studyinindia' && (
        <StudyInIndiaManager onToast={(msg, type) => console.log(msg, type)} />
      )}

      {/* ADMISSION ENQUIRIES MANAGER */}
      {activeTab === 'admissions-enquiries' && (
        <AdmissionEnquiriesManager onToast={(msg, type) => console.log(msg, type)} />
      )}

      {/* USERS MANAGEMENT */}
      {activeTab === 'users-management' && (
        <AdminUsersManager onToast={(msg, type) => console.log(msg, type)} currentUser={currentUser} />
      )}

      {/* MENU BUILDER */}
      {activeTab === 'menu-builder' && (
        <MenuManager onToast={(msg, type) => console.log(msg, type)} />
      )}

      {/* PAGE BUILDER */}
      {activeTab === 'page-builder' && (
        <PageBuilderManager onToast={(msg, type) => console.log(msg, type)} />
      )}

      {/* SITE SETTINGS TAB */}
      {activeTab === 'site-settings' && (
        <SiteSettingsManager />
      )}
      
      {/* THEME MANAGER */}
      {activeTab === 'theme-manager' && (
        <ThemeManager onToast={(msg, type) => console.log(msg, type)} />
      )}

      {/* BUG REPORTS TAB */}
      {activeTab === 'bug-reports' && (
        <BugReportsManager />
      )}

      {activeTab !== 'dashboard' &&
        activeTab !== 'faculty' &&
        activeTab !== 'campus-library' &&
        activeTab !== 'campus-hostels' &&
        activeTab !== 'campus-transport' &&
        activeTab !== 'campus-canteen' &&
        activeTab !== 'campus-sports' &&
        activeTab !== 'admissions-info' &&
        activeTab !== 'admissions-studyinindia' &&
        activeTab !== 'admissions-enquiries' &&
        activeTab !== 'academics-non-teaching' &&
        activeTab !== 'contacts' &&
        activeTab !== 'users-management' &&
        activeTab !== 'menu-builder' &&
        activeTab !== 'page-builder' &&
        activeTab !== 'theme-manager' &&
        activeTab !== 'site-settings' &&
        activeTab !== 'bug-reports' &&
        activeTab !== 'news' &&
        activeTab !== 'news-management' &&
        !activeTab.startsWith('news-') &&
        activeTab !== 'gallery' &&
        activeTab !== 'documents' &&
        activeTab !== 'home' &&
        activeTab !== 'academics-calendar' &&
        !activeTab.startsWith('quality-iic-') &&
        !activeTab.startsWith('quality-iqac') &&
        !activeTab.startsWith('quality-health') &&
        !activeTab.startsWith('committees') &&
        activeTab !== 'health-facilities' &&
        activeTab !== 'quality-naac' &&
        activeTab !== 'quality-nirf' &&
        activeTab !== 'quality-rti' &&
        activeTab !== 'quality-anti-ragging' &&
        activeTab !== 'quality-sexual-harassment' &&
        activeTab !== 'quality-sc-st' &&
        activeTab !== 'quality-grievance' &&
        !activeTab.startsWith('home-') &&
        !activeTab.startsWith('contact-') &&
        activeTabConfig && (
          <div className="space-y-6">
            {(!activeTabConfig.editorFields || activeTabConfig.editorFields.length > 0) && (
            <PageContentEditor
              activeTab={activeTab}
              tabLabel={activeTabConfig.label}
              pageKey={activeTabConfig.pageKey}
              sectionKey={activeTabConfig.sectionKey}
              fields={activeTabConfig.editorFields}
            />
            )}
            {(!activeTabConfig.itemFields || activeTabConfig.itemFields.length > 0) && (
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
               <h3 className="text-lg font-bold text-slate-800 mb-4">Manage List / Grid Items</h3>
               <SectionItemsManager 
                 pageKey={activeTabConfig.pageKey} 
                 sectionKey={activeTabConfig.sectionKey} 
                 onToast={(msg, type) => alert(`${type.toUpperCase()}: ${msg}`)} 
                 fields={activeTabConfig.itemFields} 
               />
            </div>
            )}
          </div>
        )}
    </AdminLayout>
  );
}
