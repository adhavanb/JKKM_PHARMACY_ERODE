import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaBookOpen, FaLaptop, FaSearch, FaDatabase, FaServer, FaWifi, FaDesktop, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { librarySubjects } from '../data/libraryData';

export default function Library() {
  const [showSubjects, setShowSubjects] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [dbData, setDbData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/library_settings.php')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && resData.data) {
          setDbData(resData.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching library data:", err);
        setLoading(false);
      });
  }, []);

  const filteredSubjects = useMemo(() => {
    const subjectsToUse = dbData?.subjects?.length > 0 ? dbData.subjects : librarySubjects;
    return subjectsToUse.filter(sub => 
      sub.subject.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, dbData]);

  const defaultStats = [
    { label: "Total Books", value: "4,578" },
    { label: "Total Titles", value: "1,927" },
    { label: "E-Journals", value: "3,916" },
    { label: "Printed Journals", value: "39" },
    { label: "E-Books / CDs", value: "263" },
    { label: "Back Volumes", value: "394" },
    { label: "Project Reports", value: "150" },
    { label: "Overall Total", value: "4,442" } 
  ];

  const stats = dbData?.stats ? [
    { label: "Total Books", value: dbData.stats.totalBooks },
    { label: "Total Titles", value: dbData.stats.totalTitles },
    { label: "E-Journals", value: dbData.stats.eJournals },
    { label: "Printed Journals", value: dbData.stats.printedJournals },
    { label: "E-Books / CDs", value: dbData.stats.eBooks },
    { label: "Back Volumes", value: dbData.stats.backVolumes },
    { label: "Project Reports", value: dbData.stats.projectReports },
    { label: "Overall Total", value: dbData.stats.overallTotal }
  ] : defaultStats;

  const categoryStats = dbData?.departments?.length > 0 ? dbData.departments : [
    { name: "D.PHARM", books: 846, titles: 186, ejournals: 220, pjournals: 3 },
    { name: "B.PHARM", books: 1695, titles: 808, ejournals: 781, pjournals: 9 },
    { name: "M.PHARM (Chemistry)", books: 623, titles: 242, ejournals: 1036, pjournals: 10 },
    { name: "M.PHARM (Pharmaceutics)", books: 616, titles: 308, ejournals: 1075, pjournals: 10 },
    { name: "PHARM.D", books: 798, titles: 383, ejournals: 804, pjournals: 7 }
  ];

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading Library Data...</div>;
  }

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full inline-flex items-center gap-2"
        >
          <FaBookOpen /> Digital Resources
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins"
        >
          {dbData?.name || "Central Library"}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-2xl mx-auto mt-4 text-base leading-relaxed"
        >
          {dbData?.desc || "A state-of-the-art knowledge hub spanning 6886 sq. ft., equipped with a massive collection of books, international journals, and a fully automated digital infrastructure."}
        </motion.p>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Key Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
          {stats.map((stat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * idx }}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 flex flex-col items-center justify-center text-center group hover:border-primary/30 transition-all"
            >
              <span className="text-3xl font-bold font-poppins text-primary mb-1 group-hover:scale-110 transition-transform"><span dangerouslySetInnerHTML={{ __html: stat.value }}></span ></span>
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider"><span dangerouslySetInnerHTML={{ __html: stat.label }}></span ></span>
            </motion.div>
          ))}
        </div>

        {/* Course-wise Book Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-8 overflow-hidden"
        >
          <h2 className="text-3xl font-bold font-poppins text-dark mb-6 border-l-4 border-secondary pl-4">Program-wise Collection</h2>
          <div className="overflow-x-auto" data-lenis-prevent="true">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-4 text-sm font-bold text-slate-600 uppercase">Department</th>
                  <th className="p-4 text-sm font-bold text-slate-600 uppercase text-center">Books</th>
                  <th className="p-4 text-sm font-bold text-slate-600 uppercase text-center">Titles</th>
                  <th className="p-4 text-sm font-bold text-slate-600 uppercase text-center">E-Journals</th>
                  <th className="p-4 text-sm font-bold text-slate-600 uppercase text-center">Printed Journals</th>
                </tr>
              </thead>
              <tbody>
                {categoryStats.map((cat, idx) => (
                  <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-bold text-base text-dark"><span dangerouslySetInnerHTML={{ __html: cat.name }}></span ></td>
                    <td className="p-4 text-base text-slate-600 text-center"><span dangerouslySetInnerHTML={{ __html: cat.books }}></span ></td>
                    <td className="p-4 text-base text-slate-600 text-center"><span dangerouslySetInnerHTML={{ __html: cat.titles }}></span ></td>
                    <td className="p-4 text-base text-slate-600 text-center"><span dangerouslySetInnerHTML={{ __html: cat.ejournals }}></span ></td>
                    <td className="p-4 text-base text-slate-600 text-center"><span dangerouslySetInnerHTML={{ __html: cat.pjournals }}></span ></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* OPAC Details Section */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-slate-900 p-8 sm:p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
            
            <h2 className="text-3xl font-bold font-poppins text-white mb-6 flex items-center gap-3 relative z-10">
              <FaLaptop className="text-accent" /> OPAC & Automation
            </h2>
            <p className="text-slate-400 text-base leading-relaxed mb-8 relative z-10">
              {dbData?.automation?.opac || "The library is fully computerized using Auto Lib Software (Advanced Version 2005). The Online Public Access Catalogue (OPAC) module allows easy searching and tracking of resources."}
            </p>

            <div className="flex flex-col gap-4 relative z-10 mt-auto">
              {[
                { icon: <FaSearch />, title: "Search Engine", desc: dbData?.automation?.searchEngine || "Boolean search capabilities across Titles, Authors, and Keywords." },
                { icon: <FaDatabase />, title: "Digital Library", desc: dbData?.automation?.digitalLibrary || "10 desktop systems for high-speed online browsing and e-journal access." },
                { icon: <FaServer />, title: "Server Setup", desc: dbData?.automation?.serverSetup || "Intel Core i3 3rd Gen Server with 12GB RAM, integrated with Delnet." },
                { icon: <FaWifi />, title: "Connectivity", desc: dbData?.automation?.connectivity || "40 Mbps Fiber Optic line for seamless digital library operations." },
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-4 p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
                  <div className="text-2xl text-accent bg-accent/10 p-2 rounded-xl"><span dangerouslySetInnerHTML={{ __html: item.icon }}></span ></div>
                  <div>
                    <h4 className="text-base font-bold text-white mb-1"><span dangerouslySetInnerHTML={{ __html: item.title }}></span ></h4>
                    <p className="text-sm text-slate-400"><span dangerouslySetInnerHTML={{ __html: item.desc }}></span ></p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* About / Resources Section */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-8"
          >
            {/* Librarian Staff */}
            <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-6">Library Staff</h2>
              <div className="flex flex-col gap-4 mb-6">
                {(dbData?.staff?.length > 0 ? dbData.staff : [
                  { name: 'Mr. K. Varatharajan', degree: 'M.A., M.L.I.Sc', role: 'Librarian' },
                  { name: 'Mrs. R. Selvi', degree: 'M.Com., M.L.I.Sc', role: 'Assistant Librarian' },
                ]).map((staff, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <FaBookOpen className="text-2xl text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-dark text-base font-poppins"><span dangerouslySetInnerHTML={{ __html: staff.name }}></span ></p>
                      <p className="text-sm text-slate-500">{staff.degree || staff.qual}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full"><span dangerouslySetInnerHTML={{ __html: staff.role }}></span ></span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-3 p-4 bg-accent/5 border border-accent/20 rounded-2xl">
                <FaDesktop className="text-3xl text-accent shrink-0" />
                <div>
                  <p className="text-sm font-bold uppercase tracking-wider text-slate-500">Working Hours</p>
                  <p className="font-bold text-dark text-base mt-0.5">{dbData?.workingHours || "8:45 AM – 6:30 PM (Daily)"}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-primary to-secondary p-8 sm:p-10 rounded-[2.5rem] text-white shadow-xl shadow-primary/20">
              <h3 className="text-2xl font-bold font-poppins mb-2">Delnet Access</h3>
              <p className="text-base text-white/80 mb-6">
                {dbData?.delnetAccess || "Members have full access to the Developing Library Network (DELNET), opening up thousands of e-journals, e-books, and global research papers."}
              </p>
              {dbData?.delnetLink ? (
                <a href={dbData.delnetLink} target="_blank" rel="noopener noreferrer" className="bg-white text-primary px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg transition-all inline-block">
                  Access E-Library Portal
                </a>
              ) : (
                <button className="bg-white text-primary px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg transition-all">
                  Access E-Library Portal
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Subjects Collection */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 sm:p-12 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-accent pl-4">Extensive Subject Collection</h2>
              <p className="text-slate-500 text-base mt-2">{dbData?.subjectCollection || "Over 100 specialized medical and pharmaceutical disciplines covered."}</p>
            </div>
            <button 
              onClick={() => setShowSubjects(!showSubjects)}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-xl text-base hover:shadow-lg hover:shadow-primary/30 transition-all"
            >
              {showSubjects ? "Hide Full Subject List" : "View All 108 Subjects"}
              {showSubjects ? <FaChevronUp /> : <FaChevronDown />}
            </button>
          </div>

          {showSubjects && (
            <div className="mt-6 border-t border-slate-100 pt-8 animate-in fade-in duration-500">
              <div className="mb-4">
                <input 
                  type="text" 
                  placeholder="Search subjects..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full max-w-md px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary/50 text-base"
                />
              </div>
              <div className="overflow-x-auto max-h-[600px] overflow-y-auto rounded-xl border border-slate-100" data-lenis-prevent="true">
                <table className="w-full text-left border-collapse relative">
                  <thead className="sticky top-0 bg-white shadow-sm z-10">
                    <tr className="border-b border-slate-200">
                      <th className="p-3 text-sm font-bold text-slate-500 uppercase">S.No</th>
                      <th className="p-3 text-sm font-bold text-slate-500 uppercase">Subject</th>
                      <th className="p-3 text-sm font-bold text-slate-500 uppercase text-center">Titles</th>
                      <th className="p-3 text-sm font-bold text-slate-500 uppercase text-center">Volumes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubjects.map((sub, idx) => (
                      <tr key={sub.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 text-sm text-slate-400 font-bold"><span dangerouslySetInnerHTML={{ __html: sub.id }}></span ></td>
                        <td className="p-3 text-base font-semibold text-slate-700"><span dangerouslySetInnerHTML={{ __html: sub.subject }}></span ></td>
                        <td className="p-3 text-base text-slate-500 text-center"><span dangerouslySetInnerHTML={{ __html: sub.titles }}></span ></td>
                        <td className="p-3 text-base text-slate-500 text-center"><span dangerouslySetInnerHTML={{ __html: sub.volumes }}></span ></td>
                      </tr>
                    ))}
                    {filteredSubjects.length === 0 && (
                       <tr>
                         <td colSpan="4" className="p-8 text-center text-slate-500 text-base">No subjects found matching "{searchTerm}"</td>
                       </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
