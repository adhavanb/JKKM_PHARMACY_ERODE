import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGraduationCap, FaFlask, FaBookReader, FaAward, FaHome, FaGlobe, FaBook, FaArrowRight, FaRegCalendarAlt, FaRegClock, FaMapMarkerAlt, FaTimes, FaRegBell } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

// ─── Static Fallback Data ──────────────────────────────────────────────────────
const DEFAULT_HERO_SLIDES = [
  '/assets/img/carousel-0.jpg',
  '/assets/img/carousel-1.jpg',
  '/assets/img/carousel-2.jpg',
  '/assets/img/carousel-3.jpg',
  '/assets/img/carousel-4.jpg'
];

const DEFAULT_STATS = [
  { value: '2015', label: 'Established Year' },
  { value: '250+', label: 'Acres of Campus' },
  { value: '100%', label: 'Placement Rate' },
  { value: '15+', label: 'Research Projects' },
];

const DEFAULT_FEATURES = [
  {
    title: 'Well Reputation in Pharmacy Education',
    desc: "The reputation is built on various factors that collectively contribute to student's broader healthcare sector. Practical exposure is providing to students for real-world pharmacy practice.",
    icon: <FaHome className="w-8 h-8 text-primary" />,
    theme: 'bg-primary/5 border-primary/10 text-dark hover:shadow-primary/5'
  },
  {
    title: 'Student Success and Outcomes',
    desc: 'The success of graduates, including their performance on licensure exams and their placement in the workforce, is a critical factor in determining the reputation of a pharmacy program.',
    icon: <FaGraduationCap className="w-8 h-8 text-accent" />,
    theme: 'bg-accent/5 border-accent/10 text-dark hover:shadow-accent/5'
  },
  {
    title: 'Facilities and Resources',
    desc: 'Adequate resources and modern facilities for education and research, including well-equipped laboratories and libraries, contribute to an encouraging reputation.',
    icon: <FaGlobe className="w-8 h-8 text-indigo-500" />,
    theme: 'bg-indigo-50/50 border-indigo-100 text-dark hover:shadow-indigo-500/5'
  },
  {
    title: 'Research and Innovation',
    desc: 'Encouraging advancements in pharmaceutical sciences, patient care, and healthcare practices gain recognition within the academic and professional communities.',
    icon: <FaBook className="w-8 h-8 text-rose-500" />,
    theme: 'bg-rose-50/50 border-rose-100 text-dark hover:shadow-rose-500/5'
  }
];

const DEFAULT_COURSES = [
  { name: 'Pharm.D', duration: '6 Years', desc: 'Doctor of Pharmacy - Clinical and hospital-focused professional doctorate.', icon: <FaFlask className="text-white w-6 h-6" />, img: '/assets/img/course-1.jpg' },
  { name: 'B.Pharm', duration: '4 Years', desc: 'Bachelor of Pharmacy - Comprehensive foundation in pharmaceutical sciences.', icon: <FaGraduationCap className="text-white w-6 h-6" />, img: '/assets/img/course-2.jpg' },
  { name: 'M.Pharm', duration: '2 Years', desc: 'Master of Pharmacy - Specialized post-graduate study and advanced research.', icon: <FaBookReader className="text-white w-6 h-6" />, img: '/assets/img/course-3.jpg' },
  { name: 'D.Pharm', duration: '2 Years', desc: 'Diploma in Pharmacy - Fundamental training for community and retail pharmacy.', icon: <FaAward className="text-white w-6 h-6" />, img: '/assets/img/woman-working-pharmacy-wearing-coat.jpg' },
];

const DEFAULT_EVENTS = [
  {
    type: 'Circular',
    date: 'Aug 01 2026',
    title: 'Alumni Teaching Series - Session on AI for Text and Social Data Analysis',
    day: '01 Aug',
    time: '08:00 AM - 10:00 AM',
    location: 'Bangalore Central Campus'
  },
  {
    type: 'Notice',
    date: 'Aug 01 2026',
    title: 'Industry Expert Talk on Statistics and R Language',
    day: '01 Aug',
    time: '09:00 AM - 10:00 AM',
    location: 'Bangalore Central Campus'
  },
  {
    type: 'Circular',
    date: 'Aug 01 2026',
    title: 'SYMPOSIUM 2026 - Designing Workplaces Without Barriers',
    day: '01 Aug',
    time: '12:45 PM - 06:30 PM',
    location: 'Bangalore Central Campus'
  },
  {
    type: 'Newsletter',
    date: 'Aug 11 2026',
    title: 'OCTAVE - The Grand Symphony of Northeast India',
    day: '11 Aug',
    time: '09:00 AM - 05:00 PM',
    location: 'Bangalore Central Campus'
  }
];

const DEFAULT_CIRCULARS = [
  {
    date: 'July 28, 2026',
    title: 'Odd Semester Tuition Fee Remittance Extension',
    desc: 'The deadline for odd semester fee submission has been extended up to August 10, 2026.',
    isNew: true
  },
  {
    date: 'July 15, 2026',
    title: 'Tamil Nadu Dr. M.G.R. Medical University Practical Exams',
    desc: 'The schedule for university practical examinations has been released.',
    isNew: true
  },
  {
    date: 'July 02, 2026',
    title: 'Anti-Ragging Affidavits Submission mandatory',
    desc: 'All newly admitted students must upload anti-ragging affidavits online via the UGC web portal.'
  }
];

const DEFAULT_NEWSLETTERS = [
  { title: 'Vigil Pharm Newsletter - Volume 1, Issue 2', link: '/news' },
  { title: 'Vigil Pharm Newsletter - Main Issue', link: '/news' }
];

// ─── Helper: parse pipe-separated lines from content_text ────────────────────
// Format used in admin for list fields: each line = one item
// Pipe-separated: "title|desc" or "value|label" etc.
function parseLines(text) {
  if (!text) return [];
  return text.split('\n').map(l => l.trim()).filter(Boolean);
}
function parsePairs(text) {
  // Each line: "key|value"
  if (!text) return [];
  return text.split('\n').map(l => {
    const [a, b] = l.split('|').map(s => s?.trim());
    return { a, b };
  }).filter(l => l.a);
}

// ─── Main Home Component ─────────────────────────────────────────────────────
export default function Home() {
  const { theme } = useTheme();
  const isVideoBg = theme?.bgType === 'video' && theme?.bgValue && theme?.bgValue !== '__video__';
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollRef = useRef(null);

  // ── DB-driven section data with defaults ──
  const [heroData, setHeroData] = useState(null);
  const [heroSlides, setHeroSlides] = useState(DEFAULT_HERO_SLIDES);
  const [coreData, setCoreData] = useState(null);
  const [statsData, setStatsData] = useState(null);
  const [aboutData, setAboutData] = useState(null);
  const [visionData, setVisionData] = useState(null);
  const [programsData, setProgramsData] = useState(null);
  const [eventsData, setEventsData] = useState(null);
  const [newsData, setNewsData] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [currentPopupSlide, setCurrentPopupSlide] = useState(0);
  const [pageItems, setPageItems] = useState([]);

  // Fetch all home sections from DB
  useEffect(() => {
    fetch('/api/content.php?page_key=home')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && Array.isArray(resData.data)) {
          const sections = {};
          resData.data.forEach(row => { sections[row.section_key] = row; });
          if (sections['home-hero']) setHeroData(sections['home-hero']);
          if (sections['home-core-strengths']) setCoreData(sections['home-core-strengths']);
          if (sections['home-stats']) setStatsData(sections['home-stats']);
          if (sections['home-about']) setAboutData(sections['home-about']);
          if (sections['home-vision']) setVisionData(sections['home-vision']);
          if (sections['home-programs']) setProgramsData(sections['home-programs']);
          if (sections['home-events']) setEventsData(sections['home-events']);
          if (sections['home-news']) setNewsData(sections['home-news']);
        }
      })
      .catch(() => {});

    // Fetch repeatable items
    fetch('/api/page_items.php?page_key=home&public=true')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && Array.isArray(resData.data)) {
          setPageItems(resData.data);
          
          // Check for popup slides — only show if admin has enabled popup
          const pSlides = resData.data.filter(item => item.section_key === 'home-popup-slides');
          if (pSlides.length > 0 && !sessionStorage.getItem('homePopupDismissed')) {
            // Check if popup is enabled in settings
            fetch('/api/content.php?page_key=home&section_key=home-popup')
              .then(r => r.json())
              .then(pd => {
                const isEnabled = pd.status !== 'success' || !pd.data || pd.data.subtitle === 'true';
                if (isEnabled) setShowPopup(true);
              })
              .catch(() => setShowPopup(true));
          }
        }
      })
      .catch(() => {});

    // Fetch hero slides from dedicated table
    fetch('/api/hero_slides.php')
      .then(res => res.json())
      .then(d => {
        if (d.status === 'success' && Array.isArray(d.data) && d.data.length > 0) {
          const activeSlides = d.data.filter(s => s.is_active == 1);
          if (activeSlides.length > 0) setHeroSlides(activeSlides);
        }
      })
      .catch(() => {});
  }, []);

  // ── Resolve section values (DB data or fallback defaults) ──

  // Determine current slide text
  const currentSlideObj = heroSlides[currentSlide] || {};
  const heroTitle = currentSlideObj.title || heroData?.title || '';
  const heroSubtitle = currentSlideObj.subtitle || heroData?.subtitle || '';
  const heroButtonText = currentSlideObj.button_text || heroData?.button_text || '';
  const heroButtonLink = currentSlideObj.button_link || heroData?.button_link || '';
  const heroBodyText = currentSlideObj.caption || heroData?.content_text || '';

  const getSectionItems = (sectionKey) => pageItems.filter(item => item.section_key === sectionKey);

  // CORE STRENGTHS
  const coreLabel = coreData?.subtitle || 'Our Core Strengths';
  const coreHeading = coreData?.title || 'Commitment to Excellence';
  
  const coreItems = getSectionItems('home-core-strengths');
  const featureCards = coreItems.length > 0
    ? coreItems.map((item, idx) => ({
        ...DEFAULT_FEATURES[idx % DEFAULT_FEATURES.length],
        icon: item.subtitle || DEFAULT_FEATURES[idx % DEFAULT_FEATURES.length].icon,
        title: item.title,
        desc: item.description
      }))
    : DEFAULT_FEATURES;

  // STATS
  let stats = DEFAULT_STATS;
  if (statsData?.content_text) {
    const lines = statsData.content_text.split('\n').filter(l => l.trim());
    if (lines.length > 0) {
      stats = lines.map(line => {
        const parts = line.split('|');
        return {
          value: parts[0] || '',
          label: parts[1] || ''
        };
      });
    }
  }

  // ABOUT: title, subtitle, body content
  const aboutLabel = aboutData?.subtitle || 'About JKKMIHSCP';
  const aboutHeading = aboutData?.title || 'Welcome to the Pioneer of Pharmaceutical Sciences';
  const aboutImage = aboutData?.image_url || '/assets/images/aboutimg.jpg';
  const aboutImage2 = aboutData?.image_url_2 || '/assets/images/bg_1.jpg';
  // content_text: parse paragraphs split by blank-line or double-newline
  const aboutRawText = aboutData?.content_text || '';
  const aboutParagraphs = aboutRawText
    ? aboutRawText.split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
    : [
        'JKK Munirajahh Institute of Health Sciences College of Pharmacy was established in the year 2015, governed by Annai J.K.K. Sampoorani Ammal Charitable Trust. Our primary objective is delivering world-class quality in Education and Training in a structured and systematic manner.',
        'Founded by J.K.K. Munirajahh, a reputed industrialist, technocrat, educationalist par excellence, and philanthropist, the management has completed over 25 years of dedicated service. Spanning a 250-acre richly endowed green campus, our state-of-the-art infrastructural facilities and outstanding educational record set us apart.'
      ];
  // checkmarks: if button_text holds them as "|"-separated list, else defaults
  const aboutCheckmarks = aboutData?.button_text
    ? aboutData.button_text.split('|').map(s => s.trim()).filter(Boolean)
    : ['Qualified Research Faculty', 'Modern Laboratories', 'Best Placement Cell', 'Spacious Green Campus'];

  // VISION & MISSION
  const visionLabel = visionData?.subtitle || 'Purpose & Goals';
  const visionSectionTitle = visionData?.title || 'Vision & Mission';
  let visionCardText = 'Providing excellence in Pharmacy education to cater to healthcare needs in community and pharma industries utilizing our profound wisdom in Pharmaceutical Sciences.';
  let missionItems = [
    'Providing exemplary, professional education and fostering a culture of discipline and professionalism among students.',
    'Cultivating research and leadership qualities to enhance the quality of pharmaceutical care in the community.',
    'Motivating individuals to strive for excellence in delivering healthcare in the field of health sciences.',
    'Encouraging innovative projects in drug information and discovery.'
  ];
  if (visionData?.content_text) {
    const lines = parseLines(visionData.content_text);
    const vLines = lines.filter(l => l.startsWith('V:'));
    const mLines = lines.filter(l => l.startsWith('M:'));
    if (vLines.length) visionCardText = vLines.map(l => l.replace(/^V:\s*/, '')).join(' ');
    if (mLines.length) missionItems = mLines.map(l => l.replace(/^M:\s*/, ''));
  }

  // PROGRAMS
  const programsLabel = programsData?.subtitle || 'Academic Excellence';
  const programsHeading = programsData?.title || 'Programs Offered';
  const programsDesc = programsData?.content_text
    ? parseLines(programsData.content_text).find(l => !l.includes('|'))
    : 'We offer recognized professional pharmaceutical courses designed to prepare students for core clinical, research, and retail pharmaceutical careers.';
  const programItems = getSectionItems('home-programs');
  const courses = programItems.length > 0
    ? programItems.map((item, idx) => ({
        ...DEFAULT_COURSES[idx % DEFAULT_COURSES.length],
        name: item.title,
        duration: item.subtitle,
        desc: item.description,
        img: item.image_url || DEFAULT_COURSES[idx % DEFAULT_COURSES.length].img
      }))
    : DEFAULT_COURSES;

  // EVENTS
  const eventsHeading = eventsData?.title || 'Campus Events';
  const eventItems = getSectionItems('home-events');
  const campusEvents = eventItems.length > 0
    ? eventItems.map(item => {
        const parts = (item.button_text || '').split('|').map(s => s.trim());
        return {
          date: item.subtitle || '',
          title: item.title || '',
          day: parts[0] || '',
          time: parts[1] || '',
          location: parts[2] || '',
          image_url: item.image_url || '',
          link_url: item.link_url || ''
        };
      })
    : DEFAULT_EVENTS;

  // NEWS
  const newsLabel = newsData?.subtitle || 'Info Corner';
  const newsHeading = newsData?.title || 'News & Updates';
  const newsDesc = newsData?.button_text || 'Keep track of recent community campaigns, research announcements, seminars, and official newsletters.';
  
  const newsItems = getSectionItems('home-news');
  let circulars = DEFAULT_CIRCULARS;
  if (newsItems.length > 0) {
      circulars = newsItems.map(item => ({
          date: item.subtitle || '',
          title: item.title || '',
          desc: item.description || '',
          isNew: item.button_text === 'NEW',
          link_url: item.link_url || ''
      }));
  }
  
  // Keep newsletters parsed from content_text if available, since they weren't explicitly migrated to page_items
  let newsletters = DEFAULT_NEWSLETTERS;
  if (newsData?.content_text) {
    const parts = newsData.content_text.split(/\n---+\n/);
    const newsLetterLines = parseLines(parts[1] || '');
    if (newsLetterLines.length) {
      newsletters = newsLetterLines.map(l => {
        const [title, link] = l.split('|').map(s => s?.trim());
        return { title: title || '', link: link || '/news' };
      }).filter(n => n.title);
    }
  }

  // ─── Auto scroll circulars ────────────────────────────────────────────────
  useEffect(() => {
    const scrollContainer = scrollRef.current;
    let animationId;
    let scrollPos = 0;

    const scroll = () => {
      if (scrollContainer) {
        scrollPos += 0.5;
        if (scrollPos >= scrollContainer.scrollHeight / 2) {
          scrollPos = 0;
        }
        scrollContainer.scrollTop = scrollPos;
      }
      animationId = requestAnimationFrame(scroll);
    };

    animationId = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(animationId);
  }, [circulars]);

  // ─── Auto Hero Slider ─────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const nextSlide = () => setCurrentSlide(prev => (prev + 1) % heroSlides.length);
  const prevSlide = () => setCurrentSlide(prev => (prev === 0 ? heroSlides.length - 1 : prev - 1));

  // ─── Auto Popup Slider ────────────────────────────────────────────────────
  const popupSlides = getSectionItems('home-popup-slides');
  useEffect(() => {
    if (!showPopup || popupSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentPopupSlide(prev => (prev + 1) % popupSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [showPopup, popupSlides.length]);

  const nextPopupSlide = () => setCurrentPopupSlide(prev => (prev + 1) % popupSlides.length);
  const prevPopupSlide = () => setCurrentPopupSlide(prev => (prev === 0 ? popupSlides.length - 1 : prev - 1));

  const closePopup = () => {
    setShowPopup(false);
    sessionStorage.setItem('homePopupDismissed', 'true');
  };

  return (
    <div className="relative overflow-hidden w-full bg-transparent">
      {/* POPUP NOTIFICATION OVERLAY */}
      <AnimatePresence>
        {showPopup && popupSlides.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={closePopup}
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
                onClick={closePopup}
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
          {popupSlides.length > 0 && !sessionStorage.getItem('homePopupDismissed') && (
             <span className="absolute -top-1 -right-0.5 w-3 h-3 bg-amber-400 rounded-full border border-white shadow-sm animate-pulse"></span>
          )}
        </div>
      </button>

      {/* 1. HERO SECTION */}
      <section className="relative h-[80vh] sm:h-[88vh] flex items-center justify-center px-6 overflow-hidden select-none">
        {/* Background Slideshow — shows on top of video bg, or as white bg fallback */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{ zIndex: isVideoBg ? 0 : -10 }}
        >
          {/* When video bg: show slides with slight transparency so video peeks through edges */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0 }}
              animate={{ opacity: isVideoBg ? 0.92 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url('${heroSlides[currentSlide]?.image_url || heroSlides[currentSlide]}')` }}
            />
          </AnimatePresence>
          {/* Fallback white bg when no image */}
          {!isVideoBg && <div className="absolute inset-0 bg-white -z-10" />}
        </div>

        {/* Hero Overlay Text (from DB) - Removed per user request */}

        {/* Arrow Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 sm:left-8 z-30 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center font-bold shadow-lg backdrop-blur-sm transition-all active:scale-95"
          aria-label="Previous Slide"
        >←</button>
        <button
          onClick={nextSlide}
          className="absolute right-4 sm:right-8 z-30 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center font-bold shadow-lg backdrop-blur-sm transition-all active:scale-95"
          aria-label="Next Slide"
        >→</button>

        {/* Slide Indicator Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2.5">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-3 h-3 rounded-full transition-all ${
                currentSlide === idx ? 'bg-accent w-7' : 'bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* 4. ABOUT US SECTION */}
      <section id="about" className="py-24 md:py-32 bg-transparent relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-center">
          
          {/* Left: Encapsulated Pill-Shape Images Layout */}
          <div className="relative rounded-full overflow-hidden shadow-2xl border-8 border-white bg-white flex w-full aspect-[16/10] group">
            {/* Left Image */}
            <div className="w-1/2 h-full relative">
              <img
                src={aboutImage}
                alt="About JKKM 1"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                onError={e => { e.target.onerror = null; e.target.src = '/assets/images/aboutimg.jpg'; }}
              />
              <div className="absolute inset-0 bg-purple-900/10 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-50" />
            </div>
            
            {/* Subtle Divider */}
            <div className="w-px h-full bg-white/50 relative z-10 shadow-[0_0_10px_rgba(255,255,255,0.8)]" />

            {/* Right Image */}
            <div className="w-1/2 h-full relative">
              <img
                src={aboutImage2}
                alt="About JKKM 2"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                onError={e => { e.target.onerror = null; e.target.src = '/assets/images/bg_1.jpg'; }}
              />
              <div className="absolute inset-0 bg-cyan-900/10 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-50" />
            </div>
          </div>

          {/* Right: Text Content */}
          <div className="flex flex-col gap-8 bg-transparent">
            <div>
              <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-bold uppercase tracking-widest mb-4">
                <span dangerouslySetInnerHTML={{ __html: aboutLabel }}></span>
              </span>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-dark leading-[1.15]">
                <span dangerouslySetInnerHTML={{ __html: aboutHeading }}></span>
              </h2>
            </div>
            
            <div className="flex flex-col gap-6">
              {aboutParagraphs.map((para, i) => (
                <p key={i} className="text-slate-700 text-lg md:text-xl leading-relaxed">
                  <span dangerouslySetInnerHTML={{ __html: para }}></span>
                </p>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4 p-6 bg-white rounded-3xl shadow-lg border border-slate-100">
              {aboutCheckmarks.map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-primary font-bold text-lg">✓</span>
                  </div>
                  <span className="text-base font-bold text-slate-800">
                    <span dangerouslySetInnerHTML={{ __html: item }}></span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>



      {/* 2. CORE FEATURES SECTION */}
      <section className="py-20 px-6 relative z-10 bg-transparent">
        <div className="max-w-7xl mx-auto flex flex-col gap-12">
          <div className="text-center max-w-xl mx-auto flex flex-col gap-4">
            <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-6 py-2 rounded-full w-fit mx-auto">
              <span dangerouslySetInnerHTML={{ __html: coreLabel }}></span>
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-dark mt-2 leading-tight">
              <span dangerouslySetInnerHTML={{ __html: coreHeading }}></span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featureCards.map((card, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -8 }}
                className={`p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col justify-between items-start gap-6 hover:shadow-2xl transition-all bg-white ${card.theme}`}
              >
                <div className="flex flex-col gap-5">
                  <div className="p-4 rounded-2xl w-fit bg-primary/5 border border-primary/10">
                    {typeof card.icon === 'string' ? (
                      <span dangerouslySetInnerHTML={{ __html: card.icon }} className="text-4xl" />
                    ) : (
                      card.icon
                    )}
                  </div>
                  <h3 className="font-extrabold text-xl leading-snug text-dark">
                    <span dangerouslySetInnerHTML={{ __html: card.title }}></span>
                  </h3>
                  <p className="text-base leading-relaxed text-slate-600">
                    <span dangerouslySetInnerHTML={{ __html: card.desc }}></span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. STATS SECTION */}
      <section className="py-12 bg-white/70 backdrop-blur-sm border-y border-slate-100 relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="text-center">
              <h3 className="text-4xl font-bold font-poppins text-primary"><span dangerouslySetInnerHTML={{ __html: stat.value }}></span ></h3>
              <p className="text-sm font-medium text-slate-500 mt-2"><span dangerouslySetInnerHTML={{ __html: stat.label }}></span ></p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. NEWS & UPDATES */}
      <section className="py-24 bg-slate-50 relative z-10 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-1.5 rounded-full w-fit mx-auto"><span dangerouslySetInnerHTML={{ __html: newsLabel }}></span ></span>
            <h2 className="text-3xl font-bold font-poppins text-dark mt-4"><span dangerouslySetInnerHTML={{ __html: newsHeading }}></span ></h2>
            <p className="text-slate-500 text-xs mt-3"><span dangerouslySetInnerHTML={{ __html: newsDesc }}></span ></p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Circulars List */}
            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-100/50 border border-slate-100 flex flex-col gap-6">
              <h3 className="text-xl font-bold font-poppins text-dark border-b border-slate-100 pb-4">Latest Circulars & Notices</h3>
              <div
                className="flex flex-col gap-6 h-64 overflow-hidden relative"
                onMouseEnter={() => { if(scrollRef.current) scrollRef.current.style.overflowY = 'auto'; }}
                onMouseLeave={() => { if(scrollRef.current) scrollRef.current.style.overflowY = 'hidden'; }}
              >
                <div ref={scrollRef} className="flex flex-col gap-6 h-full overflow-hidden hide-scrollbar pb-10">
                  {[...circulars, ...circulars].map((item, idx) => (
                    <div 
                      key={idx} 
                      className={`flex gap-4 group shrink-0 relative ${item.link_url ? 'cursor-pointer' : ''}`}
                    >
                      {item.link_url && (
                        <a href={item.link_url.startsWith('http') || item.link_url.startsWith('/') || item.link_url.startsWith('data:') ? item.link_url : `https://${item.link_url}`} target="_blank" rel="noreferrer" className="absolute inset-0 z-20" aria-label={`Link for ${item.title}`}></a>
                      )}
                      <div className="flex-shrink-0 w-16 h-16 bg-primary/5 rounded-2xl flex flex-col items-center justify-center border border-primary/10 group-hover:bg-primary group-hover:text-white transition-colors">
                        <span className="text-lg font-bold font-poppins">{(item.date || '').split(' ')[1]?.replace(',', '')}</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest">{(item.date || '').split(' ')[0]}</span>
                      </div>
                      <div className="flex flex-col gap-1 justify-center relative w-full pr-12">
                        <h4 className="text-sm font-bold text-dark group-hover:text-primary transition-colors flex items-center gap-2">
                          {item.title}
                          {item.isNew && (
                            <span className="animate-bounce bg-rose-500 text-white text-[9px] px-2 py-0.5 rounded-full font-black tracking-widest shadow-lg shadow-rose-500/40">
                              NEW
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2"><span dangerouslySetInnerHTML={{ __html: item.desc }}></span ></p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Link to="/news" className="mt-4 text-xs font-bold text-primary flex items-center gap-2 hover:gap-3 transition-all w-fit">
                View All Updates <FaArrowRight />
              </Link>
            </div>

            {/* Newsletters List */}
            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-100/50 border border-slate-100 flex flex-col gap-6">
              <h3 className="text-xl font-bold font-poppins text-dark border-b border-slate-100 pb-4">Vigil Pharm Newsletters</h3>
              <div className="flex flex-col gap-4">
                {newsletters.map((item, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 hover:bg-primary/5 border border-slate-100 hover:border-primary/20 rounded-2xl flex items-center justify-between group transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
                        <FaBook className="w-4 h-4" />
                      </div>
                      <h4 className="text-sm font-bold text-dark group-hover:text-primary transition-colors"><span dangerouslySetInnerHTML={{ __html: item.title }}></span ></h4>
                    </div>
                    <Link to={item.link} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-primary bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm transition-all group-hover:border-primary/30">
                      View details
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
{/* 6.5 CAMPUS EVENTS */}
      <section className="relative py-24 overflow-hidden z-10">
        <div className="absolute inset-0 w-full h-full -z-10">
          <img src="/assets/img/carousel-3.jpg" alt="Campus Event Background" className="w-full h-full object-cover brightness-50" />
          <div className="absolute inset-0 bg-black/60" />
        </div>

        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold font-serif text-white text-center mb-16">
            <span className="text-amber-500">Campus</span> {eventsHeading.replace('Campus ', '')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {campusEvents.map((event, idx) => (
              <div 
                key={idx} 
                className={`bg-white rounded-t-[1.5rem] rounded-br-[1.5rem] rounded-bl-sm border-b-4 border-l-4 border-amber-500 relative flex flex-col h-full overflow-hidden shadow-2xl transition-transform hover:-translate-y-2 group ${event.link_url ? 'cursor-pointer hover:border-primary' : ''}`}
              >
                {event.link_url && (
                  <a href={event.link_url.startsWith('http') || event.link_url.startsWith('/') || event.link_url.startsWith('data:') ? event.link_url : `https://${event.link_url}`} target="_blank" rel="noreferrer" className="absolute inset-0 z-20" aria-label={`Link for ${event.title}`}></a>
                )}
                {event.image_url && (
                  <div className="w-full h-40 overflow-hidden relative shrink-0">
                    <img src={event.image_url} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </div>
                )}

                <div className={`bg-[#0056b3] text-white text-xs font-semibold px-5 py-2.5 w-fit z-10 shadow-md ${event.image_url ? 'absolute top-0 left-0 rounded-br-2xl' : 'rounded-br-2xl'}`}><span dangerouslySetInnerHTML={{ __html: event.date }}></span ></div>

                <div className="p-6 pt-5 flex flex-col flex-grow">
                  <h3 className="text-lg font-bold font-serif text-dark mb-8 leading-snug line-clamp-4 group-hover:text-[#0056b3] transition-colors"><span dangerouslySetInnerHTML={{ __html: event.title }}></span ></h3>

                  <div className="mt-auto flex flex-col gap-3 text-xs font-medium text-slate-700">
                    <div className="flex items-center gap-3">
                      <FaRegCalendarAlt className="text-slate-400 text-sm" />
                      <span><span dangerouslySetInnerHTML={{ __html: event.day }}></span ></span>
                    </div>
                    <div className="flex items-center gap-3">
                      <FaRegClock className="text-slate-400 text-sm" />
                      <span><span dangerouslySetInnerHTML={{ __html: event.time }}></span ></span>
                    </div>
                    <div className="flex items-center gap-3">
                      <FaMapMarkerAlt className="text-slate-400 text-sm" />
                      <span><span dangerouslySetInnerHTML={{ __html: event.location }}></span ></span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PROGRAMS OFFERED */}
      <section id="programs" className="py-24 bg-transparent relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-1.5 rounded-full w-fit mx-auto"><span dangerouslySetInnerHTML={{ __html: programsLabel }}></span ></span>
            <h2 className="text-3xl font-bold font-poppins text-dark mt-4"><span dangerouslySetInnerHTML={{ __html: programsHeading }}></span ></h2>
            <p className="text-slate-500 text-xs mt-3">{programsDesc || 'We offer recognized professional pharmaceutical courses designed to prepare students for core clinical, research, and retail pharmaceutical careers.'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {courses.map((course, idx) => (
              <div
                key={idx}
                className="bg-white/95 backdrop-blur-sm border border-slate-100 hover:border-primary/20 rounded-[2rem] hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden group"
              >
                <div className="relative h-48 overflow-hidden">
                  <img src={course.img} alt={course.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 p-3 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30">{course.icon}</div>
                </div>

                <div className="p-8 flex flex-col flex-grow justify-between">
                  <div>
                    <h3 className="text-xl font-bold font-poppins text-dark group-hover:text-primary transition-colors"><span dangerouslySetInnerHTML={{ __html: course.name }}></span ></h3>
                    <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider"><span dangerouslySetInnerHTML={{ __html: course.duration }}></span ></p>
                    <p className="text-slate-500 text-sm mt-4 leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: course.desc }}></span ></p>
                  </div>
                  <Link to="/admission" className="mt-8 flex items-center gap-2 text-xs font-bold text-primary group-hover:gap-3 transition-all">
                    Apply Now <FaArrowRight />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

          </div>
  );
}
