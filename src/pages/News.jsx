import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaDownload, FaNewspaper, FaRegCalendarAlt, FaChevronRight } from 'react-icons/fa';

import defaultAnnImg1 from '../../NEW IMG/ANNANCEMENT/mic.jpeg';
import defaultAnnImg2 from '../../NEW IMG/ANNANCEMENT/speaker.jpeg';

export default function News() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState(null);

  const [header, setHeader] = useState({
    title: 'News & Updates',
    subtitle: 'Info Corner',
    content_text: 'Keep track of recent community campaigns, research announcements, seminars, and official newsletters.'
  });

  const [bellSignals, setBellSignals] = useState({
    heading: '🔔 Public Announcement – Bell Signals',
    intro_title: 'Public Announcements – Bell Signals & Public Address System',
    intro_description: 'The institution uses a centralized bell and public address system to facilitate academic schedules, official communication, and emergency notifications. Students, faculty, staff, and visitors are requested to respond promptly and appropriately to all announcements.',
    guidelines: [
      {
        id: 1,
        title: '• End of Hour Bell',
        color: 'text-amber-600',
        content: 'The end-of-hour bell indicates the completion of the scheduled class period. Students and faculty members are requested to proceed promptly to their next class or assigned academic activity according to the official timetable.'
      },
      {
        id: 2,
        title: '• Emergency Bell',
        color: 'text-red-500',
        content: 'An emergency bell signifies an urgent situation requiring immediate attention. Upon hearing the emergency bell, all students, faculty, staff, and visitors must remain calm and follow the instructions issued by the designated authorities. Evacuation or other emergency procedures should be carried out safely and without panic.'
      },
      {
        id: 3,
        title: '• Public Address (PA) System – Microphone & Speakers',
        color: 'text-blue-600',
        content: 'The Public Address (PA) System, comprising microphones and speakers installed across the campus, is used to broadcast important announcements, emergency alerts, event information, and other official communications. All members of the institution are advised to pay attention to PA announcements and comply with the instructions provided.'
      },
      {
        id: 4,
        title: '• General Announcements',
        color: 'text-emerald-600',
        content: "The institution may also use the bell and PA system for:\n• Assembly and special programmes\n• Examination-related announcements\n• Guest lectures, seminars, and workshops\n• Cultural and sports events\n• Safety and security instructions\n• Urgent administrative communications"
      }
    ],
    photos: [
      { id: 1, title: 'Announcement Photo 1', image_url: defaultAnnImg1 },
      { id: 2, title: 'Announcement Photo 2', image_url: defaultAnnImg2 }
    ]
  });

  const [newsArticles, setNewsArticles] = useState([]);
  const [newsletters, setNewsletters] = useState([
    { id: 1, title: 'Vigil Pharm Newsletter - Volume 1, Issue 2', file_path: '/assets/new navi menu/FINAL COPY OF VOLUME 1 ISSUE 02_.pdf' },
    { id: 2, title: 'Vigil Pharm Newsletter - Main Issue', file_path: '/assets/new navi menu/VIGIL PHARM NEWSLETTER.pdf' }
  ]);

  const gradients = [
    'from-emerald-400 to-teal-500',
    'from-red-400 to-rose-500',
    'from-blue-400 to-indigo-500',
    'from-amber-400 to-orange-500',
    'from-sky-400 to-cyan-500',
    'from-purple-400 to-pink-500',
    'from-slate-400 to-slate-500'
  ];

  useEffect(() => {
    fetch('/api/news_manager.php?public=true')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && resData.data) {
          const d = resData.data;
          if (d.header) setHeader(d.header);
          if (d.bell_signals) setBellSignals(d.bell_signals);
          if (Array.isArray(d.newsletters) && d.newsletters.length > 0) setNewsletters(d.newsletters);
          if (Array.isArray(d.news_articles)) {
            const fetchedNews = d.news_articles.map((item, index) => ({
              ...item,
              excerpt: item.description ? item.description.substring(0, 100) + '...' : '',
              desc: item.description,
              gradient: gradients[index % gradients.length]
            }));
            setNewsArticles(fetchedNews);
          }
        }
      })
      .catch((err) => console.error('Failed to fetch news data:', err));
  }, []);

  const filteredNews = activeCategory === 'All'
    ? newsArticles
    : newsArticles.filter((art) => art.category === activeCategory);

  return (
    <div className="min-h-screen bg-transparent pt-32 pb-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          {header.subtitle || 'Info Corner'}
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          {header.title || 'News & Updates'}
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base"><span dangerouslySetInnerHTML={{ __html: header.content_text }}></span ></p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* News Grid Column */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Bell Signals Public Announcement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <h2 className="text-3xl font-bold font-poppins text-dark flex items-center gap-3 border-b border-slate-100 pb-4 mb-6">
              {bellSignals.heading || '🔔 Public Announcement – Bell Signals'}
            </h2>
            <div className="flex flex-col gap-6">
              <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
                <h3 className="text-xl font-bold text-dark font-poppins mb-2 text-amber-600">
                  {bellSignals.intro_title || 'Public Announcements – Bell Signals & Public Address System'}
                </h3>
                <p className="text-base text-slate-600 leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: bellSignals.intro_description }}></span ></p>
              </div>

              {bellSignals.guidelines &&
                bellSignals.guidelines.map((item) => (
                  <div key={item.id}>
                    <h3 className={`text-xl font-bold font-poppins mb-2 ${item.color || 'text-amber-600'}`}><span dangerouslySetInnerHTML={{ __html: item.title }}></span ></h3>
                    <p className="text-base text-slate-600 leading-relaxed text-justify whitespace-pre-line">
                      {item.content || item.description}
                    </p>
                  </div>
                ))}

              {bellSignals.photos && bellSignals.photos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                  {bellSignals.photos.map((item, num) => (
                    <div
                      key={item.id || num}
                      className="rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all group"
                    >
                      <img
                        src={item.image_url}
                        alt={item.title || `Announcement Photo ${num + 1}`}
                        className="w-full h-auto max-h-[350px] object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          if (num === 0) e.target.src = defaultAnnImg1;
                          else e.target.src = defaultAnnImg2;
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Category Tabs */}
          <div className="flex gap-2 pb-2 overflow-x-auto" data-lenis-prevent="true">
            {['All', 'Campus', 'Campaigns', 'Seminars', 'Placement', 'Academic', 'Research', 'Circular'].map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all border shrink-0 ${
                  activeCategory === cat
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              ><span dangerouslySetInnerHTML={{ __html: cat }}></span ></button>
            ))}
          </div>

          {/* List items */}
          <div className="flex flex-col gap-8">
            {filteredNews.map((art) => (
              <motion.div
                layout
                key={art.id}
                onClick={() => setSelectedArticle(art)}
                className="p-6 sm:p-8 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col sm:flex-row gap-6 items-start"
              >
                {/* Visual Thumbnail */}
                {art.image_url || art.image ? (
                  <div className="w-full sm:w-44 h-36 rounded-2xl shrink-0 border border-slate-100 overflow-hidden">
                    <img src={art.image_url || art.image} alt={art.title} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className={`w-full sm:w-44 h-36 rounded-2xl bg-gradient-to-tr ${art.gradient} flex items-center justify-center shrink-0 border border-slate-100 text-white font-poppins font-bold`}>
                    <span><span dangerouslySetInnerHTML={{ __html: art.category }}></span ></span>
                  </div>
                )}

                {/* Details */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full"><span dangerouslySetInnerHTML={{ __html: art.category }}></span ></span>
                    <span className="text-sm text-slate-400 font-semibold flex items-center gap-1.5">
                      <FaRegCalendarAlt /><span dangerouslySetInnerHTML={{ __html: art.date }}></span ></span>
                  </div>
                  <h3 className="text-md sm:text-xl font-bold font-poppins text-dark hover:text-primary transition-colors"><span dangerouslySetInnerHTML={{ __html: art.title }}></span ></h3>
                  <p className="text-slate-500 text-sm sm:text-base leading-relaxed"><span dangerouslySetInnerHTML={{ __html: art.excerpt }}></span ></p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="flex flex-col gap-8">
          {/* Newsletter Downloads */}
          <div className="p-8 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col gap-6">
            <h3 className="text-md font-bold font-poppins text-dark flex items-center gap-2 border-b border-slate-100 pb-4">
              <FaNewspaper className="text-primary" /> Vigil Pharm Newsletters
            </h3>
            <div className="flex flex-col gap-4">
              {newsletters.map((nl, idx) => (
                <a
                  key={nl.id || idx}
                  href={nl.file_path || nl.file}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 border border-slate-100 rounded-xl hover:border-primary/30 transition-all flex items-center justify-between group"
                >
                  <div className="max-w-[80%]">
                    <span className="text-sm font-semibold text-slate-700 block truncate">{nl.title || nl.name}</span>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {nl.issue_volume || nl.description || 'Click to download PDF'}
                    </span>
                  </div>
                  <div className="p-2.5 bg-slate-50 group-hover:bg-primary/10 rounded-lg text-slate-600 group-hover:text-primary transition-all">
                    <FaDownload className="text-sm" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Article Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArticle(null)}
              className="fixed inset-0 bg-black z-[100]"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              className="fixed inset-0 m-auto max-w-2xl h-fit bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl z-[100] flex flex-col gap-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full"><span dangerouslySetInnerHTML={{ __html: selectedArticle.category }}></span ></span>
                <span className="text-sm text-slate-400 font-semibold"><span dangerouslySetInnerHTML={{ __html: selectedArticle.date }}></span ></span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold font-poppins text-dark leading-snug"><span dangerouslySetInnerHTML={{ __html: selectedArticle.title }}></span ></h2>

              {(selectedArticle.image_url || selectedArticle.image) && (
                <img
                  src={selectedArticle.image_url || selectedArticle.image}
                  alt={selectedArticle.title}
                  className="w-full h-auto max-h-[300px] object-contain rounded-2xl border border-slate-100"
                />
              )}

              <p className="text-slate-600 text-base leading-relaxed text-justify">
                {selectedArticle.desc || selectedArticle.description}
              </p>

              <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                {(selectedArticle.link_url || selectedArticle.link) && (
                  <a
                    href={(selectedArticle.link_url || selectedArticle.link).startsWith('http') || (selectedArticle.link_url || selectedArticle.link).startsWith('/') || (selectedArticle.link_url || selectedArticle.link).startsWith('data:') ? (selectedArticle.link_url || selectedArticle.link) : `https://${(selectedArticle.link_url || selectedArticle.link)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-2.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl text-sm font-bold transition-all flex items-center gap-2"
                  >
                    View Attachment
                  </a>
                )}
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="px-6 py-2.5 bg-slate-100 text-slate-700 hover:bg-primary hover:text-white rounded-xl text-sm font-bold transition-all"
                >
                  Close Article
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
