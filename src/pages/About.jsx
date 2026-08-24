import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';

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
    id: 'vision-mission',
    sectionKey: 'about-vision',
    name: 'Vision & Mission',
    title: 'Vision & Mission of the Institution',
    defaultContent: (
      <div className="flex flex-col gap-8">
        <div className="bg-primary/5 border-l-4 border-primary p-6 rounded-r-3xl">
          <h3 className="text-xl font-bold text-dark font-poppins mb-2">Our Vision</h3>
          <p className="text-slate-600 text-base leading-relaxed text-justify">
            Providing excellence in Pharmacy education to cater healthcare needs in community and pharma industries utilizing our profound wisdom in Pharmaceutical Sciences.
          </p>
        </div>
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
  const [activeTab, setActiveTab] = useState('vision-mission');
  const [dbContentMap, setDbContentMap] = useState({});
  const [tabs, setTabs] = useState(defaultTabs);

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
              {(dynamicRecord?.image_url || selectedTab.image) ? (
                <div className="lg:col-span-4 flex flex-col items-center text-center gap-4">
                  <div className="w-64 h-64 rounded-full overflow-hidden border-4 border-slate-100 shadow-lg relative group bg-slate-100">
                    <img
                      src={dynamicRecord?.image_url || selectedTab.image}
                      alt={dynamicRecord?.person_name || selectedTab.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.src = "/assets/images/profile_placeholder.jpg";
                      }}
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
              <div className={(dynamicRecord?.image_url || selectedTab.image) ? 'lg:col-span-8 flex flex-col gap-6' : 'lg:col-span-12 flex flex-col gap-6'}>
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">
                  {dynamicRecord?.title || selectedTab.name || selectedTab.title}
                </h2>
                
                {dynamicRecord?.subtitle && (
                  <p className="text-sm font-bold text-primary uppercase tracking-widest -mt-4 pl-4"><span dangerouslySetInnerHTML={{ __html: dynamicRecord.subtitle }}></span ></p>
                )}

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
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
