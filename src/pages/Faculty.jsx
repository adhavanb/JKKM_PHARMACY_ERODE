import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUserGraduate, FaFlask, FaRegEnvelope, FaRegAddressBook } from 'react-icons/fa';
import Skeleton from '../components/UI/Skeleton';
import SmartImage from '../components/UI/SmartImage';
import { getCache, setCache } from '../utils/apiCache';

const departments = ['All', 'Administration', 'Pharmaceutics', 'Pharmaceutical Chemistry', 'Pharmacognosy', 'Pharmacy Practice', 'Pharmacology'];

export default function Faculty() {
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [facultyData, setFacultyData] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    const url = '/api/faculty.php?type=teaching';
    const cached = getCache(url);

    const process = (data) => {
      if (!alive) return;
      if (data.status === 'success') {
        const fetchedFaculty = data.data.map(fac => ({
          id: fac.id,
          name: fac.name,
          role: fac.designation,
          dept: fac.department,
          email: 'admin@jkkm.net',
          image_url: fac.image_url,
          qualification: fac.qualification,
          bio: fac.experience
        }));
        setFacultyData(fetchedFaculty);
      }
      setLoading(false);
    };

    if (cached) { process(cached); }
    else {
      fetch(url, { signal: controller.signal })
        .then(res => res.json())
        .then(data => { setCache(url, data); process(data); })
        .catch(err => {
          if (err.name === 'AbortError') return;
          if (alive) setLoading(false);
        });
    }
    return () => { alive = false; controller.abort(); };
  }, []);

  const filteredFaculty = selectedDept === 'All'
    ? facultyData
    : facultyData.filter(fac => fac.dept === selectedDept);

  // Helper to generate initials for avatar
  const getInitials = (name) => {
    const cleanName = name.replace('DR.', '').replace('MR.', '').replace('MRS.', '').replace('MS.', '').trim();
    const parts = cleanName.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          Faculty Directory
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          Meet Our Educators
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          A dedicated team of Ph.D. scholars, professors, and researchers driving excellence in pharmaceutical education.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="max-w-7xl mx-auto mb-12 flex flex-wrap justify-center gap-2">
        {departments.map((dept, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedDept(dept)}
            className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all border ${
              selectedDept === dept
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-55'
            }`}
          ><span dangerouslySetInnerHTML={{ __html: dept }}></span ></button>
        ))}
      </div>

      {/* Grid List */}
      {loading ? (
        <Skeleton type="faculty-card" count={8} />
      ) : (
      <motion.div
        layout
        className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
      >
        <AnimatePresence mode="popLayout">
          {filteredFaculty.map((fac) => (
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
              <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-primary to-accent p-[3px] shadow-md group-hover:scale-105 transition-transform shrink-0">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-3xl text-primary font-poppins overflow-hidden">
                  {fac.image_url ? (
                    <SmartImage src={fac.image_url} alt={fac.name} aspectRatio="1/1" containerClassName="w-full h-full rounded-full" className="object-top" />
                  ) : (
                    getInitials(fac.name)
                  )}
                </div>
              </div>

              {/* Title & Detail */}
              <h3 className="text-md font-bold font-poppins text-dark mt-6 group-hover:text-primary transition-colors"><span dangerouslySetInnerHTML={{ __html: fac.name }}></span ></h3>
              <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider mt-1"><span dangerouslySetInnerHTML={{ __html: fac.role }}></span ></p>
              <span className="text-[10px] bg-slate-50 text-slate-500 font-bold px-3 py-1 rounded-full border border-slate-100 mt-4"><span dangerouslySetInnerHTML={{ __html: fac.dept }}></span ></span>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      )}

      {/* Details Popup Modal */}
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
                  <p className="text-base text-primary font-bold mt-3 bg-primary/10 inline-block px-4 py-1.5 rounded-full"><span dangerouslySetInnerHTML={{ __html: selectedFaculty.qualification }}></span ></p>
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

                <div className="flex gap-4">
                  <FaRegAddressBook className="text-primary mt-1 text-xl shrink-0" />
                  <div>
                    <span className="font-bold text-dark block text-sm uppercase tracking-wider mb-1">Research Focus & Bio</span>
                    <p className="text-base mt-1 text-slate-600 leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: selectedFaculty.bio }}></span ></p>
                  </div>
                </div>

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
    </div>
  );
}
