import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Globe, FileText, Loader2, Link as LinkIcon, ExternalLink } from 'lucide-react';
import PageEditor from './PageEditor';

export default function PageBuilderManager({ onToast }) {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPage, setEditingPage] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!editingPage && !isCreating) {
      fetchPages();
    }
  }, [editingPage, isCreating]);

  const fetchPages = () => {
    setLoading(true);
    fetch('/api/pages.php')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setPages(data.data);
        } else {
          if (onToast) onToast('Failed to fetch pages', 'error');
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Error connecting to server', 'error');
        setLoading(false);
      });
  };

  const deletePage = (id) => {
    if (!window.confirm('Are you sure you want to delete this page? This action cannot be undone.')) return;

    fetch(`/api/pages.php?id=${id}&action=delete`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          if (onToast) onToast('Page deleted successfully', 'success');
          fetchPages();
        } else {
          if (onToast) onToast(data.message || 'Failed to delete page', 'error');
        }
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Error connecting to server', 'error');
      });
  };

  if (editingPage || isCreating) {
    return (
      <PageEditor 
        pageId={editingPage} 
        onClose={() => {
          setEditingPage(null);
          setIsCreating(false);
        }} 
        onToast={onToast} 
      />
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-poppins text-dark">Page Builder</h2>
          <p className="text-sm text-slate-500 mt-1">Create and manage custom landing pages visually.</p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary/20 transition-all"
        >
          <Plus className="w-5 h-5" />
          Create New Page
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {pages.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-lg font-medium text-slate-700 mb-2">No custom pages yet</p>
            <p className="text-sm mb-6 max-w-md mx-auto">Use the Page Builder to design completely new pages using drag-and-drop components.</p>
            <button
              onClick={() => setIsCreating(true)}
              className="text-primary font-semibold hover:underline"
            >
              Create your first page
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto" data-lenis-prevent="true">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="px-6 py-4">Page Title</th>
                  <th className="px-6 py-4">URL Slug</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Last Updated</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {pages.map((page) => (
                  <tr key={page.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {page.title}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-primary bg-primary/5 px-3 py-1.5 rounded-lg w-fit">
                        <LinkIcon className="w-4 h-4" />
                        <span className="font-mono text-xs">{page.slug}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {page.status === 'published' ? (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full w-fit border border-emerald-200/50">
                          <Globe className="w-3.5 h-3.5" /> Published
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full w-fit">
                          <FileText className="w-3.5 h-3.5" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(page.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {page.status === 'published' && (
                          <a 
                            href={page.slug}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                            title="View Live Page"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button 
                          onClick={() => setEditingPage(page.id)}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                          title="Edit Page"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deletePage(page.id)}
                          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Page"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
