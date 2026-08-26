import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBook, FaHotel, FaFlask, FaBus, FaUtensils, FaRunning, FaBuilding, FaCheck } from 'react-icons/fa';
import { useParams, useNavigate } from 'react-router-dom';
import { getCache, fetchWithCache } from '../utils/apiCache';

const iconMap = {
  FaBook: <FaBook />,
  FaHotel: <FaHotel />,
  FaFlask: <FaFlask />,
  FaBus: <FaBus />,
  FaUtensils: <FaUtensils />,
  FaRunning: <FaRunning />,
  FaBuilding: <FaBuilding />
};

const DEFAULT_FACILITIES = [
  {
    id: 'hostels',
    name: 'Hostel Accommodations',
    iconName: 'FaHotel',
    images: [
      '/assets/images/gallery/campus4.jpeg',
      '/assets/images/gallery/campus7.jpeg',
      '/assets/images/gallery/campus10.jpeg'
    ],
    desc: 'J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides separate, secure, and modern hostel accommodations for both male and female students. Designed as a comfortable home away from home, our hostels are supervised 24/7 by dedicated resident wardens and security personnel. Each room is spacious, well-ventilated, and equipped with individual study desks, wardrobes, and high-speed Wi-Fi connectivity to support academic endeavors.',
    highlights: [
      'Separate residential blocks for boys and girls with 24/7 security & CCTV surveillance',
      'Hygienic dining halls serving wholesome, nutritious South Indian and North Indian vegetarian meals',
      'Continuous purified RO drinking water and 24-hour uninterrupted power backup',
      'High-speed campus-wide Wi-Fi internet connectivity for digital study resources',
      'Dedicated indoor recreation room, reading halls, and regular medical assistance'
    ]
  },
  {
    id: 'transportation',
    name: 'Transportation Services',
    iconName: 'FaBus',
    images: [
      '/assets/images/gallery/campus10.jpeg',
      '/assets/images/gallery/campus13.jpeg'
    ],
    desc: 'The college operates an extensive fleet of modern, GPS-enabled buses connecting students and staff from prominent locations across Erode, Bhavani, Komarapalayam, Tiruchengode, Salem, Sankagiri, Gobichettipalayam, and neighboring rural regions. Experienced drivers and regular vehicle maintenance ensure a safe, punctual, and hassle-free commute every day.',
    highlights: [
      'Comprehensive route coverage across major towns and transit hubs in Erode & Namakkal districts',
      'GPS-tracked buses with real-time route monitoring for student safety and punctuality',
      'Experienced, licensed drivers and strict compliance with state transport safety guidelines',
      'Affordable seasonal transit passes with flexible pick-up and drop-off points',
      'Emergency transit support and dedicated transportation for clinical postings & NSS camps'
    ]
  },
  {
    id: 'canteen',
    name: 'Canteen & Catering',
    iconName: 'FaUtensils',
    images: [
      '/assets/images/gallery/campus25.jpeg',
      '/assets/images/gallery/campus5.jpeg'
    ],
    desc: 'Our spacious campus food court offers a clean, vibrant dining environment where students and faculty can enjoy hygienic, freshly prepared breakfast, lunch, snacks, and fresh beverages. Operating under strict food safety and nutritional standards, the cafeteria serves affordable and appetizing multi-cuisine dishes catering to diverse dietary preferences.',
    highlights: [
      'Strict adherence to food hygiene, sanitation, and quality standards',
      'Affordable, nutritious breakfast, executive lunch meals, snacks, and fresh fruit juices',
      'Spacious, airy seating capacity accommodating hundreds of students simultaneously',
      'Separate faculty and student dining sections with modern cashless billing options',
      'Eco-friendly waste segregation and stainless steel kitchen infrastructure'
    ]
  },
  {
    id: 'sports',
    name: 'Sports & Athletics',
    iconName: 'FaRunning',
    images: [
      '/assets/images/gallery/campus6.jpeg',
      '/assets/images/gallery/campus14.jpeg'
    ],
    desc: 'Believing that a healthy body houses a sharp mind, JKKMIHSCP offers sprawling outdoor sports grounds and indoor gaming facilities. Under the guidance of qualified Physical Directors, students actively participate in university-level tournaments, inter-collegiate athletic meets, and daily fitness routines that foster sportsmanship, teamwork, and leadership.',
    highlights: [
      'Standard outdoor courts for Cricket, Football, Volleyball, Basketball, and Kabaddi',
      'Indoor sports complex for Badminton, Table Tennis, Chess, and Carrom tournaments',
      'Fully equipped modern fitness gymnasium for strength training and wellness',
      'Annual sports day, institutional tournaments, and inter-collegiate championship training',
      'Dedicated physical directors providing professional coaching and fitness mentoring'
    ]
  },
  {
    id: 'laboratories',
    name: 'Modern Laboratories',
    iconName: 'FaFlask',
    images: [
      '/assets/images/gallery/campus1.jpeg',
      '/assets/images/gallery/campus2.jpeg',
      '/assets/images/gallery/campus3.jpeg',
      '/assets/images/gallery/campus12.jpeg',
      '/assets/images/gallery/campus18.jpeg',
      '/assets/images/gallery/campus19.jpeg'
    ],
    desc: 'Our advanced pharmaceutical laboratories are equipped with sophisticated instruments including Dissolution Test Apparatus, HPLC, UV-Vis Spectrophotometers, Tablet Punching Machines, and Clevenger Distillation Units. Students receive rigorous hands-on training in formulation science, pharmacognostical extraction, synthetic chemistry, and pharmacological evaluation.',
    highlights: [
      'PCI and AICTE compliant specialized departmental laboratories',
      'State-of-the-art Industrial Pharmacy Machine Room with pilot-scale machinery',
      'Central Instrumentation Facility with UV Spectrophotometer, HPLC, and Analytical Balances',
      'Animal simulation software and modern pharmacology experimental setups',
      'Comprehensive safety systems including fume hoods, eye-wash stations, and fire extinguishers'
    ]
  }
];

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
              currentIndex === idx ? 'bg-primary scale-125' : 'bg-white/60 hover:bg-white'
            }`}
          />
        ))}
      </div>

      {/* Prev/Next buttons */}
      {images.length > 1 && (
        <>
          <button
            onClick={() => setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-dark flex items-center justify-center font-bold shadow-md opacity-0 group-hover:opacity-100 transition-opacity text-sm z-10"
          >
            ←
          </button>
          <button
            onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-dark flex items-center justify-center font-bold shadow-md opacity-0 group-hover:opacity-100 transition-opacity text-sm z-10"
          >
            →
          </button>
        </>
      )}

      <div className="absolute bottom-4 left-6 text-slate-700 text-[10px] uppercase font-bold tracking-wider bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-100 shadow-sm z-10">
        {name} &bull; Slide {currentIndex + 1} of {images.length}
      </div>
    </div>
  );
}

export default function Infrastructure() {
  const { tab } = useParams();
  const navigate = useNavigate();

  // Instant cached initialization to prevent blank screen
  const [facilities, setFacilities] = useState(() => {
    const cached = getCache('/api/infrastructure_settings.php');
    if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
      return cached.data;
    }
    return DEFAULT_FACILITIES;
  });

  const [activeTab, setActiveTab] = useState(() => {
    if (tab && DEFAULT_FACILITIES.some(f => f.id === tab)) return tab;
    return 'hostels';
  });

  // Background SWR fetch
  useEffect(() => {
    let alive = true;

    fetchWithCache('/api/infrastructure_settings.php')
      .then(resData => {
        if (alive && resData && resData.status === 'success' && Array.isArray(resData.data) && resData.data.length > 0) {
          setFacilities(resData.data);
        }
      })
      .catch(() => {});

    return () => { alive = false; };
  }, []);

  // Sync tab with URL
  useEffect(() => {
    if (tab && facilities.some(f => f.id === tab)) {
      setActiveTab(tab);
    } else if (tab && DEFAULT_FACILITIES.some(f => f.id === tab)) {
      setActiveTab(tab);
    } else if (facilities.length > 0 && !facilities.some(f => f.id === activeTab)) {
      setActiveTab(facilities[0].id);
    }
  }, [tab, facilities]);

  const handleTabChange = (id) => {
    setActiveTab(id);
    navigate(`/infrastructure/${id}`);
  };

  const selectedFacility = facilities.find(f => f.id === activeTab) || facilities[0] || DEFAULT_FACILITIES[0];

  return (
    <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-12 text-center">
        <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-1.5 rounded-full">
          Campus Tour & Facilities
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-dark mt-4 font-poppins">
          Our Infrastructure
        </h1>
        <p className="text-slate-500 max-w-2xl mx-auto mt-3 text-sm sm:text-base">
          Exploring our 250-acre green campus equipped with modern lecture classrooms, advanced laboratories, residential hostels, and student welfare facilities.
        </p>
      </div>

      {/* Responsive Tabs Navigation */}
      <div className="max-w-6xl mx-auto mb-10">
        <div className="bg-white p-2 sm:p-3 border border-slate-100 rounded-2xl sm:rounded-[2rem] shadow-sm flex flex-wrap items-center justify-center gap-2">
          {facilities.map((fac) => {
            const isActive = activeTab === fac.id;
            return (
              <button
                key={fac.id}
                onClick={() => handleTabChange(fac.id)}
                className={`py-3 px-4 sm:px-5 text-xs sm:text-sm font-bold rounded-xl sm:rounded-2xl flex items-center justify-center gap-2.5 transition-all ${
                  isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/25 scale-100'
                    : 'text-slate-600 hover:text-primary hover:bg-slate-50'
                }`}
              >
                <span className="text-base shrink-0">{iconMap[fac.iconName] || <FaBuilding />}</span>
                <span>{fac.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Display Active Details Card */}
      <div className="max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          {selectedFacility && (
            <motion.div
              key={selectedFacility.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-white border border-slate-100 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 lg:p-12 shadow-xl shadow-slate-200/40 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center"
            >
              {/* Image Slider */}
              <FacilityImageSlider images={selectedFacility.images} name={selectedFacility.name} />

              {/* Text Description */}
              <div className="flex flex-col gap-5">
                <div>
                  <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-1">
                    Facility Overview
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold font-poppins text-dark border-l-4 border-primary pl-3">
                    {selectedFacility.name}
                  </h2>
                </div>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed text-justify">
                  {selectedFacility.desc}
                </p>

                {selectedFacility.highlights && selectedFacility.highlights.length > 0 && (
                  <div className="mt-2">
                    <h3 className="text-xs uppercase tracking-wider font-bold text-dark mb-3">
                      Key Highlights & Amenities
                    </h3>
                    <ul className="flex flex-col gap-2.5 text-slate-600 text-xs sm:text-sm">
                      {selectedFacility.highlights.map((hl, idx) => (
                        <li key={idx} className="flex gap-2.5 items-start">
                          <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                            ✓
                          </span>
                          <span className="leading-relaxed">{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
