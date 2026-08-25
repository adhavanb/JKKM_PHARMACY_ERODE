import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaUserGraduate, FaFlask, FaRegEnvelope, FaRegAddressBook } from 'react-icons/fa';
import { dailyPrograms } from '../data/calendarData';
import Skeleton from '../components/UI/Skeleton';
import SmartImage from '../components/UI/SmartImage';
import { getCache, setCache } from '../utils/apiCache';

const programs = [
  {
    id: 'dpharm',
    name: 'D.Pharm (Diploma in Pharmacy)',
    duration: '2 Academic Years (Non-Semester)',
    eligibility: 'Candidates who have successfully completed Higher Secondary Examination (10+2) with Physics, Chemistry, and Biology or Mathematics as optional subjects or equivalent.',
    desc: 'The D Pharm program commonly referred to as D Pharm in India, is a two-year course designed to provide education and training to students aspiring to become pharmacists. Obtaining a D Pharm qualification is the minimum requirement for registration as a pharmacist in India.'
  },
  {
    id: 'bpharm',
    name: 'B.Pharm (Bachelor of Pharmacy)',
    duration: '4 Academic Years (8 Semesters)',
    eligibility: 'Pass marks in Physics, Chemistry, Biology/Botany & Zoology, or Mathematics in both theory and practical, with a minimum of 35% marks. A minimum aggregate of 50% marks in the above subjects is mandatory at the qualifying examination (10+2 academic stream).',
    desc: 'The Bachelor of Pharmacy (B. Pharm) degree program is a four-year course structured in accordance with the semester system, as per the regulations set by the Pharmacy Council of India (PCI). Selection is based on the marks obtained in the 10+2 examination.'
  },
  {
    id: 'bpharm-lateral',
    name: 'B.Pharm (Lateral Entry)',
    duration: '3 Academic Years (6 Semesters)',
    eligibility: 'Candidates who have successfully completed the Diploma in Pharmacy (D.Pharm) examination conducted by the Government of Tamil Nadu or any other state-recognized board with a minimum of 50% marks.',
    desc: 'The Bachelor of Pharmacy Lateral Entry degree program is a three-year course structured in accordance with the semester system. Designed specifically for diploma holders to directly join the second year of B.Pharm.'
  },
  {
    id: 'pharmd',
    name: 'Pharm.D (Doctor of Pharmacy)',
    duration: '6 Academic Years (5 Years Study + 1 Year Internship)',
    eligibility: 'Pass in 10+2 examination with Physics and Chemistry as compulsory subjects along with one of the Mathematics or Biology subjects. Or, a pass in D.Pharm course from an institution approved by the Pharmacy Council of India.',
    desc: 'The Doctor of Pharmacy program is a globally recognized, hospital-oriented clinical pharmacy specialist program with a strong focus on clinical practice and pharmaceutical care. The final year involves a 1-year residency in a specialty teaching hospital.'
  },
  {
    id: 'mpharm',
    name: 'M.Pharm (Master of Pharmacy)',
    duration: '2 Academic Years (4 Semesters)',
    eligibility: 'Pass in B.Pharm degree from an institution approved by the Pharmacy Council of India (PCI) with a minimum of 55% marks (50% for SC/ST candidates).',
    desc: 'A postgraduate program focusing on advanced research, specializations are offered in: 1. Pharmaceutics (60,000 INR/Yr) and 2. Pharmaceutical Chemistry (50,000 INR/Yr).'
  }
];

const nonTeachingStaff = [
  { sno: 1, name: 'Mr. K. Varatharajan', role: 'Librarian' },
  { sno: 2, name: 'Mrs. S. Loganayaki', role: 'Office Superintendent' },
  { sno: 3, name: 'Mrs. D. Hamsa', role: 'Office Assistant I' },
  { sno: 4, name: 'Mr. T. P. Manikandan', role: 'Office Staff Gr II' },
  { sno: 5, name: 'Mrs. P. Thamilselvi', role: 'Assistant Librarian' },
  { sno: 6, name: 'Mrs. C. Pavithra', role: 'Library Attender' },
  { sno: 7, name: 'Mrs. A. Deeba', role: 'Store Keeper' },
  { sno: 8, name: 'Mrs. P. Devi', role: 'Office Staff' },
  { sno: 9, name: 'Mr. Govidaraj A', role: 'Accountant' },
  { sno: 10, name: 'Mr. S. Kandasamy', role: 'Gas Mechanic' },
  { sno: 11, name: 'Mr. S. Suresh', role: 'Electrical Assistant' },
  { sno: 12, name: 'Mr. O. R. Murugesan', role: 'Physical Director' },
  { sno: 13, name: 'Mr. Rangasamy R', role: 'Physical Education Marker' },
  { sno: 14, name: 'Mrs. Sangeetha M', role: 'Lab Assistant' },
  { sno: 15, name: 'Ms. R. Mohanapriya M', role: 'Lab Assistant' },
  { sno: 16, name: 'Ms. Sharmila M', role: 'Lab Attender' },
  { sno: 17, name: 'Ms. Janaki M', role: 'Lab Attender' },
  { sno: 18, name: 'Mrs. Deepa V', role: 'Lab Attender' }
];

const syllabusFiles = [
  { course: 'D.Pharm', name: 'Diploma in Pharmacy Syllabus', link: '/assets/Files/D.PHARM SYLLABUS.pdf' },
  { course: 'B.Pharm', name: 'Bachelor of Pharmacy Syllabus (PCI)', link: '/assets/Files/B.PHARM SYLLABUS.pdf' },
  { course: 'Pharm.D', name: 'Doctor of Pharmacy Syllabus', link: '/assets/Files/PHARM.D SYLLABUS.pdf' },
  { course: 'M.Pharm (Pharmaceutics)', name: 'M.Pharm Pharmaceutics Syllabus', link: '/assets/Files/M.PHARM SYLLABUS.pdf' },
  { course: 'M.Pharm (Chemistry)', name: 'M.Pharm Pharmaceutical Chemistry Syllabus', link: '/assets/Files/M.PHARM SYLLABUS.pdf' }
];

const calendarEvents = [
  { term: 'Odd Semester Commencement', dates: 'July - August', status: 'Completed' },
  { term: 'First Internal Assessment Tests', dates: 'September', status: 'Completed' },
  { term: 'Second Internal Assessment Tests', dates: 'October - November', status: 'Completed' },
  { term: 'Practical & Theory University Exams', dates: 'November - December', status: 'Completed' },
  { term: 'Even Semester Commencement', dates: 'January', status: 'Active' },
  { term: 'Cultural & Sports Meet', dates: 'February - March', status: 'Upcoming' },
  { term: 'Final University Exams (Even Sem)', dates: 'May - June', status: 'Upcoming' }
];

const defaultTabs = [
  { id: 'programs', name: 'Programs Offered' },
  { id: 'calendar', name: 'Academic Calendar' },
  { id: 'faculty', name: 'Teaching Faculty' },
  { id: 'non-teaching', name: 'Non-Teaching Faculty' },
  { id: 'syllabus', name: 'Syllabus' }
];

const departments = ['All', 'Administration', 'Pharmaceutics', 'Pharmaceutical Chemistry', 'Pharmacognosy', 'Pharmacy Practice', 'Pharmacology'];

export default function Academics() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('programs');
  const [dbContentMap, setDbContentMap] = useState({});
  const [tabs, setTabs] = useState(defaultTabs);
  const [dynamicNonTeaching, setDynamicNonTeaching] = useState(null); // null = loading
  const [dynamicSyllabusFiles, setDynamicSyllabusFiles] = useState(null); // null = loading
  const [pageItems, setPageItems] = useState(null); // null = loading

  // Teaching Faculty States
  const [teachingFaculty, setTeachingFaculty] = useState(null); // null = loading
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedFaculty, setSelectedFaculty] = useState(null);

  const [selectedStaff, setSelectedStaff] = useState(null);

  // Helper to generate initials for avatar
  const getInitials = (name) => {
    const cleanName = name.replace('DR.', '').replace('MR.', '').replace('MRS.', '').replace('MS.', '').trim();
    const parts = cleanName.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  };
  const [calendarHeader, setCalendarHeader] = useState({
    subtitle: 'Annual Observances',
    title: 'Daily Programs & Health Awareness Calendar',
    content_text: 'Comprehensive year-round schedule of international health days, medical observances, and institutional programs observed across all 12 months.'
  });
  const [dynamicDailyPrograms, setDynamicDailyPrograms] = useState(null); // null = loading
  const [scheduleOutline, setScheduleOutline] = useState(null); // null = loading

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    let alive = true;

    const fetchJson = (url) => {
      const cached = getCache(url);
      if (cached !== null) return Promise.resolve(cached);
      return fetch(url, { signal })
        .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
        .then(json => { setCache(url, json); return json; });
    };

    Promise.allSettled([
      fetchJson('/api/academic_schedule.php?public=true'),
      fetchJson('/api/page_items.php?page_key=academics&public=true'),
      fetchJson('/api/faculty.php?type=non-teaching'),
      fetchJson('/api/page_items.php?page_key=academics&section_key=academics-syllabus&public=true'),
      fetchJson('/api/content.php?page_key=academics&section_key=academics-annual-calendar'),
      fetchJson('/api/academic_calendar.php?public=true'),
      fetchJson('/api/content.php?page_key=academics'),
      fetchJson('/api/menu_settings.php'),
      fetchJson('/api/faculty.php?type=teaching'),
    ]).then(([schedRes, itemsRes, nonTeachRes, syllabusRes, calHdrRes, calDataRes, contentRes, menuRes, teachRes]) => {
      if (!alive) return;

      // Schedule outline
      if (schedRes.status === 'fulfilled') {
        const data = schedRes.value;
        if (data.status === 'success' && Array.isArray(data.data) && data.data.length > 0) {
          setScheduleOutline(data.data.map(item => ({ term: item.session_name, dates: item.timeline_range, status: item.status })));
        } else { setScheduleOutline(calendarEvents); }
      } else { setScheduleOutline(calendarEvents); }

      // Page items
      if (itemsRes.status === 'fulfilled') {
        const resData = itemsRes.value;
        if (resData.status === 'success' && Array.isArray(resData.data)) setPageItems(resData.data);
        else setPageItems([]);
      } else { setPageItems([]); }

      // Non-teaching staff
      if (nonTeachRes.status === 'fulfilled') {
        const resData = nonTeachRes.value;
        if (resData.status === 'success' && Array.isArray(resData.data) && resData.data.length > 0) {
          setDynamicNonTeaching(resData.data.map((item, idx) => ({
            sno: idx + 1, id: item.id, name: item.name, role: item.designation,
            dept: item.department, image_url: item.image_url, qualification: item.qualification,
            email: 'admin@jkkm.net', bio: item.experience || 'Dedicated member of the administrative and non-teaching staff.'
          })));
        } else { setDynamicNonTeaching(nonTeachingStaff); }
      } else { setDynamicNonTeaching(nonTeachingStaff); }

      // Syllabus files
      if (syllabusRes.status === 'fulfilled') {
        const resData = syllabusRes.value;
        if (resData.status === 'success' && Array.isArray(resData.data) && resData.data.length > 0) {
          setDynamicSyllabusFiles(resData.data.map(d => ({ course: d.subtitle, name: d.title, link: d.link_url })));
        } else { setDynamicSyllabusFiles(syllabusFiles); }
      } else { setDynamicSyllabusFiles(syllabusFiles); }

      // Calendar header
      if (calHdrRes.status === 'fulfilled') {
        const data = calHdrRes.value;
        if (data.status === 'success' && data.data) setCalendarHeader(data.data);
      }

      // Calendar data
      if (calDataRes.status === 'fulfilled') {
        const data = calDataRes.value;
        if (data.status === 'success' && Array.isArray(data.data) && data.data.length > 0) {
          setDynamicDailyPrograms(data.data.map(m => ({ month: m.month_name, events: m.events.map(e => ({ date: e.date_label, title: e.event_name })) })));
        } else { setDynamicDailyPrograms(dailyPrograms); }
      } else { setDynamicDailyPrograms(dailyPrograms); }

      // Content map
      if (contentRes.status === 'fulfilled') {
        const resData = contentRes.value;
        if (resData.status === 'success' && Array.isArray(resData.data)) {
          const map = {};
          resData.data.forEach(item => { map[item.section_key] = item; });
          setDbContentMap(map);
        }
      }

      // Menu settings (tabs)
      if (menuRes.status === 'fulfilled') {
        const res = menuRes.value;
        if (res.status === 'success' && Array.isArray(res.data)) {
          const match = res.data.find(m =>
            m.name.toLowerCase().includes('academic') ||
            (m.dropdown && m.dropdown.some(s => s.path.startsWith('/academics/')))
          );
          if (match && Array.isArray(match.dropdown)) {
            const dynamicTabs = match.dropdown.map(sub => {
              const tabId = sub.path.split('/').pop();
              const existing = defaultTabs.find(t => t.id === tabId);
              if (existing) return { ...existing, name: sub.name };
              return { id: tabId, name: sub.name };
            });
            setTabs(dynamicTabs);
          }
        }
      }

      // Teaching faculty
      if (teachRes.status === 'fulfilled') {
        const resData = teachRes.value;
        if (resData.status === 'success' && Array.isArray(resData.data) && resData.data.length > 0) {
          setTeachingFaculty(resData.data.map(item => ({
            id: item.id, name: item.name, role: item.designation,
            dept: item.department, image_url: item.image_url, qualification: item.qualification,
            email: item.email || 'admin@jkkm.net', bio: item.experience || 'Experienced member of JKKM pharmacy teaching staff.'
          })));
        } else { setTeachingFaculty([]); }
      } else { setTeachingFaculty([]); }
    });

    return () => { alive = false; controller.abort(); };
  }, []);

  useEffect(() => {
    const pathSegments = location.pathname.split('/');
    let lastSegment = pathSegments[pathSegments.length - 1];
    
    // Normalize path segment keys
    if (lastSegment === 'non-teaching-faculty') {
      lastSegment = 'non-teaching';
    }
    
    const matchingTab = tabs.find(t => t.id === lastSegment);
    if (matchingTab) {
      setActiveTab(matchingTab.id);
    }
  }, [location, tabs]);

  const handleTabChange = (id) => {
    setActiveTab(id);
    navigate(`/academics/${id}`);
  };

  const getSectionItems = (sectionKey) => (pageItems || []).filter(item => item.section_key === sectionKey);

  const programsItems = pageItems ? getSectionItems('academics-programs') : null;
  const dynamicPrograms = programsItems
    ? (programsItems.length > 0
        ? programsItems.map((item, idx) => ({
            id: `prog-${idx}`,
            name: item.title,
            duration: item.subtitle,
            desc: item.description,
            eligibility: item.button_text,
            link_url: item.link_url
          }))
        : programs)
    : null;

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          Academics
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          Academic Ecosystem
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          Explore programs, schedules, teaching standards, and downloadable curriculum guides.
        </p>
      </div>

      {/* Navigation Tabs */}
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

      {/* Main Content Area */}
      <div className="max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'programs' && (
            <motion.div
              key="programs"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-6"
            >
              <div className="flex justify-end mb-4">
                <a
                  href="/assets/Files/NAAC/SSR/Criterion/2/2.6.1/SUPPORTING DOCUMENTS.pdf"
                  target="_blank"
                  className="bg-accent/10 hover:bg-accent/20 text-accent font-bold text-sm px-6 py-3 rounded-full transition-all flex items-center gap-2"
                >
                  <span>View PO's & CO's</span>
                  <span>➜</span>
                </a>
              </div>
              {dynamicPrograms === null ? (
                <Skeleton type="card" count={4} />
              ) : (
                dynamicPrograms.map((prog, idx) => (
                  <div
                    key={prog.id}
                    className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-xl shadow-slate-100 flex flex-col gap-4 relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                    <span className="text-primary/40 font-bold font-poppins text-5xl absolute top-6 right-8 select-none">
                      0{idx + 1}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold font-poppins text-dark"><span dangerouslySetInnerHTML={{ __html: prog.name }}></span ></h3>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                        <span>Duration: {prog.duration}</span>
                      </div>
                    </div>
                    <p className="text-slate-600 text-base leading-relaxed text-justify mt-2"><span dangerouslySetInnerHTML={{ __html: prog.desc }}></span ></p>
                    <div className="mt-4 bg-slate-50 rounded-2xl p-5 border border-slate-100">
                      <h4 className="text-sm font-bold text-dark font-poppins mb-2 uppercase tracking-wide">
                        Admission Eligibility:
                      </h4>
                      <p className="text-sm text-slate-600 leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: prog.eligibility }}></span ></p>
                    </div>
                    {prog.link_url && (
                      <div className="mt-4">
                        <a
                          href={prog.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#6344FF] hover:bg-[#5233E8] text-white rounded-xl font-bold text-sm transition-colors shadow-md"
                        >
                          Download PDF
                        </a>
                      </div>
                    )}
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'calendar' && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-10"
            >
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-8">
                  Academic Schedule Outline
                </h3>
                {scheduleOutline === null ? (
                  <Skeleton type="table-row" count={5} cols={3} />
                ) : (
                  <div className="overflow-x-auto" data-lenis-prevent="true">
                    <table className="w-full text-base text-left">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                          <th className="py-4 px-6 font-bold">Academic Session / Term</th>
                          <th className="py-4 px-6 font-bold">Timeline Range</th>
                          <th className="py-4 px-6 font-bold text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-slate-600">
                        {scheduleOutline.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-6 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: item.term }}></span ></td>
                            <td className="py-4 px-6"><span dangerouslySetInnerHTML={{ __html: item.dates }}></span ></td>
                            <td className="py-4 px-6 text-center">
                              <span
                                className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                                  item.status === 'Completed'
                                    ? 'bg-slate-100 text-slate-500'
                                    : item.status === 'Active'
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : 'bg-primary/5 text-primary'
                                }`}
                              ><span dangerouslySetInnerHTML={{ __html: item.status }}></span ></span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Daily Programs - Health & Observance Calendar (Jan - Dec) */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <div className="mb-8">
                  <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-3 py-1.5 rounded-full inline-block mb-2"><span dangerouslySetInnerHTML={{ __html: calendarHeader.subtitle }}></span ></span>
                  <h3 className="text-3xl font-bold font-poppins text-dark border-l-4 border-accent pl-4"><span dangerouslySetInnerHTML={{ __html: calendarHeader.title }}></span ></h3>
                  <p className="text-slate-500 text-base mt-2 whitespace-pre-line"><span dangerouslySetInnerHTML={{ __html: calendarHeader.content_text }}></span ></p>
                </div>

                {dynamicDailyPrograms === null ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => <div key={i} className="skeleton-shimmer h-40 rounded-2xl" />)}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dynamicDailyPrograms.map((monthGroup, mIdx) => (
                      <div key={mIdx} className="bg-slate-50 border border-slate-100 rounded-2xl p-6 flex flex-col gap-3 hover:border-primary/20 transition-all">
                        <h4 className="font-bold text-xl font-poppins text-primary border-b border-slate-200 pb-2"><span dangerouslySetInnerHTML={{ __html: monthGroup.month }}></span ></h4>
                        <ul className="flex flex-col gap-2.5 mt-1">
                          {monthGroup.events.map((ev, eIdx) => (
                            <li key={eIdx} className="flex flex-col gap-0.5">
                              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider"><span dangerouslySetInnerHTML={{ __html: ev.date }}></span ></span>
                              <span className="text-sm font-bold text-slate-700 leading-snug"><span dangerouslySetInnerHTML={{ __html: ev.title }}></span ></span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'faculty' && (
            <motion.div
              key="faculty"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100 space-y-8"
            >
              <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">
                Teaching Faculty Directory
              </h3>

              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-2">
                {departments.map((dept, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedDept(dept)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                      selectedDept === dept
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span dangerouslySetInnerHTML={{ __html: dept }}></span>
                  </button>
                ))}
              </div>

              {/* Grid List */}
              {teachingFaculty === null ? (
                <Skeleton type="faculty-card" count={8} />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-4">
                  {(selectedDept === 'All' ? teachingFaculty : teachingFaculty.filter(fac => fac.dept === selectedDept)).map((fac) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                      key={fac.id}
                      onClick={() => setSelectedFaculty(fac)}
                      className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col items-center text-center group"
                    >
                      <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-accent p-[3px] shadow-md group-hover:scale-105 transition-transform shrink-0">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-xl text-primary font-poppins overflow-hidden">
                          {fac.image_url ? (
                            <SmartImage src={fac.image_url} alt={fac.name} aspectRatio="1/1" containerClassName="w-full h-full rounded-full" className="object-top" />
                          ) : (
                            getInitials(fac.name)
                          )}
                        </div>
                      </div>

                      {/* Title & Detail */}
                      <h3 className="text-sm font-bold font-poppins text-dark mt-6 group-hover:text-primary transition-colors">
                        <span dangerouslySetInnerHTML={{ __html: fac.name }}></span>
                      </h3>
                      <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-1">
                        <span dangerouslySetInnerHTML={{ __html: fac.role }}></span>
                      </p>
                      <span className="text-[9px] bg-slate-50 text-slate-500 font-bold px-3 py-1 rounded-full border border-slate-100 mt-4">
                        <span dangerouslySetInnerHTML={{ __html: fac.dept }}></span>
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'non-teaching' && (
            <motion.div
              key="non-teaching-faculty"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100"
            >
              <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-8">
                Non-Teaching & Administrative Staff
              </h3>
              
              {dynamicNonTeaching === null ? (
                <Skeleton type="faculty-card" count={8} />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {dynamicNonTeaching.map((staff) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                      key={staff.id || staff.sno}
                      onClick={() => setSelectedStaff(staff)}
                      className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col items-center text-center group"
                    >
                      <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-accent p-[3px] shadow-md group-hover:scale-105 transition-transform">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-xl text-primary font-poppins overflow-hidden">
                          {staff.image_url ? (
                            <SmartImage src={staff.image_url} alt={staff.name} aspectRatio="1/1" containerClassName="w-full h-full rounded-full" className="object-top" />
                          ) : (
                            getInitials(staff.name)
                          )}
                        </div>
                      </div>

                      <h3 className="text-md font-bold font-poppins text-dark mt-6 group-hover:text-primary transition-colors"><span dangerouslySetInnerHTML={{ __html: staff.name }}></span ></h3>
                      <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider mt-1"><span dangerouslySetInnerHTML={{ __html: staff.role }}></span ></p>
                      <span className="text-[10px] bg-slate-50 text-slate-500 font-bold px-3 py-1 rounded-full border border-slate-100 mt-4">
                        {staff.dept || 'Administration'}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Details Popup Modal for Non-Teaching Staff */}
          <AnimatePresence>
            {selectedStaff && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.4 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedStaff(null)}
                  className="fixed inset-0 bg-black z-[100]"
                />

                {/* Modal Box */}
                <motion.div
                  initial={{ opacity: 0, y: 50, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 50, scale: 0.95 }}
                  className="fixed inset-0 m-auto max-w-lg h-fit bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl z-[100] flex flex-col gap-6"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100 text-center sm:text-left">
                    <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-4xl overflow-hidden shrink-0 shadow-md border-4 border-white">
                      {selectedStaff.image_url ? (
                        <SmartImage src={selectedStaff.image_url} alt={selectedStaff.name} aspectRatio="1/1" containerClassName="w-full h-full rounded-full" className="object-top" />
                      ) : (
                        getInitials(selectedStaff.name)
                      )}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold font-poppins text-dark"><span dangerouslySetInnerHTML={{ __html: selectedStaff.name }}></span ></h3>
                      <p className="text-base text-slate-500 font-semibold mt-1"><span dangerouslySetInnerHTML={{ __html: selectedStaff.role }}></span ></p>
                      {selectedStaff.qualification && (
                        <p className="text-sm text-primary font-bold mt-2 bg-primary/5 inline-block px-3 py-1 rounded-full"><span dangerouslySetInnerHTML={{ __html: selectedStaff.qualification }}></span ></p>
                      )}
                    </div>
                  </div>

                  {/* Bio & Links */}
                  <div className="flex flex-col gap-4 text-base text-slate-600">
                    <div className="flex gap-3">
                      <FaUserGraduate className="text-primary mt-1 shrink-0" />
                      <div>
                        <span className="font-bold text-dark block text-sm uppercase tracking-wider">Department</span>
                        <span>{selectedStaff.dept || 'Administration'}</span>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <FaRegAddressBook className="text-primary mt-1 shrink-0" />
                      <div>
                        <span className="font-bold text-dark block text-sm uppercase tracking-wider">Bio / Details</span>
                        <p className="text-sm mt-1 text-slate-500 leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: selectedStaff.bio }}></span ></p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <FaRegEnvelope className="text-primary mt-1 shrink-0" />
                      <div>
                        <span className="font-bold text-dark block text-sm uppercase tracking-wider">Email Contact</span>
                        <span className="text-primary text-sm"><span dangerouslySetInnerHTML={{ __html: selectedStaff.email }}></span ></span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-6 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => setSelectedStaff(null)}
                      className="px-6 py-2.5 bg-slate-100 text-slate-700 hover:bg-primary hover:text-white rounded-xl text-sm font-bold transition-all"
                    >
                      Close Profile
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Details Popup Modal for Teaching Faculty */}
          <AnimatePresence>
            {selectedFaculty && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.4 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedFaculty(null)}
                  className="fixed inset-0 bg-black z-[100]"
                />

                {/* Modal Box */}
                <motion.div
                  initial={{ opacity: 0, y: 50, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 50, scale: 0.95 }}
                  className="fixed inset-0 m-auto max-w-2xl h-fit max-h-[90vh] overflow-y-auto bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-2xl z-[100] flex flex-col gap-8"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-8 pb-8 border-b border-slate-100 text-center sm:text-left">
                    <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-5xl overflow-hidden shrink-0 shadow-lg border-4 border-white relative group">
                      {selectedFaculty.image_url ? (
                        <SmartImage src={selectedFaculty.image_url} alt={selectedFaculty.name} aspectRatio="1/1" containerClassName="w-full h-full rounded-full" className="object-top hover:scale-110 transition-transform duration-500" />
                      ) : (
                        getInitials(selectedFaculty.name)
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-3xl sm:text-4xl font-extrabold font-poppins text-dark"><span dangerouslySetInnerHTML={{ __html: selectedFaculty.name }}></span ></h3>
                      <p className="text-lg text-slate-500 font-semibold mt-2 uppercase tracking-wide"><span dangerouslySetInnerHTML={{ __html: selectedFaculty.role }}></span ></p>
                      {selectedFaculty.qualification && (
                        <p className="text-base text-primary font-bold mt-3 bg-primary/10 inline-block px-4 py-1.5 rounded-full"><span dangerouslySetInnerHTML={{ __html: selectedFaculty.qualification }}></span ></p>
                      )}
                    </div>
                  </div>

                  {/* Bio & Links */}
                  <div className="flex flex-col gap-6 text-lg text-slate-600">
                    <div className="flex gap-4">
                      <FaUserGraduate className="text-primary mt-1 text-xl shrink-0" />
                      <div>
                        <span className="font-bold text-dark block text-sm uppercase tracking-wider mb-1">Department</span>
                        <span className="font-medium"><span dangerouslySetInnerHTML={{ __html: selectedFaculty.dept }}></span ></span>
                      </div>
                    </div>

                    {selectedFaculty.bio && (
                      <div className="flex gap-4">
                        <FaRegAddressBook className="text-primary mt-1 text-xl shrink-0" />
                        <div>
                          <span className="font-bold text-dark block text-sm uppercase tracking-wider mb-1">Research Focus & Bio</span>
                          <p className="text-base mt-1 text-slate-600 leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: selectedFaculty.bio }}></span ></p>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <FaRegEnvelope className="text-primary mt-1 shrink-0" />
                      <div>
                        <span className="font-bold text-dark block text-sm uppercase tracking-wider">Email Contact</span>
                        <span className="text-primary text-sm"><span dangerouslySetInnerHTML={{ __html: selectedFaculty.email }}></span ></span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-6 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => setSelectedFaculty(null)}
                      className="px-6 py-2.5 bg-slate-100 text-slate-700 hover:bg-primary hover:text-white rounded-xl text-sm font-bold transition-all"
                    >
                      Close Profile
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {activeTab === 'syllabus' && (
            <motion.div
              key="syllabus"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {dynamicSyllabusFiles === null ? (
                <div className="md:col-span-2"><Skeleton type="file-list" count={4} /></div>
              ) : (
                dynamicSyllabusFiles.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-xl shadow-slate-100 flex flex-col justify-between items-start gap-6 hover:shadow-2xl transition-all"
                  >
                    <div className="flex flex-col gap-2">
                      <span className="text-accent text-sm font-extrabold uppercase tracking-widest bg-accent/10 px-3 py-1 rounded-md"><span dangerouslySetInnerHTML={{ __html: item.course }}></span ></span>
                      <h3 className="text-lg font-bold font-poppins text-dark mt-2"><span dangerouslySetInnerHTML={{ __html: item.name }}></span ></h3>
                      <p className="text-slate-500 text-sm">
                        Official Pharmacy Council of India (PCI) syllabus & curriculum structures.
                      </p>
                    </div>
                    <a
                      href={item.link}
                      download
                      className="w-full text-center bg-primary hover:bg-primary-dark text-white font-bold text-sm py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <span>Download Syllabus PDF</span>
                      <span>↓</span>
                    </a>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {!['programs', 'calendar', 'faculty', 'non-teaching', 'syllabus'].includes(activeTab) && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100/50 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
            >
              {/* Universal dynamic template page */}
              {dbContentMap[`academics-${activeTab}`]?.image_url && (
                <div className="lg:col-span-4 flex flex-col items-center text-center gap-4">
                  <div className="w-64 h-64 rounded-full overflow-hidden border-4 border-slate-100 shadow-lg relative bg-slate-100">
                    <img
                      src={dbContentMap[`academics-${activeTab}`].image_url}
                      alt={dbContentMap[`academics-${activeTab}`].person_name || dbContentMap[`academics-${activeTab}`].title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = "/assets/images/profile_placeholder.jpg"; }}
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-dark text-lg font-poppins">
                      {dbContentMap[`academics-${activeTab}`].person_name}
                    </h3>
                    {dbContentMap[`academics-${activeTab}`].designation && (
                      <span className="text-primary text-sm font-semibold uppercase tracking-wider block mt-1">
                        {dbContentMap[`academics-${activeTab}`].designation}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Text side */}
              <div className={dbContentMap[`academics-${activeTab}`]?.image_url ? 'lg:col-span-8 flex flex-col gap-6' : 'lg:col-span-12 flex flex-col gap-6'}>
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">
                  {dbContentMap[`academics-${activeTab}`]?.title || tabs.find(t => t.id === activeTab)?.name}
                </h2>
                {dbContentMap[`academics-${activeTab}`]?.subtitle && (
                  <p className="text-sm font-bold text-primary uppercase tracking-widest -mt-4 pl-4"><span dangerouslySetInnerHTML={{ __html: dbContentMap[`academics-${activeTab}`].subtitle }}></span ></p>
                )}
                {dbContentMap[`academics-${activeTab}`]?.content_text ? (
                  <div
                    className="flex flex-col gap-6 text-slate-600 text-base leading-relaxed text-justify"
                    style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
                    dangerouslySetInnerHTML={{
                      __html: dbContentMap[`academics-${activeTab}`].content_text
                        .replace(/&nbsp;/g, ' ')
                        .replace(/\u00a0/g, ' ')
                    }}
                  />
                ) : (
                  <p className="text-slate-500 italic">Page content is being updated. Please check back soon.</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
