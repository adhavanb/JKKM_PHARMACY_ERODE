import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearchPlus, FaTimes, FaPlay, FaImage, FaVideo } from 'react-icons/fa';
import Skeleton from '../components/UI/Skeleton';
import SmartImage from '../components/UI/SmartImage';
import { getCache, setCache } from '../utils/apiCache';

const videoGalleryItems = [];

export default function Gallery() {
  const [activeTab, setActiveTab] = useState('photos');
  const [selectedPhotoCategory, setSelectedPhotoCategory] = useState('All');
  const [activeMedia, setActiveMedia] = useState(null);
  const [photoGalleryItems, setPhotoGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const photoCategories = useMemo(() => {
    return ['All', ...new Set(photoGalleryItems.map(item => item.category).filter(Boolean))];
  }, [photoGalleryItems]);

  React.useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    const url = '/api/gallery.php';
    const cached = getCache(url);

    const process = (data) => {
      if (!alive) return;
      if (data.status === 'success') {
        const fetchedGallery = data.data.map(item => ({
          id: item.id,
          category: item.category,
          title: item.title,
          image: item.image_url
        }));
        setPhotoGalleryItems(fetchedGallery);
      }
      setLoading(false);
    };

    if (cached) { process(cached); }
    else {
      fetch(url, { signal: controller.signal })
        .then(res => res.json())
        .then(data => { setCache(url, data); process(data); })
        .catch(err => {
          if (err.name === 'AbortError') return;
          if (alive) setLoading(false);
        });
    }
    return () => { alive = false; controller.abort(); };
  }, []);

  const filteredPhotos = selectedPhotoCategory === 'All'
    ? photoGalleryItems
    : photoGalleryItems.filter(item => item.category === selectedPhotoCategory);

  return (
    <div className="min-h-screen bg-transparent pt-32 pb-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          Media Center
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          Campus Gallery
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          Browse through highlights of our academic laboratories, college events, graduation meets, and green infrastructure.
        </p>
      </div>

      {/* Main Tabs (Photos / Videos) */}
      <div className="max-w-md mx-auto mb-12 flex bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
        <button
          onClick={() => setActiveTab('photos')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'photos' ? 'bg-primary text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FaImage /> Photo Gallery
        </button>
        <button
          onClick={() => setActiveTab('videos')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'videos' ? 'bg-primary text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FaVideo /> Video Gallery
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* PHOTOS VIEW */}
        {activeTab === 'photos' && (
          <motion.div key="photos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* Filter Tabs */}
            <div className="max-w-7xl mx-auto mb-8 flex flex-wrap justify-center gap-2">
              {photoCategories.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedPhotoCategory(cat)}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all border ${
                    selectedPhotoCategory === cat
                      ? 'bg-primary text-white border-primary shadow-md'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                ><span dangerouslySetInnerHTML={{ __html: cat }}></span ></button>
              ))}
            </div>

            {/* Masonry Pinterest Layout */}
            {loading ? (
              <Skeleton type="gallery-grid" count={8} />
            ) : filteredPhotos.length === 0 ? (
              <div className="text-center py-20 text-slate-500">
                <p className="text-lg font-medium">No photos found in this category.</p>
              </div>
            ) : (
            <div className="max-w-7xl mx-auto columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
              {filteredPhotos.map((item) => (
                <motion.div
                  layout
                  key={`photo-${item.id}`}
                  onClick={() => setActiveMedia({ type: 'photo', url: item.image, title: item.title, category: item.category })}
                  className="break-inside-avoid relative w-full mb-6 rounded-3xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 bg-slate-50 flex flex-col"
                >
                  <SmartImage
                    src={item.image}
                    alt={item.title}
                    aspectRatio="auto"
                    containerClassName="w-full h-auto rounded-3xl overflow-hidden"
                    className="w-full object-cover max-h-[360px] group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-dark/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 text-white rounded-3xl z-10">
                    <span className="text-[9px] uppercase font-bold tracking-wider text-accent bg-accent/20 px-2.5 py-1 rounded-md w-fit"><span dangerouslySetInnerHTML={{ __html: item.category }}></span ></span>
                    <h3 className="font-bold text-base font-poppins mt-2 leading-snug"><span dangerouslySetInnerHTML={{ __html: item.title }}></span ></h3>
                    <div className="mt-4 p-3 bg-white/10 rounded-full w-fit backdrop-blur-md text-sm">
                      <FaSearchPlus />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            )}
          </motion.div>
        )}

        {/* VIDEOS VIEW */}
        {activeTab === 'videos' && (
          <motion.div key="videos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto">
            <div className="flex flex-col items-center justify-center py-24 gap-6 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <FaVideo className="text-4xl text-primary" />
              </div>
              <h3 className="text-2xl font-bold font-poppins text-dark">Videos Coming Soon</h3>
              <p className="text-slate-500 text-base max-w-xs">Our video gallery is currently being curated. Please check back soon for campus highlights, events, and more.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Lightbox Modal */}
      <AnimatePresence>
        {activeMedia && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveMedia(null)}
              className="fixed inset-0 bg-dark z-[999] flex items-center justify-center p-4 sm:p-6"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className={`w-full ${activeMedia.type === 'video' ? 'max-w-5xl aspect-video' : 'max-w-4xl'} bg-black border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative flex flex-col justify-end text-white`}
              >
                {/* Close Button */}
                <button
                  onClick={() => setActiveMedia(null)}
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-colors z-50"
                >
                  <FaTimes />
                </button>

                {/* Content */}
                {activeMedia.type === 'photo' ? (
                  <>
                    <SmartImage
                      src={activeMedia.url}
                      alt={activeMedia.title}
                      aspectRatio="auto"
                      containerClassName="w-full h-auto max-h-[75vh]"
                      className="object-contain"
                    />
                    <div className="absolute bottom-0 w-full p-6 bg-gradient-to-t from-black via-black/80 to-transparent">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-accent bg-accent/20 px-3 py-1 rounded-full w-fit mb-2 block"><span dangerouslySetInnerHTML={{ __html: activeMedia.category }}></span ></span>
                      <h3 className="text-lg sm:text-xl font-bold font-poppins"><span dangerouslySetInnerHTML={{ __html: activeMedia.title }}></span ></h3>
                    </div>
                  </>
                ) : (
                  <iframe 
                    src={activeMedia.url} 
                    title={activeMedia.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    allowFullScreen
                  ></iframe>
                )}
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
