import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGraduationCap, FaUserTie, FaQuoteLeft, FaCalendarAlt, FaBriefcase, FaImages, FaHandshake, FaBullhorn } from 'react-icons/fa';

export default function Alumni() {
  const [activeTab, setActiveTab] = useState('about');
  const [pageItems, setPageItems] = useState([]);

  React.useEffect(() => {
    fetch('/api/page_items.php?page_key=alumni&public=true')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && Array.isArray(resData.data)) {
          setPageItems(resData.data);
        }
      })
      .catch(() => {});
  }, []);

  const getSectionItems = (sectionKey) => pageItems.filter(item => item.section_key === sectionKey);
  const committeeItems = getSectionItems('alumni-committee');

  const staticCommittee = [
    { no: '—', name: 'Dr. P. Perumal', designation: 'Honorary President' },
    { no: 1, name: 'Mr. Jegan Thangavel', designation: 'President' },
    { no: 2, name: 'Mr. Rajamanickam D.', designation: 'Vice-President' },
    { no: 3, name: 'Mr. P. Muneeswaran', designation: 'Secretary' },
    { no: 4, name: 'Mr. G. Vasudevan', designation: 'Joint Secretary' },
    { no: 5, name: 'Ms. M. K. Rajeshwari', designation: 'Treasurer' },
    { no: 6, name: 'Mr. Brindhavan Ramasamy', designation: 'Executive Committee Member' },
    { no: 7, name: 'Mr. Parthiban Velusamy', designation: 'Executive Committee Member' },
  ];

  const dynamicCommittee = committeeItems.length > 0 
    ? committeeItems.map(item => ({ no: item.button_text, name: item.title, designation: item.subtitle }))
    : staticCommittee;

  const tabs = [
    { id: 'about', label: 'About & Committee', icon: <FaGraduationCap /> },
    { id: 'profiles', label: 'Alumni Profiles', icon: <FaUserTie /> },
    { id: 'events', label: 'Events & Gatherings', icon: <FaCalendarAlt /> },
    { id: 'mentorship', label: 'Mentorship & Career', icon: <FaHandshake /> },
    { id: 'testimonials', label: 'Testimonials', icon: <FaQuoteLeft /> },
    { id: 'news', label: 'News & Gallery', icon: <FaImages /> }
  ];

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full inline-flex items-center gap-2"
        >
          <FaGraduationCap /> Campus Life
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins"
        >
          Alumni Association
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-2xl mx-auto mt-4 text-base leading-relaxed"
        >
          Bridging our historical graduates with upcoming cohorts to build a collaborative pharma network, offer career guidance, and celebrate success stories.
        </motion.p>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Registration Banner */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-primary to-secondary p-8 rounded-3xl text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="relative z-10 text-center sm:text-left">
            <h3 className="text-3xl font-bold font-poppins mb-2">Join the Alumni Network</h3>
            <p className="text-white/80 text-base">Update your profile, reconnect with batchmates, and mentor the next generation.</p>
          </div>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSc5pGGlTMlWW077qPv8a12bNwpBIY1W8CRIvap65_qQ-A5tWw/viewform"
            target="_blank"
            rel="noreferrer"
            className="relative z-10 bg-white text-primary px-8 py-3 rounded-xl font-bold text-base hover:shadow-lg transition-all shrink-0"
          >
            Register Now
          </a>
        </motion.div>

        {/* Desktop Tabs */}
        <div className="hidden lg:flex flex-wrap gap-2 justify-center bg-white p-2 border border-slate-100 rounded-2xl shadow-sm">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Mobile Tabs */}
        <div className="lg:hidden flex overflow-x-auto gap-2 pb-2 snap-x" data-lenis-prevent="true">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-bold rounded-xl whitespace-nowrap snap-center transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-white text-slate-600 border border-slate-100'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-white p-8 sm:p-12 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50 min-h-[400px]">
          <AnimatePresence mode="wait">
            
            {/* ABOUT & EXECUTIVE COMMITTEE */}
            {activeTab === 'about' && (
              <motion.div key="about" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-10">
                <div>
                  <h2 className="text-3xl font-bold font-poppins text-dark mb-4">Alumni Association</h2>
                  <p className="text-slate-600 text-base leading-relaxed text-justify">
                    The JKK Munirajah Institute of Health Sciences College of Pharmacy Alumni Association serves as a vibrant platform connecting former students with the institution and its present academic community. The association encourages lifelong engagement among alumni, supports professional networking, promotes knowledge sharing and provides opportunities for alumni to contribute to the academic, professional and institutional development of the college.
                  </p>
                  <p className="text-slate-600 text-base leading-relaxed text-justify mt-4">
                    Through alumni interactions, career-guidance programmes, guest lectures, mentorship initiatives, reunions, community-service activities and institutional development programmes, the association strengthens the relationship between the college and its graduates. It also provides a structured forum through which alumni can share their professional experience, guide current students and contribute to the continued growth and reputation of the institution.
                  </p>
                </div>

                <div>
                  <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-6">Executive Committee Members</h3>
                  <div className="overflow-x-auto" data-lenis-prevent="true">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">S. No</th>
                          <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">Name</th>
                          <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">Designation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dynamicCommittee.map((member, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-3 text-sm text-slate-400 font-bold"><span dangerouslySetInnerHTML={{ __html: member.no }}></span ></td>
                            <td className="px-4 py-3 font-bold text-dark text-base"><span dangerouslySetInnerHTML={{ __html: member.name }}></span ></td>
                            <td className="px-4 py-3 text-base text-slate-600"><span dangerouslySetInnerHTML={{ __html: member.designation }}></span ></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-2xl font-bold font-poppins text-dark mb-4">Objectives</h3>
                    <ul className="flex flex-col gap-2">
                      {[
                        "To maintain a strong and lasting relationship between alumni and the institution.",
                        "To provide career guidance, mentorship and professional support to current students.",
                        "To organise alumni meetings, reunions, seminars, guest lectures and networking programmes.",
                        "To encourage alumni participation in academic, research and institutional-development activities.",
                        "To recognise and showcase the professional achievements of alumni.",
                        "To facilitate knowledge exchange and collaborative opportunities among alumni, faculty members and students.",
                        "To support community-development, healthcare-awareness and social-service activities.",
                        "To collect constructive feedback from alumni for improving academic quality and student support services."
                      ].map((obj, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-base text-slate-600">
                          <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: obj }}></span ></li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold font-poppins text-dark mb-4">Activities</h3>
                    <p className="text-base text-slate-600 leading-relaxed text-justify">
                      The Alumni Association periodically conducts alumni meetings, professional-interaction sessions, career-guidance programmes, mentorship activities, guest lectures and institutional-support initiatives. Alumni are encouraged to share employment opportunities, industry expectations, higher-education guidance and professional experiences with current students. The association also recognises distinguished alumni and encourages their participation in the academic and developmental activities of the college.
                    </p>
                    <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                      <p className="text-sm text-amber-800 font-semibold">
                        <span className="font-bold">Website Privacy Note:</span> Only the member's name, designation and professional photograph should be displayed publicly. Residential addresses, signatures, Aadhaar numbers and identity documents should not be published on the college website.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* PROFILES & SUCCESS */}
            {activeTab === 'profiles' && (
              <motion.div key="profiles" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-8">
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">Distinguished Alumni</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Placeholder Profile 1 */}
                  <div className="flex gap-6 p-6 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <FaUserTie className="text-4xl text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-dark font-poppins">Dr. R. Karthik</h3>
                      <span className="text-sm text-primary font-bold block mb-2">Batch of 2012 • Clinical Researcher</span>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        Currently leading oncology trials at a major bio-pharma firm. He attributes his strong foundation to the rigorous lab training at JKKMIHSCP.
                      </p>
                    </div>
                  </div>
                  {/* Placeholder Profile 2 */}
                  <div className="flex gap-6 p-6 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                      <FaUserTie className="text-4xl text-secondary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-dark font-poppins">Ms. S. Anitha</h3>
                      <span className="text-sm text-secondary font-bold block mb-2">Batch of 2015 • Regulatory Affairs Manager</span>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        Ensures global drug compliance for a top MNC. Actively participates in our annual alumni career guidance programs.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* EVENTS */}
            {activeTab === 'events' && (
              <motion.div key="events" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-8">
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-secondary pl-4">Alumni Events & Gatherings</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-secondary/30 transition-all">
                    <span className="text-[10px] font-bold bg-secondary/10 text-secondary px-2 py-1 rounded">Upcoming</span>
                    <h3 className="font-bold text-dark font-poppins mt-3 mb-2">Annual Global Alumni Meet 2026</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500 font-semibold mb-3">
                      <FaCalendarAlt /> December 15, 2026
                    </div>
                    <p className="text-sm text-slate-500">A grand reunion featuring awards, networking dinner, and panel discussions.</p>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-secondary/30 transition-all">
                    <span className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-1 rounded">Past Event</span>
                    <h3 className="font-bold text-dark font-poppins mt-3 mb-2">Batch of 2010 Reunion</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500 font-semibold mb-3">
                      <FaCalendarAlt /> August 20, 2025
                    </div>
                    <p className="text-sm text-slate-500">Over 50 alumni gathered to celebrate their 15th anniversary.</p>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-secondary/30 transition-all">
                    <span className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-1 rounded">Past Event</span>
                    <h3 className="font-bold text-dark font-poppins mt-3 mb-2">Pharma Connect Symposium</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500 font-semibold mb-3">
                      <FaCalendarAlt /> March 10, 2025
                    </div>
                    <p className="text-sm text-slate-500">Alumni experts delivered talks on modern pharmaceutical trends.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* MENTORSHIP */}
            {activeTab === 'mentorship' && (
              <motion.div key="mentorship" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-8">
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-accent pl-4">Career Guidance & Mentorship</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="flex flex-col gap-4">
                    <div className="p-6 bg-accent/5 border border-accent/20 rounded-2xl">
                      <FaHandshake className="text-4xl text-accent mb-4" />
                      <h3 className="font-bold text-dark font-poppins mb-2">Mentorship Program</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Our alumni regularly mentor final-year students, providing insights into corporate culture, R&D demands, and higher education abroad. Sign up to be a mentor or mentee through the alumni portal.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl h-full">
                      <FaBriefcase className="text-4xl text-primary mb-4" />
                      <h3 className="font-bold text-dark font-poppins mb-2">Alumni Job Referrals</h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        Alumni working in top pharma companies often share exclusive job openings and internship opportunities for our recent graduates.
                      </p>
                      <button className="text-sm font-bold text-primary hover:underline flex items-center gap-1">
                        View Active Openings &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TESTIMONIALS */}
            {activeTab === 'testimonials' && (
              <motion.div key="testimonials" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-8">
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-amber-500 pl-4">What Our Alumni Say</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-8 bg-slate-50 border border-slate-100 rounded-2xl relative">
                    <FaQuoteLeft className="text-4xl text-slate-200 absolute top-6 left-6" />
                    <p className="text-base text-slate-600 italic relative z-10 mt-6 mb-6">
                      "The practical exposure I received at the college's advanced labs gave me a significant edge during my interviews. The faculty are truly invested in student success."
                    </p>
                    <div className="flex items-center gap-3 border-t border-slate-200 pt-4">
                      <div className="w-10 h-10 bg-slate-300 rounded-full"></div>
                      <div>
                        <span className="block text-base font-bold text-dark">Prakash M.</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">QA Executive, Sun Pharma</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 bg-slate-50 border border-slate-100 rounded-2xl relative">
                    <FaQuoteLeft className="text-4xl text-slate-200 absolute top-6 left-6" />
                    <p className="text-base text-slate-600 italic relative z-10 mt-6 mb-6">
                      "Beyond academics, the leadership skills I developed through the NSS and student committees helped me transition smoothly into a managerial role."
                    </p>
                    <div className="flex items-center gap-3 border-t border-slate-200 pt-4">
                      <div className="w-10 h-10 bg-slate-300 rounded-full"></div>
                      <div>
                        <span className="block text-base font-bold text-dark">Nandhini R.</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Pharmacovigilance Lead</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* NEWS & GALLERY */}
            {activeTab === 'news' && (
              <motion.div key="news" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-8">
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-rose-500 pl-4">Alumni News & Gallery</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                    {/* Placeholder Gallery Images */}
                    <div className="bg-slate-200 rounded-2xl aspect-video flex items-center justify-center text-slate-400">Gallery Image 1</div>
                    <div className="bg-slate-200 rounded-2xl aspect-video flex items-center justify-center text-slate-400">Gallery Image 2</div>
                    <div className="bg-slate-200 rounded-2xl aspect-video flex items-center justify-center text-slate-400">Gallery Image 3</div>
                    <div className="bg-slate-200 rounded-2xl aspect-video flex items-center justify-center text-slate-400 flex-col gap-2">
                      <FaImages className="text-4xl" />
                      <span className="text-sm font-bold">View Full Gallery</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <h3 className="font-bold text-dark font-poppins mb-2 flex items-center gap-2">
                      <FaBullhorn className="text-rose-500" /> Recent Updates
                    </h3>
                    <div className="flex flex-col gap-3">
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-[10px] text-slate-500 font-bold block mb-1">July 2026</span>
                        <p className="text-sm text-dark font-semibold">Alumni Chapter officially opens in Bangalore</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-[10px] text-slate-500 font-bold block mb-1">June 2026</span>
                        <p className="text-sm text-dark font-semibold">New Mentorship portal goes live for the batch of 2027.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
