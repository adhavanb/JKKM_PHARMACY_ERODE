import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaRegBell } from 'react-icons/fa';
import { getCache, setCache } from '../../utils/apiCache';

export default function GlobalPopup() {
  const [showPopup, setShowPopup] = useState(false);
  const [popupSlides, setPopupSlides] = useState([]);
  const [currentPopupSlide, setCurrentPopupSlide] = useState(0);

  useEffect(() => {
    let alive = true;
    const fetchJson = async (url) => {
      const r = await fetch(url);
      return await r.json();
    };

    Promise.all([
      fetchJson('/api/page_items.php?page_key=home&public=true'),
      fetchJson('/api/content.php?page_key=home&section_key=home-popup')
    ]).then(([itemsRes, pd]) => {
      if (!alive) return;
      if (itemsRes.status === 'success' && Array.isArray(itemsRes.data)) {
        const pSlides = itemsRes.data.filter(item => item.section_key === 'home-popup-slides');
        if (pSlides.length > 0) {
          setPopupSlides(pSlides);
          
          // Show popup automatically on initial load (removed sessionStorage restriction)
          const isEnabled = pd.status !== 'success' || !pd.data || pd.data.subtitle === 'true';
          if (isEnabled) {
            setShowPopup(true);
          }
        }
      }
    }).catch(() => {});

    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!showPopup || popupSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentPopupSlide(prev => (prev + 1) % popupSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [showPopup, popupSlides.length]);

  const nextPopupSlide = () => setCurrentPopupSlide(prev => (prev + 1) % popupSlides.length);
  const prevPopupSlide = () => setCurrentPopupSlide(prev => (prev === 0 ? popupSlides.length - 1 : prev - 1));

  return (
    <>
      {/* FLOATING NOTIFICATION BELL */}
      <button 
        onClick={() => {
          if (popupSlides.length > 0) {
            setShowPopup(true);
          } else {
            alert('No new notifications');
          }
        }}
        className="fixed top-28 right-6 sm:top-32 sm:right-8 z-[90] w-12 h-12 bg-sky-200/60 hover:bg-sky-300/80 backdrop-blur-md border border-white/50 rounded-full flex items-center justify-center shadow-[0_4px_15px_rgba(0,0,0,0.15)] transition-all hover:scale-105"
        aria-label="View Notification"
      >
        <div className="relative">
          <FaRegBell className="w-5 h-5 text-slate-800" />
          {popupSlides.length > 0 && (
             <span className="absolute -top-1 -right-0.5 w-3 h-3 bg-amber-400 rounded-full border border-white shadow-sm animate-pulse"></span>
          )}
        </div>
      </button>

      {/* POPUP NOTIFICATION OVERLAY */}
      <AnimatePresence>
        {showPopup && popupSlides.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative inline-flex justify-center items-center"
              style={{ maxWidth: 'calc(100vw - 120px)', maxHeight: 'calc(100vh - 100px)' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setShowPopup(false)}
                className="absolute -top-12 right-0 md:-right-12 w-10 h-10 bg-white/20 hover:bg-white text-white hover:text-slate-900 rounded-full flex items-center justify-center transition-colors shadow-lg backdrop-blur-md z-10"
                aria-label="Close"
              >
                <FaTimes className="w-5 h-5" />
              </button>

              {popupSlides.length > 1 && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); prevPopupSlide(); }} className="absolute -left-12 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white text-white hover:text-slate-900 rounded-full flex items-center justify-center transition-colors shadow-lg backdrop-blur-md z-10 hidden md:flex">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); nextPopupSlide(); }} className="absolute -right-12 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white text-white hover:text-slate-900 rounded-full flex items-center justify-center transition-colors shadow-lg backdrop-blur-md z-10 hidden md:flex">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                </>
              )}

              <AnimatePresence mode="wait">
                <motion.img
                  key={currentPopupSlide}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  src={popupSlides[currentPopupSlide]?.image_url || popupSlides[currentPopupSlide]?.file_path}
                  alt="Notification"
                  style={{ maxWidth: 'calc(100vw - 120px)', maxHeight: 'calc(100vh - 100px)', width: 'auto', height: 'auto' }}
                  className="object-contain rounded-xl shadow-2xl block"
                />
              </AnimatePresence>

              {popupSlides.length > 1 && (
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
                  {popupSlides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPopupSlide(i)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${i === currentPopupSlide ? 'bg-white scale-125' : 'bg-white/40 hover:bg-white/60'}`}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
