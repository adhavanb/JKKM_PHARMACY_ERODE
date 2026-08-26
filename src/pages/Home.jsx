import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGraduationCap, FaFlask, FaBookReader, FaAward, FaHome, FaGlobe, FaBook, FaArrowRight, FaRegCalendarAlt, FaRegClock, FaMapMarkerAlt, FaTimes, FaRegBell } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import Skeleton from '../components/UI/Skeleton';
import SmartImage from '../components/UI/SmartImage';
import { getCache, setCache, fetchWithCache } from '../utils/apiCache';

// ─── Static Fallback Data ──────────────────────────────────────────────────────
const DEFAULT_HERO_SLIDES = [
  '/assets/img/carousel-0.jpg',
  '/assets/img/carousel-1.jpg',
  '/assets/img/carousel-2.jpg',
  '/assets/img/carousel-3.jpg',
  '/assets/img/carousel-4.jpg'
];

const DEFAULT_STATS = [
  { value: '2015', label: 'B.Pharm & D.Pharm' },
  { value: '2020', label: 'Pharm.D' },
  { value: '2021', label: 'M.Pharm' },
  { value: '2,500+', label: 'Outgoing Students' },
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
  const [slideDirection, setSlideDirection] = useState('next');
  const scrollRef = useRef(null);

  // ── Preload cached data for 0ms instant render ──
  const initialContentCache = getCache('/api/content.php?page_key=home');
  const initialSections = {};
  if (initialContentCache && Array.isArray(initialContentCache.data)) {
    initialContentCache.data.forEach(row => { initialSections[row.section_key] = row; });
  }
  const initialItemsCache = getCache('/api/page_items.php?page_key=home&public=true');
  const initialSlidesCache = getCache('/api/hero_slides.php');
  const initialSettingsCache = getCache('/api/settings.php');

  // ── DB-driven section data ──
  const [heroData, setHeroData] = useState(initialSections['home-hero'] || null);
  const [heroSlides, setHeroSlides] = useState(() => {
    if (initialSlidesCache && Array.isArray(initialSlidesCache.data) && initialSlidesCache.data.length > 0) {
      const active = initialSlidesCache.data.filter(s => s.is_active == 1);
      return active.length > 0 ? active : DEFAULT_HERO_SLIDES;
    }
    return null;
  });
  const [coreData, setCoreData] = useState(initialSections['home-core-strengths'] || null);
  const [statsData, setStatsData] = useState(initialSections['home-stats'] || null);
  const [aboutData, setAboutData] = useState(initialSections['home-about'] || null);
  const [visionData, setVisionData] = useState(initialSections['home-vision'] || null);
  const [programsData, setProgramsData] = useState(initialSections['home-programs'] || null);
  const [eventsData, setEventsData] = useState(initialSections['home-events'] || null);
  const [newsData, setNewsData] = useState(initialSections['home-news'] || null);
  const [pageItems, setPageItems] = useState(initialItemsCache?.data || null);
  const [settingsData, setSettingsData] = useState(initialSettingsCache?.data || null);

  // ── Parallel fetch all home data with SWR ──
  useEffect(() => {
    let alive = true;

    Promise.allSettled([
      fetchWithCache('/api/content.php?page_key=home'),
      fetchWithCache('/api/page_items.php?page_key=home&public=true'),
      fetchWithCache('/api/hero_slides.php'),
      fetchWithCache('/api/settings.php'),
    ]).then(([contentRes, itemsRes, slidesRes, settingsRes]) => {
      if (!alive) return;

      // 1. Content sections
      if (contentRes.status === 'fulfilled') {
        const resData = contentRes.value;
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
      }

      // 2. Page items
      if (itemsRes.status === 'fulfilled') {
        const resData = itemsRes.value;
        if (resData.status === 'success' && Array.isArray(resData.data)) {
          setPageItems(resData.data);
        } else {
          setPageItems([]);
        }
      } else {
        setPageItems([]);
      }

      // 3. Hero slides
      if (slidesRes.status === 'fulfilled') {
        const d = slidesRes.value;
        if (d.status === 'success' && Array.isArray(d.data) && d.data.length > 0) {
          const activeSlides = d.data.filter(s => s.is_active == 1);
          setHeroSlides(activeSlides.length > 0 ? activeSlides : DEFAULT_HERO_SLIDES);
        } else {
          setHeroSlides(DEFAULT_HERO_SLIDES);
        }
      } else {
        setHeroSlides(DEFAULT_HERO_SLIDES);
      }

      // 4. Global Settings
      if (settingsRes.status === 'fulfilled') {
        const d = settingsRes.value;
        if (d.status === 'success' && d.data) {
          setSettingsData(d.data);
        }
      }
    });

    return () => { alive = false; };
  }, []);

  // ── Resolve section values (DB data or fallback defaults) ──
  // pageItems null = still loading; [] = loaded but empty
  const isPageItemsLoading = pageItems === null;
  const isHeroLoading = heroSlides === null;

  // Determine current slide text (safe against null)
  const currentSlideObj = heroSlides ? (heroSlides[currentSlide] || {}) : {};
  const heroTitle = currentSlideObj.title || heroData?.title || '';
  const heroSubtitle = currentSlideObj.subtitle || heroData?.subtitle || '';
  const heroButtonText = currentSlideObj.button_text || heroData?.button_text || '';
  const heroButtonLink = currentSlideObj.button_link || heroData?.button_link || '';
  const heroBodyText = currentSlideObj.caption || heroData?.content_text || '';

  const getSectionItems = (sectionKey) => (pageItems || []).filter(item => item.section_key === sectionKey);

  // CORE STRENGTHS
  const coreLabel = coreData?.subtitle || 'Our Core Strengths';
  const coreHeading = coreData?.title || 'Commitment to Excellence';
  
  const coreItems = getSectionItems('home-core-strengths');
  const featureCards = !isPageItemsLoading
    ? (coreItems.length > 0
        ? coreItems.map((item, idx) => ({
            ...DEFAULT_FEATURES[idx % DEFAULT_FEATURES.length],
            icon: item.subtitle || DEFAULT_FEATURES[idx % DEFAULT_FEATURES.length].icon,
            title: item.title,
            desc: item.description
          }))
        : DEFAULT_FEATURES)
    : null; // null = still loading

  // STATS — null while loading, DEFAULT_STATS after fetch if no DB data
  let stats = null;
  if (!isPageItemsLoading) {
    stats = DEFAULT_STATS;
    if (statsData?.content_text) {
      const lines = statsData.content_text.split('\n').filter(l => l.trim());
      if (lines.length > 0) {
        stats = lines.map(line => {
          const parts = line.split('|');
          return { value: parts[0] || '', label: parts[1] || '' };
        });
      }
    }
  }

  // ABOUT: title, subtitle, body content
  const aboutLabel = aboutData?.subtitle || 'About JKKMIHSCP';
  const aboutHeading = aboutData?.title || 'Welcome to the Pioneer of Pharmaceutical Sciences';
  const cleanImg = (url, fallback) => (url && typeof url === 'string' && url.trim() !== '') ? url.trim() : fallback;
  const aboutImage = cleanImg(aboutData?.image_url, '/assets/images/aboutimg.jpg');
  const aboutImage2 = cleanImg(aboutData?.image_url_2, '/assets/images/bg_1.jpg');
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

  // PROGRAMS — null while loading
  const programsLabel = programsData?.subtitle || 'Academic Excellence';
  const programsHeading = programsData?.title || 'Programs Offered';
  const programsDesc = programsData?.content_text
    ? parseLines(programsData.content_text).find(l => !l.includes('|'))
    : 'We offer recognized professional pharmaceutical courses designed to prepare students for core clinical, research, and retail pharmaceutical careers.';
  const programItems = getSectionItems('home-programs');
  const courses = !isPageItemsLoading
    ? (programItems.length > 0
        ? programItems.map((item, idx) => ({
            ...DEFAULT_COURSES[idx % DEFAULT_COURSES.length],
            name: item.title,
            duration: item.subtitle,
            desc: item.description,
            img: item.image_url || DEFAULT_COURSES[idx % DEFAULT_COURSES.length].img
          }))
        : DEFAULT_COURSES)
    : null; // null = still loading

  // EVENTS — null while loading
  const eventsHeading = eventsData?.title || 'Campus Events';
  const eventItems = getSectionItems('home-events');
  const campusEvents = !isPageItemsLoading
    ? (eventItems.length > 0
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
        : DEFAULT_EVENTS)
    : null; // null = still loading

  // NEWS — null while loading
  const newsLabel = newsData?.subtitle || 'Info Corner';
  const newsHeading = newsData?.title || 'News & Updates';
  const newsDesc = newsData?.button_text || 'Keep track of recent community campaigns, research announcements, seminars, and official newsletters.';
  
  const newsItems = getSectionItems('home-news');
  const circulars = !isPageItemsLoading
    ? (newsItems.length > 0
        ? newsItems.map(item => ({
            date: item.subtitle || '',
            title: item.title || '',
            desc: item.description || '',
            isNew: item.button_text === 'NEW',
            link_url: item.link_url || ''
          }))
        : DEFAULT_CIRCULARS)
    : null; // null = still loading
  
  // Newsletters
  let newsletters = newsData === null ? null : DEFAULT_NEWSLETTERS;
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

  // ─── Auto scroll circulars (only when data is ready) ──────────────────────
  useEffect(() => {
    if (!circulars) return;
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

  // ─── Auto Hero Slider (only when slides are loaded) ───────────────────────
  useEffect(() => {
    if (!heroSlides || heroSlides.length === 0) return;
    const current = heroSlides[currentSlide] || {};
    if (current.media_type === 'video') return; // Videos use onEnded instead of timeout

    const timer = setTimeout(() => {
      setSlideDirection('next');
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearTimeout(timer);
  }, [heroSlides, currentSlide]);

  const nextSlide = () => {
    if (heroSlides) {
      setSlideDirection('next');
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }
  };

  const prevSlide = () => {
    if (heroSlides) {
      setSlideDirection('prev');
      setCurrentSlide(prev => (prev === 0 ? heroSlides.length - 1 : prev - 1));
    }
  };



  return (
    <div className="relative overflow-hidden w-full bg-transparent">
      {/* 1. HERO SECTION */}
      <section className="relative h-[80vh] sm:h-[88vh] flex items-center justify-center px-6 overflow-hidden select-none">
        {/* Background Slideshow (Z-Index 0 to keep videos & images fully visible) */}
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden bg-slate-900">
          {isHeroLoading ? (
            /* Shimmer skeleton while hero slides are loading */
            <div className="absolute inset-0 w-full h-full skeleton-shimmer" />
          ) : (
            <AnimatePresence initial={false}>
              <motion.div
                key={currentSlide}
                initial={{ x: slideDirection === 'next' ? '100%' : '-100%', opacity: 1 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: slideDirection === 'next' ? '-100%' : '100%', opacity: 1 }}
                transition={{ type: "tween", duration: 0.6, ease: "easeInOut" }}
                className="absolute inset-0 w-full h-full"
              >
                {(() => {
                  const currentSlideData = heroSlides ? heroSlides[currentSlide] : null;
                  const slideUrl = typeof currentSlideData === 'string' ? currentSlideData : (currentSlideData?.image_url || '');
                  const isVideoSlide = (currentSlideData?.media_type === 'video') || (/\.(mp4|webm|ogg|mov)$/i.test(slideUrl));

                  if (isVideoSlide) {
                    return (
                      <div className="w-full h-full relative bg-slate-950">
                        <video
                          key={slideUrl}
                          src={slideUrl}
                          ref={(el) => {
                            if (el) {
                              el.muted = true;
                              el.defaultMuted = true;
                              el.play().catch(() => {});
                            }
                          }}
                          className="w-full h-full object-cover"
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="auto"
                          onEnded={nextSlide}
                        />
                        <div className="absolute inset-0 bg-black/25 pointer-events-none" />
                      </div>
                    );
                  }

                  return (
                    <picture className="w-full h-full block relative">
                      {currentSlideData?.mobile_media_url && (
                        <source media="(max-width: 767px)" srcSet={currentSlideData.mobile_media_url} />
                      )}
                      <img
                        src={slideUrl || '/assets/img/carousel-0.jpg'}
                        alt="Hero slide"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = "/assets/img/carousel-0.jpg";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/15 pointer-events-none" />
                    </picture>
                  );
                })()}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Arrow Controls — hidden while loading */}
        {!isHeroLoading && (
          <>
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
          </>
        )}

        {/* Slide Indicator Dots */}
        {!isHeroLoading && (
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
        )}
      </section>

      {/* 4. ABOUT US SECTION */}
      <section id="about" className="py-24 md:py-32 bg-transparent relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-center">
          
          {/* Left: Encapsulated Pill-Shape Images Layout */}
          <div className="relative rounded-full overflow-hidden shadow-2xl border-8 border-white bg-white flex w-full aspect-[16/10] group">
            {aboutData === null ? (
               <div className="w-full h-full skeleton-shimmer" />
            ) : (
              <>
                {/* Left Image */}
                <div className="w-1/2 h-full relative">
              <SmartImage
                src={aboutImage}
                alt="About JKKM 1"
                aspectRatio=""
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                containerClassName="w-full h-full rounded-none"
                fallbackSrc="/assets/images/aboutimg.jpg"
              />
              <div className="absolute inset-0 bg-purple-900/10 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-50 pointer-events-none" />
            </div>
            
            {/* Subtle Divider */}
            <div className="w-px h-full bg-white/50 relative z-10 shadow-[0_0_10px_rgba(255,255,255,0.8)]" />

            {/* Right Image */}
            <div className="w-1/2 h-full relative">
              <SmartImage
                src={aboutImage2}
                alt="About JKKM 2"
                aspectRatio=""
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                containerClassName="w-full h-full rounded-none"
                fallbackSrc="/assets/images/bg_1.jpg"
              />
              <div className="absolute inset-0 bg-cyan-900/10 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-50 pointer-events-none" />
            </div>
          </>
        )}
      </div>

          {/* Right: Text Content */}
          {aboutData === null ? (
            <div className="flex flex-col gap-8 bg-transparent">
              <Skeleton type="about-content" />
            </div>
          ) : (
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
          )}
        </div>
      </section>

      {/* 4.5 COLLEGE VIDEO SHOWCASE (Removed per user request) */}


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

          {featureCards === null ? (
            <Skeleton type="card" count={4} />
          ) : (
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
          )}
        </div>
      </section>

      {/* 3. STATS SECTION */}
      <section className="py-12 bg-white/70 backdrop-blur-sm border-y border-slate-100 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          {stats === null ? (
            <Skeleton type="stat-bar" count={4} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, idx) => (
                <div key={idx} className="text-center">
                  <h3 className="text-4xl font-bold font-poppins text-primary"><span dangerouslySetInnerHTML={{ __html: stat.value }}></span ></h3>
                  <p className="text-sm font-medium text-slate-500 mt-2"><span dangerouslySetInnerHTML={{ __html: stat.label }}></span ></p>
                </div>
              ))}
            </div>
          )}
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
              {circulars === null ? (
                <div className="h-64"><Skeleton type="circular-item" count={3} /></div>
              ) : (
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
                            <span dangerouslySetInnerHTML={{ __html: item.title }}></span>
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
              )}
              <Link to="/news" className="mt-4 text-xs font-bold text-primary flex items-center gap-2 hover:gap-3 transition-all w-fit">
                View All Updates <FaArrowRight />
              </Link>
            </div>

            {/* Newsletters List */}
            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-100/50 border border-slate-100 flex flex-col gap-6">
              <h3 className="text-xl font-bold font-poppins text-dark border-b border-slate-100 pb-4">Vigil Pharm Newsletters</h3>
              <div className="flex flex-col gap-4">
                {newsletters === null ? (
                  <div className="h-24"><Skeleton type="circular-item" count={2} /></div>
                ) : (
                  newsletters.map((item, idx) => (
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
                  ))
                )}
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

          {campusEvents === null ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => <div key={i} className="skeleton-shimmer h-64 rounded-[1.5rem]" />)}
            </div>
          ) : (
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
                    <SmartImage src={event.image_url} alt={event.title} aspectRatio="16/10" containerClassName="w-full h-full rounded-none" className="group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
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
          )}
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

          {courses === null ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1,2,3,4].map(i => <div key={i} className="skeleton-shimmer h-80 rounded-[2rem]" />)}
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {courses.map((course, idx) => (
              <div
                key={idx}
                className="bg-white/95 backdrop-blur-sm border border-slate-100 hover:border-primary/20 rounded-[2rem] hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden group"
              >
                <div className="relative h-48 overflow-hidden">
                  <SmartImage src={course.img} alt={course.name} aspectRatio="16/10" containerClassName="w-full h-full rounded-none" className="group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" />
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
          )}
        </div>
      </section>

    </div>
  );
}
