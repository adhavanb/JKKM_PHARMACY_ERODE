import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBook, FaHotel, FaFlask, FaBus, FaUtensils, FaRunning, FaBuilding } from 'react-icons/fa';
import { useParams, useNavigate } from 'react-router-dom';

const iconMap = {
  FaBook: <FaBook />,
  FaHotel: <FaHotel />,
  FaFlask: <FaFlask />,
  FaBus: <FaBus />,
  FaUtensils: <FaUtensils />,
  FaRunning: <FaRunning />,
  FaBuilding: <FaBuilding />
};

function FacilityImageSlider({ images, name }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [images]);

  if (!images || images.length === 0) return null;

  return (
    <div className="w-full h-80 sm:h-96 rounded-[2rem] overflow-hidden relative border border-slate-100 shadow-lg group bg-slate-100">
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={images[currentIndex]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          alt={name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = "/assets/images/aboutimg.jpg";
          }}
        />
      </AnimatePresence>
      
      {/* Navigation Indicators */}
      <div className="absolute bottom-4 right-6 flex gap-2 z-10">
        {images.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`w-2.5 h-2.5 rounded-full transition-all ${
              currentIndex === idx ? 'bg-primary scale-120' : 'bg-white/60 hover:bg-white'
            }`}
          />
        ))}
      </div>

      {/* Prev/Next buttons */}
      {images.length > 1 && (
        <>
          <button
            onClick={() => setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-dark flex items-center justify-center font-bold shadow opacity-0 group-hover:opacity-100 transition-opacity text-sm"
          >
            ←
          </button>
          <button
            onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-dark flex items-center justify-center font-bold shadow opacity-0 group-hover:opacity-100 transition-opacity text-sm"
          >
            →
          </button>
        </>
      )}

      <div className="absolute bottom-4 left-6 text-slate-700 text-[10px] uppercase font-bold tracking-wider bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-100 shadow-sm">
        {name} Slide {currentIndex + 1}
      </div>
    </div>
  );
}

export default function Infrastructure() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('library');

  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/infrastructure_settings.php')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && resData.data) {
          setFacilities(resData.data);
          
          // Verify tab exists in new data, else default
          if (tab && resData.data.some(f => f.id === tab)) {
            setActiveTab(tab);
          } else if (resData.data.length > 0) {
            setActiveTab(resData.data[0].id);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [tab]);

  const handleTabChange = (id) => {
    setActiveTab(id);
    navigate(`/infrastructure/${id}`);
  };

  const selectedFacility = facilities.find(f => f.id === activeTab);

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          Campus Tour
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          Our Infrastructure
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          Exploring our 250-acre green campus equipped with modern lecture classrooms, advanced laboratories, and student support facilities.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500">Loading infrastructure data...</div>
      ) : facilities.length === 0 ? (
        <div className="text-center py-20 text-slate-500">No infrastructure data found.</div>
      ) : (
        <>
          {/* Grid tabs on mobile, horizontal row on desktop */}
      <div className="max-w-6xl mx-auto mb-12 grid grid-cols-2 sm:grid-cols-3 lg:flex lg:justify-between gap-3 bg-white p-3 border border-slate-100 rounded-[2rem] shadow-sm">
        {facilities.map((fac) => (
          <button
            key={fac.id}
            onClick={() => handleTabChange(fac.id)}
            className={`flex-1 py-4 px-4 text-sm font-bold rounded-2xl flex items-center justify-center gap-3 transition-all ${
              activeTab === fac.id
                ? 'bg-primary text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="text-base shrink-0">{iconMap[fac.iconName] || iconMap.FaBuilding}</span>
            <span><span dangerouslySetInnerHTML={{ __html: fac.name }}></span ></span>
          </button>
        ))}
      </div>

      {/* Display Active Details */}
      <div className="max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          {selectedFacility && (
            <motion.div
              key={selectedFacility.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100/50 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
            >
              {/* Image Slider */}
              <FacilityImageSlider images={selectedFacility.images} name={selectedFacility.name} />

              {/* Text Description */}
              <div className="flex flex-col gap-6">
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4"><span dangerouslySetInnerHTML={{ __html: selectedFacility.name }}></span ></h2>
                <p className="text-slate-600 text-base leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: selectedFacility.desc }}></span ></p>

                <div>
                  <h3 className="text-sm uppercase tracking-wider font-bold text-dark mb-4">Highlights & Amenities</h3>
                  <ul className="flex flex-col gap-3 text-slate-500 text-sm">
                    {selectedFacility.highlights.map((hl, idx) => (
                      <li key={idx} className="flex gap-3">
                        <span className="text-primary font-bold">✓</span>
                        <span className="leading-relaxed"><span dangerouslySetInnerHTML={{ __html: hl }}></span ></span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
        </>
      )}

    </div>
  );
}
