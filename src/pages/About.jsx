import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
  FaUniversity, FaUserTie, FaCompass, FaBookOpen, FaFilePdf, 
  FaCheckCircle, FaUserCheck, FaArrowDown
} from 'react-icons/fa';
import SmartImage from '../components/UI/SmartImage';
import Skeleton from '../components/UI/Skeleton';
import { getCache, fetchWithCache } from '../utils/apiCache';

// Helper to extract list items from dynamic editor HTML / text cleanly
function extractMissionItems(htmlContent) {
  if (!htmlContent) return [];
  const temp = document.createElement('div');
  temp.innerHTML = htmlContent;
  
  const lis = temp.getElementsByTagName('li');
  if (lis.length > 0) {
    return Array.from(lis)
      .map(li => li.textContent.trim())
      .filter(t => t && !/^vision\s*:/i.test(t) && !/^mission\s*:/i.test(t));
  }
  
  const ps = temp.getElementsByTagName('p');
  if (ps.length > 0) {
    return Array.from(ps)
      .map(p => p.textContent.trim())
      .filter(t => t && !/^vision\s*:/i.test(t) && !/^mission\s*:/i.test(t));
  }
  
  const text = temp.innerHTML.replace(/<br\s*\/?>/gi, '\n');
  temp.innerHTML = text;
  return (temp.textContent || '')
    .split('\n')
    .map(l => l.trim())
    .filter(t => t && !/^vision\s*:/i.test(t) && !/^mission\s*:/i.test(t));
}

// Helper to extract clean vision statement
function extractVisionText(dynamicRecord) {
  if (dynamicRecord?.subtitle && dynamicRecord.subtitle.trim().length > 10) {
    return dynamicRecord.subtitle.trim();
  }
  if (dynamicRecord?.content_text) {
    const vMatch = dynamicRecord.content_text.match(/Vision:\s*([^\n\r]+)/i);
    if (vMatch && vMatch[1]) {
      return vMatch[1].trim();
    }
  }
  return 'Providing excellence in Pharmacy education to cater to healthcare needs in community and pharma industries utilizing our profound wisdom in Pharmaceutical Sciences.';
}

const TABS_CONFIG = [
  {
    id: 'vision-mission',
    sectionKey: 'about-vision',
    aliases: ['vision-mission', 'vision', 'mission'],
    name: 'Vision & Mission',
    title: 'Vision and Mission',
    icon: <FaCompass className="w-4 h-4" />
  },
  {
    id: 'about-college',
    sectionKey: 'about-college',
    aliases: ['about-college', 'about'],
    name: 'About College & Prospectus',
    title: 'About JKKMIHSCP',
    icon: <FaUniversity className="w-4 h-4" />
  },
  {
    id: 'founder-message',
    sectionKey: 'about-founder',
    aliases: ['founder-message', 'founder'],
    name: "Founder's Message",
    title: "Dr. J.K.K. Munirajah M.Tech., Bolton (D.Lit)",
    role: "Founder & Visionary",
    defaultImage: "/assets/images/Founder.jpg",
    icon: <FaUserTie className="w-4 h-4" />
  },
  {
    id: 'chairman-message',
    sectionKey: 'about-chairman',
    aliases: ['chairman-message', 'chairman'],
    name: "Chairman's Message",
    title: "Mrs. Vasanthakumari Munirajah",
    role: "Managing Trustee & Chairman",
    defaultImage: "/assets/images/Chairman.jpg",
    icon: <FaUserCheck className="w-4 h-4" />
  },
  {
    id: 'secretary-message',
    sectionKey: 'about-secretary',
    aliases: ['secretary-message', 'secretary'],
    name: "Secretary's Message",
    title: "Mrs. M. Kasthuripriya MBA",
    role: "Secretary",
    defaultImage: "/assets/images/Secretary.jpg",
    icon: <FaUserTie className="w-4 h-4" />
  },
  {
    id: 'principal-message',
    sectionKey: 'about-principal',
    aliases: ['principal-message', 'principal'],
    name: "Principal's Message",
    title: "Dr. P. Perumal M.Pharm., Ph.D., FIC.",
    role: "Professor & Principal",
    defaultImage: "/assets/images/Principal.jpeg",
    icon: <FaUserTie className="w-4 h-4" />
  }
];

export default function About() {
  const { tab } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Initialize from instant cache (0ms load) if available
  const [dbContentMap, setDbContentMap] = useState(() => {
    const cached = getCache('/api/content.php?page_key=about');
    if (cached && Array.isArray(cached.data)) {
      const map = {};
      cached.data.forEach(item => { map[item.section_key] = item; });
      return map;
    }
    return null;
  });

  const [prospectusLink, setProspectusLink] = useState('/assets/Files/PROSPECTUS.pdf');

  // Fetch live SQL content for about page with SWR
  useEffect(() => {
    let alive = true;

    fetchWithCache('/api/content.php?page_key=about')
      .then((resData) => {
        if (alive && resData && resData.status === 'success' && Array.isArray(resData.data)) {
          const map = {};
          resData.data.forEach((item) => {
            map[item.section_key] = item;
          });
          setDbContentMap(map);
        }
      })
      .catch(() => {});

    fetchWithCache('/api/documents.php?category=Prospectus')
      .then(resData => {
        if (alive && resData && resData.status === 'success' && Array.isArray(resData.data) && resData.data.length > 0) {
          setProspectusLink(resData.data[0].file_path || '/assets/Files/PROSPECTUS.pdf');
        }
      })
      .catch(() => {});

    return () => { alive = false; };
  }, []);

  // Determine current tab from URL parameter
  const currentTabId = tab || location.pathname.split('/').pop() || 'vision-mission';
  const matchedTab = TABS_CONFIG.find(t => t.aliases.includes(currentTabId)) || TABS_CONFIG[0];
  const dynamicRecord = dbContentMap ? dbContentMap[matchedTab.sectionKey] : null;

  const handleTabChange = (targetId) => {
    navigate(`/about/${targetId}`);
  };

  const isLeaderTab = ['founder-message', 'chairman-message', 'secretary-message', 'principal-message'].includes(matchedTab.id);
  const isVisionMission = matchedTab.id === 'vision-mission';
  const isAboutCollege = matchedTab.id === 'about-college';

  const visionText = extractVisionText(dynamicRecord);
  const missionItems = extractMissionItems(dynamicRecord?.content_text);

  return (
    <div className="min-h-screen bg-slate-50/50 py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Header Banner */}
      <div className="max-w-6xl mx-auto mb-10 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-3.5 py-1.5 rounded-full">
          About JKKMIHSCP
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-dark mt-3 font-poppins">
          {matchedTab.name}
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-2 text-sm">
          Discover the history, leadership, and vision driving our pharmaceutical excellence.
        </p>
      </div>

      {/* Interactive Tabs Menu */}
      <div className="max-w-5xl mx-auto mb-10">
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {TABS_CONFIG.map((t) => {
            const isActive = matchedTab.id === t.id;
            return (
              <button
                key={t.id}
                onClick={() => handleTabChange(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/25 scale-100'
                    : 'text-slate-600 hover:text-primary hover:bg-slate-50'
                }`}
              >
                {t.icon}
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area Displaying Selected SQL Record */}
      <div className="max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={matchedTab.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-100 shadow-xl shadow-slate-200/40"
          >
            
            {/* Loading Skeleton if no data cached yet */}
            {dbContentMap === null ? (
              <div className="flex flex-col gap-6">
                <Skeleton type="about-content" />
              </div>
            ) : (
              <>
                {/* 1. VISION & MISSION TAB */}
                {isVisionMission && (
                  <div className="flex flex-col gap-8">
                    {/* Vision Block */}
                    <div className="bg-primary/5 border-l-4 border-primary p-6 sm:p-8 rounded-r-3xl">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                          <FaCompass className="w-4 h-4" />
                        </div>
                        <h3 className="text-xl font-bold text-dark font-poppins">Our Vision</h3>
                      </div>
                      <p className="text-slate-700 text-base leading-relaxed text-justify">
                        {visionText}
                      </p>
                    </div>

                    {/* Mission Block */}
                    <div className="bg-accent/5 border-l-4 border-accent p-6 sm:p-8 rounded-r-3xl">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
                          <FaCheckCircle className="w-4 h-4" />
                        </div>
                        <h3 className="text-xl font-bold text-dark font-poppins">Our Mission</h3>
                      </div>
                      <ul className="flex flex-col gap-3.5 text-slate-700 text-sm sm:text-base leading-relaxed text-justify">
                        {(missionItems.length > 0 ? missionItems : [
                          'Providing exemplary, professional education and to foster a culture of discipline and professionalism among students.',
                          'Cultivating research and leadership qualities among the students and pharmacy professionals to enhance the quality of pharmaceutical care in the community.',
                          'Motivating individuals to strive for excellence in delivering healthcare in the field of health sciences.',
                          'To encourage innovative projects in drug information and discovery.'
                        ]).map((item, idx) => (
                          <li key={idx} className="flex gap-3 items-start">
                            <FaCheckCircle className="text-accent mt-1 shrink-0 w-4 h-4" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* 2. ABOUT COLLEGE & PROSPECTUS TAB */}
                {isAboutCollege && (
                  <div className="flex flex-col gap-6">
                    <div className="border-l-4 border-primary pl-4">
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-dark font-poppins">
                        {dynamicRecord?.title || 'About JKKMIHSCP'}
                      </h2>
                      <span className="text-xs font-bold text-primary uppercase tracking-widest block mt-1">
                        {dynamicRecord?.subtitle || 'Who We Are'}
                      </span>
                    </div>

                    <div className="text-slate-700 text-base leading-relaxed space-y-4 text-justify">
                      {dynamicRecord?.content_text ? (
                        <div 
                          dangerouslySetInnerHTML={{ __html: dynamicRecord.content_text }} 
                          className="prose prose-slate max-w-none"
                        />
                      ) : (
                        <>
                          <p>
                            JKK Munirajahh Institute of Health Sciences College of Pharmacy was established in the year 2015, governed by Annai J.K.K. Sampoorani Ammal Charitable Trust. Our primary objective is delivering world-class quality in Education and Training in a structured and systematic manner.
                          </p>
                          <p>
                            Founded by Dr. J.K.K. Munirajahh, a reputed industrialist, technocrat, educationalist par excellence, and philanthropist, the management has completed over 25 years of dedicated service. Spanning a 250-acre richly endowed green campus, our state-of-the-art infrastructural facilities and outstanding educational record set us apart.
                          </p>
                        </>
                      )}
                    </div>

                    {/* Quick Facts Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-4">
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                        <span className="text-2xl font-extrabold text-primary block">2015</span>
                        <span className="text-xs font-semibold text-slate-500">Established Year</span>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                        <span className="text-2xl font-extrabold text-primary block">250+</span>
                        <span className="text-xs font-semibold text-slate-500">Acres Green Campus</span>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                        <span className="text-2xl font-extrabold text-primary block">PCI / MGR</span>
                        <span className="text-xs font-semibold text-slate-500">Recognized & Affiliated</span>
                      </div>
                    </div>

                    {/* Prospectus Download Card */}
                    <div className="mt-4 p-6 bg-primary/5 rounded-2xl border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 text-left">
                        <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 shadow-md">
                          <FaFilePdf className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-dark text-base">Institutional Prospectus</h4>
                          <p className="text-xs text-slate-500">Download complete admission brochure, infrastructure & course guide.</p>
                        </div>
                      </div>
                      <a
                        href={prospectusLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all shrink-0"
                      >
                        <FaArrowDown className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* 3. LEADERSHIP PERSON MESSAGES TAB */}
                {isLeaderTab && (
                  <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-center md:items-start">
                    {/* Person Image Card */}
                    <div className="w-full md:w-5/12 max-w-sm shrink-0">
                      <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-slate-100">
                        <SmartImage
                          src={dynamicRecord?.image_url || matchedTab.defaultImage}
                          alt={dynamicRecord?.person_name || matchedTab.title}
                          aspectRatio="aspect-[3/4]"
                          className="w-full h-full object-cover"
                          fallbackSrc={matchedTab.defaultImage}
                        />
                      </div>
                      <div className="text-center mt-4">
                        <h3 className="text-lg sm:text-xl font-extrabold text-dark font-poppins">
                          {dynamicRecord?.person_name || matchedTab.title}
                        </h3>
                        <p className="text-xs sm:text-sm font-semibold text-primary mt-0.5">
                          {dynamicRecord?.designation || matchedTab.role}
                        </p>
                      </div>
                    </div>

                    {/* Person Message Body */}
                    <div className="w-full md:w-7/12 flex flex-col gap-4 text-justify">
                      <div className="border-l-4 border-primary pl-4 mb-2">
                        <h3 className="text-xl sm:text-2xl font-extrabold text-dark font-poppins">
                          {matchedTab.name}
                        </h3>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                          JKKM Leadership
                        </span>
                      </div>

                      <div className="text-slate-700 text-sm sm:text-base leading-relaxed space-y-4">
                        {dynamicRecord?.content_text ? (
                          <div 
                            dangerouslySetInnerHTML={{ __html: dynamicRecord.content_text }} 
                            className="prose prose-slate max-w-none text-justify"
                          />
                        ) : (
                          <p>
                            We warmly welcome you to JKK Munirajahh Institute of Health Sciences College of Pharmacy. Our commitment is providing world-class pharmaceutical education with high moral standards, research excellence, and clinical leadership.
                          </p>
                        )}
                      </div>
                    </div>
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
