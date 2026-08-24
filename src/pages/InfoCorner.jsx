import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';

const circulars = [
  { date: 'July 28, 2026', title: 'Odd Semester Tuition Fee Remittance Extension', detail: 'The deadline for odd semester fee submission has been extended up to August 10, 2026. Students may pay online or contact the office.' },
  { date: 'July 15, 2026', title: 'Tamil Nadu Dr. M.G.R. Medical University Practical Exams', detail: 'The schedule for university practical examinations has been released. Check departmental notice boards for batch allocations.' },
  { date: 'July 02, 2026', title: 'Anti-Ragging Affidavits Submission mandatory', detail: 'All newly admitted D.Pharm, B.Pharm, and Pharm.D students must upload anti-ragging affidavits online via the UGC anti-ragging web portal.' }
];

const announcements = [
  { date: 'July 30, 2026', tag: 'Placement', title: 'Campus Recruitment Drive by Apollo Pharmacy', detail: 'Apollo Pharmacy will be conducting a pool campus interview drive for Pharm.D & B.Pharm final-year students on August 12.' },
  { date: 'July 24, 2026', tag: 'Academic', title: 'Induction Programme for First-Year Batches', detail: 'The official orientation and induction program for newly admitted first-year batches is scheduled on August 18 in the college auditorium.' },
  { date: 'July 18, 2026', tag: 'Research', title: 'E-Cell Innovation and Business Plan Competition', detail: 'The E-Cell invites student teams to submit ideas for the upcoming Drug Discovery & Health Tech Startup Challenge. Cash prizes for winners.' }
];

const feeStructure = [
  { prog: 'Pharm.D', gq: '₹2,10,000', mq: '₹5,25,000' },
  { prog: 'B.Pharm', gq: '₹50,000', mq: '₹80,000' },
  { prog: 'D.Pharm', gq: '₹50,000', mq: '—' },
  { prog: 'M.Pharm (Pharmaceutics)', gq: '₹60,000', mq: '—' },
  { prog: 'M.Pharm (Pharmaceutical Chemistry)', gq: '₹50,000', mq: '—' }
];

const tabs = [
  { id: 'circulars', name: 'Circulars & Notices' },
  { id: 'announcements', name: 'Announcements' },
  { id: 'fees', name: 'Fee Structure & Refunds' },
  { id: 'international', name: 'International Admissions' }
];

export default function InfoCorner() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('circulars');

  useEffect(() => {
    const pathSegments = location.pathname.split('/');
    const lastSegment = pathSegments[pathSegments.length - 1];
    const matchingTab = tabs.find(t => t.id === lastSegment);
    if (matchingTab) {
      setActiveTab(matchingTab.id);
    }
  }, [location]);

  const handleTabChange = (id) => {
    setActiveTab(id);
    navigate(`/info/${id}`);
  };

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          Info Corner
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          Information Hub
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          Stay updated with regulatory announcements, university schedules, and official notices.
        </p>
      </div>

      {/* Tabs */}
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

      {/* Panel Area */}
      <div className="max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'circulars' && (
            <motion.div
              key="circulars"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-6"
            >
              {circulars.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-xl shadow-slate-100 flex flex-col gap-2 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                  <span className="text-[10px] font-bold text-slate-400"><span dangerouslySetInnerHTML={{ __html: item.date }}></span ></span>
                  <h3 className="text-lg font-bold text-dark font-poppins mt-1"><span dangerouslySetInnerHTML={{ __html: item.title }}></span ></h3>
                  <p className="text-slate-600 text-sm leading-relaxed mt-2 text-justify"><span dangerouslySetInnerHTML={{ __html: item.detail }}></span ></p>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'announcements' && (
            <motion.div
              key="announcements"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-6"
            >
              {announcements.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-xl shadow-slate-100 flex flex-col gap-2 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-accent" />
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400"><span dangerouslySetInnerHTML={{ __html: item.date }}></span ></span>
                    <span className="text-[9px] font-extrabold uppercase bg-accent/10 text-accent px-2 py-0.5 rounded"><span dangerouslySetInnerHTML={{ __html: item.tag }}></span ></span>
                  </div>
                  <h3 className="text-lg font-bold text-dark font-poppins mt-1"><span dangerouslySetInnerHTML={{ __html: item.title }}></span ></h3>
                  <p className="text-slate-600 text-sm leading-relaxed mt-2 text-justify"><span dangerouslySetInnerHTML={{ __html: item.detail }}></span ></p>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'fees' && (
            <motion.div
              key="fees"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-8"
            >
              {/* Fee structure */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-2">
                  Annual Tuition Fee Structure
                </h3>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                  Prescribed tuition rates for Government Quota (GQ) and Management Quota (MQ) allocations.
                </p>
                <div className="overflow-x-auto" data-lenis-prevent="true">
                  <table className="w-full text-base text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                        <th className="py-4 px-6 font-bold">Academic Programme</th>
                        <th className="py-4 px-6 font-bold text-center">Government Quota (GQ)</th>
                        <th className="py-4 px-6 font-bold text-center">Management Quota (MQ)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-slate-600">
                      {feeStructure.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-4 px-6 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: row.prog }}></span ></td>
                          <td className="py-4 px-6 text-center font-bold text-primary font-poppins"><span dangerouslySetInnerHTML={{ __html: row.gq }}></span ></td>
                          <td className="py-4 px-6 text-center font-bold text-accent font-poppins"><span dangerouslySetInnerHTML={{ __html: row.mq }}></span ></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed text-justify mt-6 border-t border-slate-50 pt-4">
                  Note: The above tuition fees are applicable for the current academic year and are subject to revision by the institution or the competent regulatory authorities. University examination fees, registration fees, hostel fees, transportation charges, and other statutory fees, if applicable, shall be payable separately.
                </p>
              </div>

              {/* Refund Policy */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100 flex flex-col gap-4">
                <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-2">
                  Admission Cancellation & Fee Refund Policy
                </h3>
                <p className="text-slate-600 text-base leading-relaxed text-justify">
                  The institution follows a transparent refund procedure in accordance with statutory guidelines. A student who withdraws or cancels their admission on or before the officially notified cut-off date will be eligible for a refund of <strong>50% of the applicable fee paid</strong>.
                </p>
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex flex-col gap-2 mt-2">
                  <h4 className="font-bold text-dark font-poppins text-sm uppercase tracking-wide">Procedure for Refund Claim:</h4>
                  <ul className="text-slate-500 text-sm list-decimal pl-4 flex flex-col gap-1.5 leading-relaxed text-justify">
                    <li>Submit a written refund application to the Principal along with admission credentials.</li>
                    <li>Attach the original fee receipts and verified student bank account details.</li>
                    <li>Refunds are cleared and credited post-verification and clearance of any outstanding dues.</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'international' && (
            <motion.div
              key="international"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100 flex flex-col gap-6"
            >
              <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-2">
                Study in India: Admission for International Students
              </h3>
              <p className="text-slate-600 text-base leading-relaxed text-justify">
                We welcome enquiries from international applicants seeking high-quality pharmacy education in India. International admissions are subject to the availability of authorized seats, qualifications equivalence, government regulations, and university registration approvals.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4 pt-6 border-t border-slate-50">
                <div className="flex flex-col gap-3">
                  <h4 className="font-bold text-dark font-poppins text-base">Admission Procedure</h4>
                  <ul className="text-slate-500 text-sm list-disc pl-4 flex flex-col gap-2 leading-relaxed text-justify">
                    <li>Confirm qualification eligibility under the Pharmacy Council of India (PCI) norms.</li>
                    <li>Complete registration through the official <strong>Study in India</strong> portal.</li>
                    <li>Submit grade transcripts, copy of passport, medical fitness cert, and translation sheets if applicable.</li>
                    <li>Acquire the official provisional admission letter to obtain the Student Visa (Tourist visas are strictly not eligible).</li>
                    <li>Report to campus, verify documents, and complete e-FRRO immigration registration within the prescribed period.</li>
                  </ul>
                </div>
                <div className="flex flex-col gap-3">
                  <h4 className="font-bold text-dark font-poppins text-base">Provided Support & Facilities</h4>
                  <ul className="text-slate-500 text-sm list-disc pl-4 flex flex-col gap-2 leading-relaxed text-justify">
                    <li><strong>Dedicated Hostels:</strong> Separate safe accommodation for male and female international students.</li>
                    <li><strong>Student Welfare Cell:</strong> Support desk helping with visa verification, FRRO paperwork, and local adaptations.</li>
                    <li><strong>Access Support:</strong> Digital libraries, advanced research labs, medical center, ambulance, and campus transport routes.</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
