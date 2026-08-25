import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import Skeleton from '../components/UI/Skeleton';
import SmartImage from '../components/UI/SmartImage';
import { useParallelFetch } from '../utils/useFetch';

const defaultTabs = [
  {
    id: 'rd-cell',
    sectionKey: 'research-cell',
    name: 'Research & Development Cell',
    title: 'Research & Development Cell (R&D)'
  },
  {
    id: 'e-cell',
    sectionKey: 'research-ecell',
    name: 'Entrepreneurship Cell',
    title: 'Entrepreneurship & Innovation Cell (E-Cell)'
  }
];

export default function Research() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('rd-cell');
  const [dbContentMap, setDbContentMap] = useState({});
  const [dbObjectivesMap, setDbObjectivesMap] = useState({});
  const [tabs, setTabs] = useState(defaultTabs);

  const { results, loading: apiLoading } = useParallelFetch([
    '/api/content.php?page_key=research',
    '/api/page_items.php?page_key=research&public=true',
    '/api/menu_settings.php'
  ]);

  useEffect(() => {
    if (!results || results.every(r => r === null)) return;
    const [contentRes, itemsRes, menuRes] = results;

    if (contentRes && contentRes.status === 'success' && Array.isArray(contentRes.data)) {
      const map = {};
      contentRes.data.forEach((item) => {
        map[item.section_key] = item;
      });
      setDbContentMap(map);
    }

    if (itemsRes && itemsRes.status === 'success' && Array.isArray(itemsRes.data)) {
      const map = {};
      itemsRes.data.forEach((item) => {
        if (!map[item.section_key]) map[item.section_key] = [];
        map[item.section_key].push(item);
      });
      setDbObjectivesMap(map);
    }

    if (menuRes && menuRes.status === 'success' && Array.isArray(menuRes.data)) {
      const parent = menuRes.data.find(item => 
        item.name.toLowerCase().includes('research') || 
        (item.dropdown && item.dropdown.some(sub => sub.path.startsWith('/research/')))
      );
      if (parent && Array.isArray(parent.dropdown)) {
        const dynamicTabs = parent.dropdown.map(sub => {
          const tabId = sub.path.split('/').pop();
          // Check if it is a main separate page or a tab page
          if (tabId === 'iic') return null; // skip IIC since it has its own page
          const existing = defaultTabs.find(t => t.id === tabId);
          if (existing) {
            return { ...existing, name: sub.name };
          }
          return {
            id: tabId,
            sectionKey: `research-${tabId}`,
            name: sub.name,
            title: sub.name
          };
        }).filter(Boolean);
        setTabs(dynamicTabs);
      }
    }
  }, [results]);

  useEffect(() => {
    const pathSegments = location.pathname.split('/');
    const lastSegment = pathSegments[pathSegments.length - 1];
    const matchingTab = tabs.find((t) => t.id === lastSegment);
    if (matchingTab) {
      setActiveTab(matchingTab.id);
    }
  }, [location, tabs]);

  const handleTabChange = (id) => {
    if (id === 'iic') {
      navigate('/research/iic');
      return;
    }
    setActiveTab(id);
    navigate(`/research/${id}`);
  };

  const selectedTab = tabs.find((t) => t.id === activeTab) || tabs[0];
  // Try multiple possible section keys for content lookup
  const possibleKeys = [
    selectedTab.sectionKey,
    `research-${selectedTab.id}`,
    selectedTab.id,
  ];
  const dynamicRecord = possibleKeys.reduce((found, key) => found || dbContentMap[key], null);
  const objectivesList = possibleKeys.reduce((found, key) => found || dbObjectivesMap[key], null);

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          Scientific Inquiry
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          Research & Enterprise
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          Discover our active laboratories, collaborative research cells, patent guidance councils, and business incubation cells.
        </p>
      </div>

      <div className="max-w-4xl mx-auto mb-12 flex flex-wrap gap-2 justify-center bg-white p-2 border border-slate-100 rounded-3xl shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`px-6 py-3 text-sm font-bold rounded-2xl transition-all ${
              activeTab === tab.id
                ? 'bg-primary text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          ><span dangerouslySetInnerHTML={{ __html: tab.name }}></span ></button>
        ))}
      </div>

      {/* Panel */}
      <div className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedTab.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100"
          >
            {apiLoading ? (
              <div className="flex flex-col gap-6">
                <Skeleton type="text" lines={1} />
                <Skeleton type="image" aspectRatio="16/9" />
                <Skeleton type="text" lines={5} />
              </div>
            ) : (
              <>
                <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-6">
                  {dynamicRecord?.title || selectedTab.title}
                </h3>

                {dynamicRecord?.image_url && (
                  <div className="mb-8 rounded-3xl overflow-hidden shadow-lg border border-slate-100">
                    <SmartImage src={dynamicRecord.image_url} alt="Cover" aspectRatio="16/9" className="hover:scale-105 transition-transform duration-500" />
                  </div>
                )}

                {dynamicRecord?.content_text && (
                  <div
                    className="flex flex-col gap-6 text-slate-600 text-base leading-relaxed mb-8 pb-8 border-b border-slate-100"
                    style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
                    dangerouslySetInnerHTML={{
                      __html: dynamicRecord.content_text
                        .replace(/&nbsp;/g, ' ')
                        .replace(/\u00a0/g, ' ')
                    }}
                  />
                )}
                
                {(objectivesList && objectivesList.length > 0) && (
                  <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 mb-8">
                    <h4 className="font-bold text-dark font-poppins text-sm uppercase tracking-wider mb-3">
                      {selectedTab.id === 'e-cell' ? 'Activities & Support' : 'Key Cell Objectives'}
                    </h4>
                    <ul className="list-disc pl-4 flex flex-col gap-2 text-sm text-slate-600">
                      {objectivesList.map((obj) => (
                        <li key={obj.id}><span dangerouslySetInnerHTML={{ __html: obj.title }}></span></li>
                      ))}
                    </ul>
                  </div>
                )}

                {dynamicRecord?.secondary_content && (
                  <div className="flex flex-col gap-6 text-slate-600 text-base leading-relaxed mb-8"><span dangerouslySetInnerHTML={{ __html: dynamicRecord.secondary_content.replace(/&nbsp;/g, ' ') }}></span></div>
                )}

                {(dynamicRecord?.button_link || dynamicRecord?.button_text) && (
                  <div className="mt-8 pt-8 border-t border-slate-100 flex justify-center">
                    <a 
                      href={dynamicRecord.button_link || '#'} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-primary to-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-all hover:-translate-y-0.5"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      {dynamicRecord.button_text || 'Download PDF'}
                    </a>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
