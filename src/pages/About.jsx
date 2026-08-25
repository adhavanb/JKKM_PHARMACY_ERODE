import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import SmartImage from '../components/UI/SmartImage';

// Helper to extract list items from dynamic editor HTML robustly
function extractMissionItems(htmlContent) {
  if (!htmlContent) return [];
  
  const temp = document.createElement('div');
  temp.innerHTML = htmlContent;
  
  // Try <li> elements first
  const lis = temp.getElementsByTagName('li');
  if (lis.length > 0) {
    return Array.from(lis).map(li => li.textContent.trim()).filter(Boolean);
  }
  
  // Try <p> elements next
  const ps = temp.getElementsByTagName('p');
  if (ps.length > 0) {
    return Array.from(ps).map(p => p.textContent.trim()).filter(Boolean);
  }
  
  // Fall back to newline or <br> splitting
  const text = temp.innerHTML.replace(/<br\s*\/?>/gi, '\n');
  temp.innerHTML = text;
  return (temp.textContent || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
}


const defaultTabs = [
  {
    id: 'about-college',
    sectionKey: 'about-college',
    name: 'About College & Prospectus',
    title: 'About JKKMIHSCP',
    defaultContent: (
      <div className="flex flex-col gap-6 text-slate-600 text-base leading-relaxed text-justify">
        <p>
          The J.K.K.Munirajah Institute of Health Sciences College of Pharmacy (JKKMIHSCP) was established in the year 2015, under the auspices of Annai J.K.K. Sampoorani Ammal Charitable Trust. The college is recognized by the Government of Tamil Nadu and affiliated to The Tamil Nadu Dr. MGR Medical University, Chennai, approved by the Pharmacy Council of India (PCI) and All India Council for Technical Education (AICTE), New Delhi.
        </p>
        <p>
          JKKMIHSCP is located in Thookkanaikanpalayam, Gobi Taluk, Erode district. (T.N.Palayam is routed on the Sathyamangalam to Bhavani highway, 8 Kms from Gobichettipalayam). Agriculture and textile industries contribute majorly to the economy of the district. The town is situated at 213 meters (699ft) above sea level surrounded by the Western Ghats. The Lakshmi Hayagreevar temple is located in the proximity of the campus. The location is a picturesque, breezy natural campus with the aroma of Western Ghats befitting the ideal study atmosphere in a highly hygienic and non-polluted ambience.
        </p>
        <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 mt-2">
          <h4 className="font-bold text-primary font-poppins text-lg mb-2">Our Vision</h4>
          <p className="text-slate-700">
            To be a premier educational institution that practices quality pedagogy, encourages innovation and research in field of pharmaceutical sciences, along with instilling good values in the development of students into valuable global citizens at college level.
          </p>
        </div>
      </div>
    )
  },
  {
    id: 'vision',
    sectionKey: 'about-vision',
    name: 'Our Vision',
    title: 'Our Vision',
    defaultContent: (
      <div className="bg-primary/5 border-l-4 border-primary p-6 rounded-r-3xl">
        <h3 className="text-xl font-bold text-dark font-poppins mb-2">Our Vision</h3>
        <p className="text-slate-600 text-base leading-relaxed text-justify">
          Providing excellence in Pharmacy education to cater healthcare needs in community and pharma industries utilizing our profound wisdom in Pharmaceutical Sciences.
        </p>
      </div>
    )
  },
  {
    id: 'mission',
    sectionKey: 'about-vision',
    name: 'Our Mission',
    title: 'Our Mission',
    defaultContent: (
      <div className="bg-accent/5 border-l-4 border-accent p-6 rounded-r-3xl">
        <h3 className="text-xl font-bold text-dark font-poppins mb-4">Our Mission</h3>
        <ul className="flex flex-col gap-4 text-slate-600 text-base leading-relaxed text-justify">
          <li className="flex gap-3">
            <span className="text-accent font-bold">✓</span>
            <span>Providing exemplary, professional education and to foster a culture of discipline and professionalism among students.</span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent font-bold">✓</span>
            <span>Cultivating research and leadership qualities among the students and pharmacy professionals to enhance the quality of pharmaceutical care in the community.</span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent font-bold">✓</span>
            <span>Motivating individuals to strive for excellence in delivering healthcare in the field of health sciences.</span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent font-bold">✓</span>
            <span>To encourage innovative projects in drug information and discovery.</span>
          </li>
        </ul>
      </div>
    )
  },
  {
    id: 'founder-message',
    sectionKey: 'about-founder',
    name: "Founder's Message",
    title: "Dr. J.K.K. Munirajah M.Tech., Bolton (D.Lit)",
    role: "Founder & Visionary",
    image: "/assets/images/Founder.jpg",
    defaultContent: (
      <div className="flex flex-col gap-4 text-slate-600 text-base leading-relaxed text-justify">
        <p className="font-semibold text-dark">
          Dr. J.K.K.Munirajah, M.Tech (Bolton)., D.Litt., — Correspondent & Managing Trustee
        </p>
        <p>
          Dr. J.K.K.Munirajah, a leading educationist, philanthropist and Industrialist of Komarapalayam town, Namakkal Dt, Tamilnadu, India is the founder, Chairman and Managing Trustee of Annai J.K.K.Sampoorani Ammal Charitable Trust established in the year 1972.
        </p>
      </div>
    )
  },
  {
    id: 'chairman-message',
    sectionKey: 'about-chairman',
    name: "Chairman's Message",
    title: "Mrs. Vasanthakumari Munirajah",
    role: "Managing Trustee & Chairman",
    image: "/assets/images/Chairman.jpg",
    defaultContent: (
      <div className="flex flex-col gap-4 text-slate-600 text-base leading-relaxed text-justify">
        <p>
          Empowering youth with value-based healthcare education and modern pharmaceutical research facilities.
        </p>
      </div>
    )
  },
  {
    id: 'secretary-message',
    sectionKey: 'about-secretary',
    name: "Secretary's Message",
    title: "Mr. O.S. Jayabal",
    role: "Secretary",
    image: "/assets/images/Secretary.jpg",
    defaultContent: (
      <div className="flex flex-col gap-4 text-slate-600 text-base leading-relaxed text-justify">
        <p>
          Providing state-of-the-art infrastructure and placement opportunities for pharmaceutical scholars.
        </p>
      </div>
    )
  },
  {
    id: 'principal-message',
    sectionKey: 'about-principal',
    name: "Principal's Message",
    title: "Dr. P. Perumal M.Pharm., Ph.D.",
    role: "Principal",
    image: "/assets/images/Principal.jpeg",
    defaultContent: (
      <div className="flex flex-col gap-4 text-slate-600 text-base leading-relaxed text-justify">
        <p>
          Welcome to J.K.K. Nattraja College of Pharmacy. We are committed to academic excellence, discipline, and research.
        </p>
      </div>
    )
  }
];

export default function About() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('about-college');
  const [dbContentMap, setDbContentMap] = useState({});
  const [tabs, setTabs] = useState(defaultTabs);
  const [prospectusLink, setProspectusLink] = useState('/assets/Files/PROSPECTUS.pdf');

  useEffect(() => {
    fetch('/api/documents.php?category=Prospectus')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && Array.isArray(resData.data) && resData.data.length > 0) {
          setProspectusLink(resData.data[0].file_path || '/assets/Files/PROSPECTUS.pdf');
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch('/api/content.php?page_key=about')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && Array.isArray(resData.data)) {
          const map = {};
          resData.data.forEach((item) => {
            map[item.section_key] = item;
          });
          setDbContentMap(map);
        }
      })
      .catch(() => {});

    // Fetch dynamic submenus from Menu Builder
    fetch('/api/menu_settings.php')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.data)) {
          const parent = data.data.find(item => 
            item.name.toLowerCase().includes('about') || 
            (item.dropdown && item.dropdown.some(sub => sub.path.startsWith('/about/')))
          );
          if (parent && Array.isArray(parent.dropdown)) {
            const dynamicTabs = parent.dropdown.map(sub => {
              const tabId = sub.path.split('/').pop();
              const existing = defaultTabs.find(t => t.id === tabId);
              if (existing) {
                return { ...existing, name: sub.name };
              }
              return {
                id: tabId,
                sectionKey: `about-${tabId}`,
                name: sub.name,
                title: sub.name
              };
            });
            setTabs(dynamicTabs);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const pathSegments = location.pathname.split('/');
    const lastSegment = pathSegments[pathSegments.length - 1];
    const matchingTab = tabs.find((t) => t.id === lastSegment);
    if (matchingTab) {
      setActiveTab(matchingTab.id);
    }
  }, [location, tabs]);

  const selectedTab = tabs.find((t) => t.id === activeTab) || tabs[0];
  const dynamicRecord = dbContentMap[selectedTab.sectionKey];

  const handleTabChange = (id) => {
    setActiveTab(id);
    navigate(`/about/${id}`);
  };

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          About Us
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          Who We Are
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          Discover the history, pillars, and leadership messages driving academic excellence in pharmacy.
        </p>
      </div>

      {/* Tabs Row */}
      <div className="max-w-6xl mx-auto mb-12 flex flex-wrap gap-2 justify-center bg-white p-2 border border-slate-100 rounded-3xl shadow-sm">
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

      {/* Tab Contents */}
      <div className="max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          {selectedTab && (
            <motion.div
              key={selectedTab.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100/50 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
            >
              {/* Portrait Side */}
              {['vision-mission', 'vision', 'mission'].includes(activeTab) ? (
                dynamicRecord?.image_url ? (
                  <div className="lg:col-span-5 w-full overflow-hidden border border-slate-100 rounded-3xl shadow-lg relative group bg-slate-50">
                    <SmartImage
                      src={dynamicRecord.image_url}
                      alt="Vision & Mission"
                      aspectRatio="4/3"
                      containerClassName="w-full h-full rounded-3xl"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ) : null
              ) : (dynamicRecord?.image_url || selectedTab.image) ? (
                <div className="lg:col-span-4 flex flex-col items-center text-center gap-4">
                  <div className="w-64 h-64 rounded-full overflow-hidden border-4 border-slate-100 shadow-lg relative group bg-slate-100">
                    <SmartImage
                      src={dynamicRecord?.image_url || selectedTab.image}
                      alt={dynamicRecord?.person_name || selectedTab.title}
                      aspectRatio="1/1"
                      containerClassName="w-full h-full rounded-full"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackSrc="/assets/images/profile_placeholder.jpg"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-dark text-lg font-poppins">
                      {dynamicRecord?.person_name || selectedTab.title}
                    </h3>
                    <span className="text-primary text-sm font-semibold uppercase tracking-wider block mt-1">
                      {dynamicRecord?.designation || selectedTab.role}
                    </span>
                  </div>
                </div>
              ) : null}

              {/* Text Side */}
              <div className={
                ['vision-mission', 'vision', 'mission'].includes(activeTab)
                  ? (dynamicRecord?.image_url ? 'lg:col-span-7 flex flex-col gap-6' : 'lg:col-span-12 flex flex-col gap-6')
                  : ((dynamicRecord?.image_url || selectedTab.image) ? 'lg:col-span-8 flex flex-col gap-6' : 'lg:col-span-12 flex flex-col gap-6')
              }>
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">
                  {dynamicRecord?.title || selectedTab.name || selectedTab.title}
                </h2>
                
                {!['vision-mission', 'vision', 'mission'].includes(activeTab) && dynamicRecord?.subtitle && (
                  <p className="text-sm font-bold text-primary uppercase tracking-widest -mt-4 pl-4"><span dangerouslySetInnerHTML={{ __html: dynamicRecord.subtitle }}></span ></p>
                )}

                {['vision-mission', 'vision', 'mission'].includes(activeTab) ? (
                  (() => {
                    const visionText = dynamicRecord?.subtitle || 'Providing excellence in Pharmacy education to cater healthcare needs in community and pharma industries utilizing our profound wisdom in Pharmaceutical Sciences.';
                    const missionRaw = dynamicRecord?.content_text || '';
                    
                    let missionItemsList = [
                      'Providing exemplary, professional education and to foster a culture of discipline and professionalism among students.',
                      'Cultivating research and leadership qualities among the students and pharmacy professionals to enhance the quality of pharmaceutical care in the community.',
                      'Motivating individuals to strive for excellence in delivering healthcare in the field of health sciences.',
                      'To encourage innovative projects in drug information and discovery.'
                    ];
                    
                    if (missionRaw) {
                      const extracted = extractMissionItems(missionRaw);
                      if (extracted.length > 0) {
                        missionItemsList = extracted;
                      }
                    }
                    
                    return (
                      <div className="flex flex-col gap-8">
                        {/* Vision Block */}
                        {(activeTab === 'vision-mission' || activeTab === 'vision') && (
                          <div className="bg-primary/5 border-l-4 border-primary p-6 rounded-r-3xl">
                            <h3 className="text-xl font-bold text-dark font-poppins mb-2">Our Vision</h3>
                            <p className="text-slate-600 text-base leading-relaxed text-justify">
                              {visionText}
                            </p>
                          </div>
                        )}
                        
                        {/* Mission Block */}
                        {(activeTab === 'vision-mission' || activeTab === 'mission') && (
                          <div className="bg-accent/5 border-l-4 border-accent p-6 rounded-r-3xl">
                            <h3 className="text-xl font-bold text-dark font-poppins mb-4">Our Mission</h3>
                            <ul className="flex flex-col gap-4 text-slate-600 text-base leading-relaxed text-justify">
                              {missionItemsList.map((item, idx) => (
                                <li key={idx} className="flex gap-3 items-start">
                                  <span className="text-accent font-bold mt-1 shrink-0">✓</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <>
                    {dynamicRecord?.content_text ? (
                      <div
                        className="flex flex-col gap-6 text-slate-600 text-base leading-relaxed text-justify"
                        style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
                        dangerouslySetInnerHTML={{
                          __html: dynamicRecord.content_text
                            .replace(/&nbsp;/g, ' ')
                            .replace(/\u00a0/g, ' ')
                        }}
                      />
                    ) : (
                      selectedTab.defaultContent
                    )}

                    {activeTab === 'about-college' && (
                      <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">Official College Prospectus</h4>
                          <p className="text-slate-400 text-xs mt-0.5">Download syllabus, rules, guidelines, and admission structure.</p>
                        </div>
                        <a
                          href={prospectusLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary-dark text-white shadow-md shadow-primary/20 transition-all text-sm font-bold rounded-xl"
                        >
                          <span>Download Prospectus</span>
                          <span>↓</span>
                        </a>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
