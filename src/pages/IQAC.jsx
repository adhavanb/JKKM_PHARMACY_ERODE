import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';

const defaultComposition = [
  { criteria: 'Chairperson – Head of the Institution', name: 'Dr. P. PERUMAL', role: 'PROFESSOR CUM PRINCIPAL' },
  { criteria: 'Management Representative', name: 'Dr. K. SRIDHARAN', role: 'MANAGEMENT REPRESENTATIVE' },
  { criteria: 'IQAC Coordinator', name: 'Mr. S. KANNAN', role: 'ASSOCIATE PROFESSOR' },
  { criteria: 'Member of Faculty (Professor)', name: 'Dr. P. MOHANRAJ', role: 'PROFESSOR' },
  { criteria: 'Member of Faculty (Professor)', name: 'Dr. S. SELVARAJ', role: 'PROFESSOR' },
  { criteria: 'Member of Faculty (Associate Professor)', name: 'Dr. J. PRIYA', role: 'ASSOCIATE PROFESSOR' },
  { criteria: 'Member of Faculty (Associate Professor)', name: 'Dr. K. ABHENAYA', role: 'ASSOCIATE PROFESSOR' },
  { criteria: 'Member of Faculty (Associate Professor)', name: 'Ms. M. REVATHI', role: 'ASSOCIATE PROFESSOR' },
  { criteria: 'Member of Faculty (Assistant Professor)', name: 'Mr. K. GOBINATH', role: 'ASSISTANT PROFESSOR' },
  { criteria: 'Student Nominee', name: 'Mr. R. KAVIARASAN', role: 'III Pharm. D Student' },
  { criteria: 'Industry Nominee', name: 'Mr. K. KARTHIK', role: 'PRODUCTION MANAGER' },
  { criteria: 'Parent Nominee', name: 'Mr. T. SARAVANAKUMAR', role: 'S. VARSHA (IV B. Pharm) Father' },
  { criteria: 'Nominee from local society', name: 'Mr. S. ANBUTHANGAM', role: 'LOCAL SOCIETY' },
  { criteria: 'Nominee from employer', name: 'Mr. S. SAMAYAMUTHU', role: 'CASHIER' },
  { criteria: 'Alumni Nominee', name: 'Mr. S. JEGAN', role: 'ALUMNI' }
];

const defaultMomFiles = [
  { name: 'IQAC MOM 2022-23', link: '/assets/Files/IQAC/IQAC MOM 2022-23.pdf' },
  { name: 'IQAC MOM 2021-22', link: '/assets/Files/IQAC/IQAC MOM 2021-22.pdf' },
  { name: 'IQAC MOM 2020-21', link: '/assets/Files/IQAC/IQAC MOM 2020-21.pdf' },
  { name: 'IQAC MOM 2019-20', link: '/assets/Files/IQAC/IQAC MOM 2019-20.pdf' },
  { name: 'IQAC MOM 2018-19', link: '/assets/Files/IQAC/IQAC MOM 2018-19.pdf' }
];

const defaultNaacFiles = [
  { name: 'NAAC Undertaking', link: '/assets/Files/NAAC Undertaking.pdf', tag: 'NAAC A+ accredited' },
  { name: 'Self Study Report (SSR)', link: '/assets/Files/NAAC/SSR/SSR.pdf', tag: 'NAAC A+ accredited' },
  { name: 'NAAC Self Declaration', link: '/assets/Files/NAAC Self Declaration.pdf', tag: 'NAAC A+ accredited' }
];

const defaultNirfFiles = [
  { name: 'NIRF Report 2026', link: '/assets/Files/NIRF/2026.pdf', year: '2026' },
  { name: 'NIRF Report 2025', link: '/assets/Files/NIRF/2025.pdf', year: '2025' },
  { name: 'NIRF Report 2024', link: '/assets/Files/NIRF/2024.pdf', year: '2024' }
];

const defaultFunctions = [
  'Setting quality benchmarks for academic/non-academic operations',
  'Fostering student-centric learning environment & edTech tools',
  'Collection & assessment of stakeholder feedback data',
  'Submission of Annual Quality Assurance Reports (AQAR)'
];

const defaultTabs = [
  { id: 'iqac', name: 'IQAC Composition' },
  { id: 'mom', name: 'Minutes of Meetings (MOM)' },
  { id: 'mou', name: 'MoU Meeting' },
  { id: 'naac', name: 'NAAC Certifications' },
  { id: 'rti', name: 'RTI Compliance' },
  { id: 'nirf', name: 'NIRF Reports' }
];

export default function IQAC() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('iqac');
  const [tabs, setTabs] = useState(defaultTabs);

  // Dynamic Content States
  const [headerData, setHeaderData] = useState({
    title: 'Audit & Accreditation Portal',
    subtitle: 'Quality Control',
    content_text: 'Access compliance dossiers, minutes of quality cell meetings, NAAC self study reports, and RTI declarations.'
  });

  const [introData, setIntroData] = useState({
    heading: 'Internal Quality Assurance Cell (IQAC)',
    vision_title: 'Vision of IQAC',
    intro_text: 'The major goal of the National Assessment and Accreditation Council is to improve the quality of education. The NAAC committee has proposed the concept of forming an Internal Quality Assurance Cell (IQAC). IQAC is a structure that would help educational institutions to improve their work processes and achieve learning outcomes & objectives.',
    vision_text: 'To introduce a consistent plan of action that would lead the organization towards progress, preparing strategies for efficient & timely work processes, academic research, affordable/innovative approaches, use of ICT, and best assessment processes.'
  });

  const [keyFunctions, setKeyFunctions] = useState(defaultFunctions);
  const [compositionList, setCompositionList] = useState(defaultComposition);
  const [dynamicMomFiles, setDynamicMomFiles] = useState(defaultMomFiles);
  const [dynamicNaacFiles, setDynamicNaacFiles] = useState(defaultNaacFiles);
  const [dynamicNirfFiles, setDynamicNirfFiles] = useState(defaultNirfFiles);
  const [dynamicMouFiles, setDynamicMouFiles] = useState([]);
  const [rtiData, setRtiData] = useState({
    heading: 'Right to Information (RTI) Declaration',
    description: 'As per the regulatory standards set by government commissions, the college maintains complete transparency and lists public disclosures in accordance with the Right to Information Act.',
    button_text: 'Download RTI-ACT Regulation PDF',
    file_path: '/assets/Files/RTI-ACT.pdf'
  });

  useEffect(() => {
    fetch('/api/iqac_manager.php?public=true')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && resData.data) {
          const d = resData.data;
          if (d.header) setHeaderData(d.header);
          if (d.intro) setIntroData(d.intro);
          if (Array.isArray(d.functions) && d.functions.length > 0) {
            setKeyFunctions(d.functions.map((fn) => (typeof fn === 'string' ? fn : fn.content)));
          }
          if (Array.isArray(d.members) && d.members.length > 0) {
            setCompositionList(d.members);
          }
          if (Array.isArray(d.mom) && d.mom.length > 0) {
            setDynamicMomFiles(d.mom.map((m) => ({ name: m.title, link: m.file_path, description: m.description })));
          }
          if (Array.isArray(d.mou) && d.mou.length > 0) {
            setDynamicMouFiles(d.mou.map((m) => ({ name: m.title, link: m.file_path, description: m.description })));
          }
          if (Array.isArray(d.naac) && d.naac.length > 0) {
            setDynamicNaacFiles(d.naac.map((n) => ({ name: n.title, link: n.file_path, tag: n.description || 'NAAC A+ accredited' })));
          }
          if (Array.isArray(d.nirf) && d.nirf.length > 0) {
            setDynamicNirfFiles(d.nirf.map((nr) => ({ name: nr.title, link: nr.file_path, year: nr.year || '2026' })));
          }
          if (d.rti) {
            setRtiData(d.rti);
          }
        }
      })
      .catch(() => {});

    fetch('/api/menu_settings.php')
      .then(r => r.json())
      .then(res => {
        if (res.status === 'success' && Array.isArray(res.data)) {
          const match = res.data.find(m => 
            m.name.toLowerCase().includes('iqac') || 
            (m.dropdown && m.dropdown.some(s => s.path.startsWith('/iqac/') || s.path === '/nirf'))
          );
          if (match && Array.isArray(match.dropdown)) {
            const list = match.dropdown.map(s => {
              const tid = s.path === '/nirf' ? 'nirf' : s.path.split('/').pop();
              const old = defaultTabs.find(t => t.id === tid);
              return old ? { ...old, name: s.name } : { id: tid, name: s.name };
            });
            setTabs(list);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const pathSegments = location.pathname.split('/');
    const lastSegment = pathSegments[pathSegments.length - 1];

    // Map nirf direct link if route prefix matches
    if (location.pathname.startsWith('/nirf')) {
      setActiveTab('nirf');
      return;
    }

    const matchingTab = tabs.find((t) => t.id === lastSegment);
    if (matchingTab) {
      setActiveTab(matchingTab.id);
    }
  }, [location, tabs]);

  const handleTabChange = (id) => {
    setActiveTab(id);
    if (id === 'nirf') {
      navigate('/nirf');
    } else {
      navigate(`/iqac/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          {headerData.subtitle || 'Quality Control'}
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          {headerData.title || 'Audit & Accreditation Portal'}
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base leading-relaxed">
          {headerData.content_text || 'Access compliance dossiers, minutes of quality cell meetings, NAAC self study reports, and RTI declarations.'}
        </p>
      </div>

      {/* Tabs Menu */}
      <div className="max-w-5xl mx-auto mb-12 flex flex-wrap gap-2 justify-center bg-white p-2 border border-slate-100 rounded-3xl shadow-sm">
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

      {/* Tab Panels */}
      <div className="max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'iqac' && (
            <motion.div
              key="iqac"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-10"
            >
              {/* Introduction */}
              <div className="bg-white border border-slate-100 p-8 sm:p-12 rounded-[2.5rem] shadow-xl shadow-slate-100 flex flex-col gap-6">
                <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">
                  {introData.heading || 'Internal Quality Assurance Cell (IQAC)'}
                </h3>
                <p className="text-slate-600 text-base leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: introData.intro_text }}></span ></p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4 pt-6 border-t border-slate-50">
                  <div className="flex flex-col gap-3">
                    <h4 className="font-bold text-dark font-poppins text-base">
                      {introData.vision_title || 'Vision of IQAC'}
                    </h4>
                    <p className="text-slate-500 text-sm leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: introData.vision_text }}></span ></p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <h4 className="font-bold text-dark font-poppins text-base">Key Functions</h4>
                    <ul className="text-slate-500 text-sm list-disc pl-4 flex flex-col gap-1.5 leading-relaxed text-justify">
                      {keyFunctions.map((fn, idx) => (
                        <li key={idx}><span dangerouslySetInnerHTML={{ __html: fn }}></span ></li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Committee Composition */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-8">
                  IQAC Committee Members Composition
                </h3>
                <div className="overflow-x-auto" data-lenis-prevent="true">
                  <table className="w-full text-base text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                        <th className="py-4 px-6 font-bold">NAAC Criteria / Representation</th>
                        <th className="py-4 px-6 font-bold">Member Name</th>
                        <th className="py-4 px-6 font-bold">Designation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-slate-600">
                      {compositionList.map((m, idx) => (
                        <tr key={m.id || idx} className="hover:bg-slate-50/50">
                          <td className="py-4 px-6 font-semibold text-slate-500 text-sm"><span dangerouslySetInnerHTML={{ __html: m.criteria }}></span ></td>
                          <td className="py-4 px-6 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: m.name }}></span ></td>
                          <td className="py-4 px-6">
                            <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 rounded"><span dangerouslySetInnerHTML={{ __html: m.role }}></span ></span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'mom' && (
            <motion.div
              key="mom"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {dynamicMomFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-xl shadow-slate-100 flex justify-between items-center hover:shadow-2xl transition-all"
                >
                  <div className="flex flex-col gap-1">
                    <h3 className="font-bold text-dark font-poppins text-base"><span dangerouslySetInnerHTML={{ __html: file.name }}></span ></h3>
                    <span className="text-slate-400 text-[10px] uppercase font-bold tracking-widest">
                      {file.description || 'Quality Resolution Minute'}
                    </span>
                  </div>
                  <a
                    href={file.link}
                    download
                    className="bg-primary/10 hover:bg-primary/20 text-primary w-10 h-10 rounded-full flex items-center justify-center font-bold text-base transition-all"
                  >
                    ↓
                  </a>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'mou' && (
            <motion.div
              key="mou"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {dynamicMouFiles.length === 0 ? (
                <div className="col-span-full text-center py-20 text-slate-500">
                  <p className="text-lg font-medium">No MoU Meeting documents uploaded.</p>
                </div>
              ) : (
                dynamicMouFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-xl shadow-slate-100 flex justify-between items-center hover:shadow-2xl transition-all"
                  >
                    <div className="flex flex-col gap-1">
                      <h3 className="font-bold text-dark font-poppins text-base"><span dangerouslySetInnerHTML={{ __html: file.name }}></span ></h3>
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-widest">
                        {file.description || 'MoU Meeting Resolution Document'}
                      </span>
                    </div>
                    <a
                      href={file.link}
                      download
                      className="bg-primary/10 hover:bg-primary/20 text-primary w-10 h-10 rounded-full flex items-center justify-center font-bold text-base transition-all"
                    >
                      ↓
                    </a>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'naac' && (
            <motion.div
              key="naac"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {dynamicNaacFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-xl shadow-slate-100 flex flex-col justify-between items-start gap-8 hover:shadow-2xl transition-all"
                >
                  <div className="flex flex-col gap-2">
                    <span className="text-emerald-600 bg-emerald-50 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded w-fit">
                      {file.tag || 'NAAC A+ accredited'}
                    </span>
                    <h3 className="font-bold text-dark font-poppins text-lg mt-2"><span dangerouslySetInnerHTML={{ __html: file.name }}></span ></h3>
                  </div>
                  <a
                    href={file.link}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full text-center bg-primary hover:bg-primary-dark text-white font-bold text-sm py-3 rounded-xl transition-all"
                  >
                    View Document
                  </a>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'rti' && (
            <motion.div
              key="rti"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100 flex flex-col items-center text-center gap-6"
            >
              <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 font-bold text-2xl">
                ⚖
              </div>
              <h3 className="text-2xl font-bold font-poppins text-dark">
                {rtiData.heading || 'Right to Information (RTI) Declaration'}
              </h3>
              <p className="text-slate-500 max-w-xl text-base leading-relaxed">
                {rtiData.description || 'As per the regulatory standards set by government commissions, the college maintains complete transparency and lists public disclosures in accordance with the Right to Information Act.'}
              </p>
              <a
                href={rtiData.file_path || '/assets/Files/RTI-ACT.pdf'}
                download
                className="bg-primary hover:bg-primary-dark text-white font-bold text-sm px-8 py-4 rounded-xl shadow-md transition-all flex items-center gap-2 mt-4"
              >
                <span>{rtiData.button_text || 'Download RTI-ACT Regulation PDF'}</span>
                <span>↓</span>
              </a>
            </motion.div>
          )}

          {activeTab === 'nirf' && (
            <motion.div
              key="nirf"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {dynamicNirfFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-xl shadow-slate-100 flex flex-col justify-between items-start gap-8 hover:shadow-2xl transition-all"
                >
                  <div className="flex flex-col gap-2">
                    <span className="text-primary bg-primary/5 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded w-fit">
                      NIRF Cycle {file.year}
                    </span>
                    <h3 className="font-bold text-dark font-poppins text-lg mt-2"><span dangerouslySetInnerHTML={{ __html: file.name }}></span ></h3>
                  </div>
                  <a
                    href={file.link}
                    download
                    className="w-full text-center bg-accent hover:bg-accent/90 text-white font-bold text-sm py-3 rounded-xl transition-all"
                  >
                    Download NIRF PDF
                  </a>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
