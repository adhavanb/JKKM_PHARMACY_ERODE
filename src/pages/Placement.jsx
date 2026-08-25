import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaUserTie, FaBuilding, FaBriefcase, FaGraduationCap, FaChevronRight } from 'react-icons/fa';
import Skeleton from '../components/UI/Skeleton';
import SmartImage from '../components/UI/SmartImage';

const recruiters = [
  "Sun Pharmaceutical Industries Ltd.", "Mimulus Laboratories Ltd.", "Dr. Reddy's Laboratories Ltd.",
  "Aurobindo Pharma Ltd.", "Sunglow Pharmaceuticals pvt Ltd.", "Kniss Laboratories pvt Ltd.",
  "Glenmark Pharmaceuticals Ltd.", "Alkem Laboratories Ltd.", "Zydus Lifesciences Ltd.",
  "Torrent Pharmaceuticals Ltd.", "Mankind Pharma Ltd.", "Intas Pharmaceuticals Ltd.",
  "Micro Labs Ltd.", "Apex Laboratories Pvt. Ltd.", "Sai Mirra Innopharma Pvt. Ltd.",
  "Fourrts (India) Laboratories Pvt. Ltd.", "Orchid Pharma Ltd.", "Biocon Ltd.",
  "Hetero Drugs Ltd.", "Apollo Hospitals", "Kauvery Hospital"
];

const careerSectors = [
  {
    title: "Pharmaceutical Industry",
    icon: <FaBuilding className="text-3xl text-primary mb-4" />,
    jobs: ["Production & Manufacturing", "Research & Development (R&D)", "Formulation & Development", "Quality Assurance (QA)", "Quality Control (QC)", "Packaging & Technology Transfer", "Validation", "Regulatory Affairs"]
  },
  {
    title: "Clinical & Healthcare",
    icon: <FaUserTie className="text-3xl text-secondary mb-4" />,
    jobs: ["Hospital Pharmacy", "Clinical Pharmacy", "Community Pharmacy", "Clinical Research", "Pharmacovigilance", "Medical Writing", "Medical Coding", "Drug Information Services"]
  },
  {
    title: "Biotechnology & Life Sciences",
    icon: <FaBriefcase className="text-3xl text-accent mb-4" />,
    jobs: ["Biotechnology Companies", "Biopharmaceutical Industry", "Vaccine Development", "Molecular Biology Research", "Bioinformatics"]
  },
  {
    title: "Government Sector",
    icon: <FaBuilding className="text-3xl text-primary mb-4" />,
    jobs: ["Central and State Government Departments", "Government Hospitals", "Public Sector Undertakings (PSUs)", "Drug Control Administration", "Public Health Programmes", "Government Research Organizations"]
  },
  {
    title: "Research & Academia",
    icon: <FaGraduationCap className="text-3xl text-secondary mb-4" />,
    jobs: ["Universities and Higher Education Institutions", "Research Institutes", "Scientific Organizations", "Teaching and Academic Research", "Research Fellowships"]
  },
  {
    title: "Corporate & Business",
    icon: <FaUserTie className="text-3xl text-accent mb-4" />,
    jobs: ["Pharmaceutical Marketing", "Product Management", "Sales & Business Development", "Healthcare Consulting", "Supply Chain & Logistics"]
  },
  {
    title: "Entrepreneurship",
    icon: <FaBriefcase className="text-3xl text-primary mb-4" />,
    jobs: ["Retail Pharmacy", "Wholesale Drug Distribution", "Pharmaceutical Start-ups", "Herbal and Nutraceutical Industries", "Consultancy Services"]
  },
  {
    title: "Global Opportunities",
    icon: <FaBuilding className="text-3xl text-secondary mb-4" />,
    jobs: ["Multinational Pharmaceutical Companies", "International Clinical Research Organizations (CROs)", "International Healthcare Institutions", "Global Research Organizations", "Overseas Employment Opportunities"]
  }
];

export default function Placement() {
  const [activeSector, setActiveSector] = useState(0);
  const [pageItems, setPageItems] = useState(null); // null = loading
  const [dynamicRecord, setDynamicRecord] = useState(null);

  React.useEffect(() => {
    fetch('/api/content.php?page_key=placement&section_key=placement-overview')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && resData.data) {
          setDynamicRecord(resData.data);
        }
      })
      .catch(() => {});

    fetch('/api/page_items.php?page_key=placement&public=true')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && Array.isArray(resData.data)) {
          setPageItems(resData.data);
        } else {
          setPageItems([]);
        }
      })
      .catch(() => setPageItems([]));
  }, []);

  const getSectionItems = (sectionKey) => (pageItems || []).filter(item => item.section_key === sectionKey);

  const recruiterItems = pageItems ? getSectionItems('placement-recruiters') : null;
  const dynamicRecruiters = recruiterItems
    ? (recruiterItems.length > 0 
        ? recruiterItems.map(item => item.title)
        : recruiters)
    : null; // null = loading

  const sectorItems = pageItems ? getSectionItems('placement-sectors') : null;
  const dynamicCareerSectors = sectorItems
    ? (sectorItems.length > 0
        ? sectorItems.map((item, idx) => ({
            title: item.title,
            icon: careerSectors[idx % careerSectors.length].icon, // retain static icons
            jobs: (item.description || '').split('|').filter(Boolean)
          }))
        : careerSectors)
    : null; // null = loading

  return (
    <div className="min-h-screen bg-transparent pt-32 pb-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full"
        >
          Career Placement Cell
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins"
        >
          Placement & Training
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-3xl mx-auto mt-4 text-sm leading-relaxed"
        >
          Explore diverse career opportunities in the pharmaceutical, healthcare, biotechnology, research, and allied sectors. This page provides information on job openings, recruitment drives, internships, and career opportunities for pharmacy graduates and professionals.
        </motion.p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column */}
        <div className="lg:col-span-1 flex flex-col gap-8">
          {/* Placement Officer Profile */}
          {dynamicRecord === null ? (
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl flex flex-col items-center gap-4">
              <Skeleton type="avatar" />
              <div className="h-6 w-3/4 skeleton-shimmer rounded" />
              <div className="h-4 w-1/2 skeleton-shimmer rounded" />
              <Skeleton type="text" lines={3} />
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50 flex flex-col items-center text-center"
            >
              <div className="w-36 h-36 bg-primary/10 rounded-full flex items-center justify-center mb-6 overflow-hidden border-4 border-white shadow-lg shrink-0">
                <SmartImage src={dynamicRecord.image_url} alt="Placement Officer" aspectRatio="1/1" containerClassName="w-full h-full rounded-full" className="object-cover" />
              </div>
              <h3 className="text-2xl font-bold font-poppins text-dark">
                {dynamicRecord?.person_name || 'Dr. S. Lokeswar, Pharm.D.'}
              </h3>
              <span className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">
                {dynamicRecord?.designation || 'Placement Officer'}
              </span>
              <p className="text-base text-slate-500 mt-4 leading-relaxed mb-4 text-center">
                <span dangerouslySetInnerHTML={{
                  __html: (dynamicRecord?.content_text || 'Committed to guiding students towards successful careers in the pharmaceutical, healthcare, clinical research and allied sectors.')
                    .replace(/&nbsp;/g, ' ')
                    .replace(/\u00a0/g, ' ')
                }} />
              </p>
              {dynamicRecord?.button_link && (
                <a 
                  href={dynamicRecord.button_link} 
                  target="_blank" 
                  rel="noreferrer"
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white font-bold rounded-xl text-base transition-all border border-indigo-100"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {dynamicRecord?.button_text || 'Placement Report'}
                </a>
              )}
            </motion.div>
          )}

          {/* Job Openings / Career Sectors Menu */}
          {dynamicCareerSectors === null ? (
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl flex flex-col gap-3">
              <div className="h-6 w-32 skeleton-shimmer rounded mb-2" />
              {[1, 2, 3, 4].map(i => <div key={i} className="skeleton-shimmer h-12 rounded-xl" />)}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50"
            >
              <h3 className="text-xl font-bold font-poppins text-dark mb-4 border-b border-slate-50 pb-4">Job Openings & Sectors</h3>
              <div className="flex flex-col gap-2">
                {dynamicCareerSectors.map((sector, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSector(idx)}
                    className={`flex items-center justify-between p-4 rounded-xl text-left text-base font-bold transition-all ${
                      activeSector === idx 
                        ? 'bg-primary text-white shadow-md' 
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span dangerouslySetInnerHTML={{ __html: sector.title }}></span>
                    {activeSector === idx && <FaChevronRight className="text-sm" />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 flex flex-col gap-12">
          {/* Active Sector Details */}
          {dynamicCareerSectors === null ? (
            <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl flex flex-col gap-6">
              <div className="flex gap-4 items-center">
                <div className="w-16 h-16 skeleton-shimmer rounded-2xl" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-8 w-48 skeleton-shimmer rounded" />
                  <div className="h-4 w-32 skeleton-shimmer rounded" />
                </div>
              </div>
              <Skeleton type="text" lines={5} />
            </div>
          ) : (
            <motion.div
              key={activeSector}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 sm:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50"
            >
              <div className="flex items-start gap-6 border-b border-slate-100 pb-8 mb-8">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center shrink-0 border border-slate-100">
                  {dynamicCareerSectors[activeSector]?.icon}
                </div>
                <div>
                  <h2 className="text-3xl font-bold font-poppins text-dark">
                    {dynamicCareerSectors[activeSector]?.title}
                  </h2>
                  <p className="text-slate-500 text-base mt-2">Explore diverse career opportunities in this sector.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {dynamicCareerSectors[activeSector]?.jobs.map((job, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/30 transition-colors">
                    <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                    <span className="text-sm md:text-base font-bold text-slate-700"><span dangerouslySetInnerHTML={{ __html: job }}></span ></span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Major Recruiters */}
          {dynamicRecruiters === null ? (
            <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl flex flex-col gap-4 animate-pulse">
              <div className="h-8 w-44 skeleton-shimmer rounded mb-2" />
              <div className="h-4 w-full skeleton-shimmer rounded" />
              <div className="h-4 w-3/4 skeleton-shimmer rounded mb-4" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="h-10 w-24 skeleton-shimmer rounded-full" />
                ))}
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-8 sm:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50"
            >
              <h2 className="text-3xl font-bold font-poppins text-dark mb-4">Major Recruiters</h2>
              <p className="text-slate-600 text-base mb-8 leading-relaxed">
                Our students have been successfully recruited by leading pharmaceutical companies, hospitals, and clinical research organizations. The Placement Cell continuously collaborates with these institutions to enhance students' employability.
              </p>
              
              <div className="flex flex-wrap gap-3">
                {dynamicRecruiters.map((recruiter, idx) => (
                  <span 
                    key={idx} 
                    className="px-5 py-3 bg-slate-50 border border-slate-100 rounded-full text-sm font-bold text-slate-700 hover:text-primary hover:border-primary/30 transition-all cursor-default"
                  ><span dangerouslySetInnerHTML={{ __html: recruiter }}></span ></span>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
