import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaDownload, FaPlane, FaDollarSign, FaFileSignature, FaUserCheck, FaNotesMedical, FaRegFileAlt, FaGlobe, FaCreditCard, FaChevronDown, FaCheckCircle, FaGraduationCap, FaMicroscope, FaFlask, FaBriefcase } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import AdmissionHub from './AdmissionHub';

import { AdmissionSkeleton } from '../components/UI/PageSkeleton';

export default function Admission() {
  const [activeTab, setActiveTab] = useState('fees');
  const [openFaq, setOpenFaq] = useState(null);
  const [openElig, setOpenElig] = useState('dpharm');
  const [admissionData, setAdmissionData] = useState({
    fees: [],
    steps: [],
    facilities: [],
    faqs: [],
    eligibility: []
  });
  const [loading, setLoading] = useState(true);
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
    fetch('/api/admission_settings.php')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && resData.data) {
          setAdmissionData(resData.data);
          if (resData.data.eligibility?.length > 0) {
            setOpenElig(resData.data.eligibility[0].id);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const { fees = [], steps = [], facilities = [], faqs = [], eligibility = [], reservation, refund } = admissionData;

  if (loading) {
    return <AdmissionSkeleton />;
  }

  return (
    <div className="w-full">
      <AdmissionHub />

      <div className="bg-white py-12 px-6">
        {/* Header banner */}
        <div className="max-w-7xl mx-auto mb-16 text-center">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full"
        >
          Admissions 2026-27
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins"
        >
          Admission & Fee Policies
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-xl mx-auto mt-4 text-base"
        >
          Access transparent fee structures, refund rules, guidelines for international students, and steps to apply.
        </motion.p>
      </div>

      {/* Tab Selectors */}
      <div className="max-w-3xl mx-auto mb-10 bg-white p-2 rounded-2xl border border-slate-100 flex flex-wrap gap-2 shadow-sm justify-center">
        {[
          { id: 'fees', label: 'Fee Structure' },
          { id: 'reservation', label: 'Reservation Roster' },
          { id: 'eligibility', label: 'Eligibility Criteria' },
          { id: 'international', label: 'International Students' },
          { id: 'studyinIndia', label: 'Study in India', redirect: '/study-in-india' },
          { id: 'refund', label: 'Refund Policy' },
          { id: 'faq', label: 'FAQ' },
        ].map((tab) => {
          if (tab.redirect) {
            return (
              <Link
                key={tab.id}
                to={tab.redirect}
                className="px-4 py-3 text-sm font-bold rounded-xl transition-all text-slate-600 hover:bg-slate-50 flex items-center"
              ><span dangerouslySetInnerHTML={{ __html: tab.label }}></span ></Link>
            );
          }
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-bold rounded-xl transition-all ${
                activeTab === tab.id ? 'bg-primary text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'
              }`}
            ><span dangerouslySetInnerHTML={{ __html: tab.label }}></span ></button>
          );
        })}
      </div>

      {/* Dynamic Content Grid */}
      <div className="max-w-6xl mx-auto">
        {/* FEE STRUCTURE */}
        {/* RESERVATION ROSTER */}
        {activeTab === 'reservation' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-10">
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-2">Reservation Roster</h2>
              <p className="text-slate-600 text-base leading-relaxed text-justify mb-8">
                Admissions to the Pharmacy programmes are carried out strictly in accordance with the Government of Tamil Nadu Reservation Policy and the guidelines issued by the Directorate of Medical Education and Research (DME&R), Selection Committee.
              </p>

              <h3 className="text-xl font-bold text-dark mb-4">Community Reservation</h3>
              <div className="overflow-x-auto mb-8" data-lenis-prevent="true">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-primary text-white text-sm font-bold uppercase">
                      <th className="px-6 py-3 text-left">Category</th>
                      <th className="px-6 py-3 text-center">Reservation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reservation?.community?.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-dark text-base"><span dangerouslySetInnerHTML={{ __html: row.category }}></span ></td>
                        <td className="px-6 py-4 text-center font-bold text-primary text-base"><span dangerouslySetInnerHTML={{ __html: row.pct }}></span ></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="text-xl font-bold text-dark mb-4">Special Reservation</h3>
              <ul className="flex flex-col gap-2 mb-8">
                {reservation?.special?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-base text-slate-600">
                    <div className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: item }}></span ></li>
                ))}
              </ul>

              <h3 className="text-xl font-bold text-dark mb-4">Horizontal Reservation</h3>
              <p className="text-base text-slate-600 mb-2">Horizontal reservations are implemented as per Government of Tamil Nadu norms for eligible categories, including:</p>
              <ul className="flex flex-col gap-2 mb-8">
                {reservation?.horizontal?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-base text-slate-600">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: item }}></span ></li>
                ))}
              </ul>

              <h3 className="text-xl font-bold text-dark mb-4">Applicable Programmes</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {reservation?.programmes?.map((prog, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col items-center justify-center text-center gap-2">
                    <FaCheckCircle className="text-emerald-500 w-5 h-5" />
                    <span className="text-sm font-bold text-dark"><span dangerouslySetInnerHTML={{ __html: prog }}></span ></span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-400 mt-3">* M.Pharm admissions are governed by the applicable Government notification and Selection Committee prospectus for the respective academic year.</p>
            </div>
          </motion.div>
        )}

        {/* ELIGIBILITY CRITERIA */}
        {activeTab === 'eligibility' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-6">Eligibility Criteria by Programme</h2>
              <div className="flex flex-col gap-4">
                {eligibility.map((prog) => (
                  <div key={prog.id} className="border border-slate-100 rounded-2xl overflow-hidden">
                    <button
                      onClick={() => setOpenElig(openElig === prog.id ? null : prog.id)}
                      className="w-full flex items-center justify-between p-5 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                    >
                      <div>
                        <span className="font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: prog.label }}></span ></span>
                        <span className="block text-sm text-slate-500 mt-0.5">{prog.seats} • Duration: {prog.duration}</span>
                      </div>
                      <FaChevronDown className={`text-slate-400 transition-transform ${openElig === prog.id ? 'rotate-180' : ''}`} />
                    </button>
                    {openElig === prog.id && (
                      <div className="p-6 border-t border-slate-100">
                        <ul className="flex flex-col gap-3">
                          {prog.content.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-base text-slate-600">
                              <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: item }}></span ></li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-10">
                <h3 className="text-xl font-bold text-dark mb-4 border-l-4 border-accent pl-4">Required Documents (3 copies each)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "Transfer Certificate from the Institution last studied",
                    "HSC / Pre-degree / AISSCE / ISCE / CBSE / Intermediate mark statement(s)",
                    "Diploma Certificate and Mark Statement(s)",
                    "Pharmacy Council Registration Certificate",
                    "Practical Training Certificate",
                    "Migration Certificate (if applicable)",
                    "Eligibility Certificate from TN Dr. MGR Medical University (if from outside TN)",
                    "Community Certificate (Except OC candidates)",
                    "Income Certificate",
                    "Passport Size Photographs (10 Nos.)",
                    "Aadhaar Card"
                  ].map((doc, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold text-slate-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1 shrink-0" /><span dangerouslySetInnerHTML={{ __html: doc }}></span ></div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'fees' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
              <div>
                <h2 className="text-3xl font-bold font-poppins text-dark">Approved Fee Layout</h2>
                <p className="text-slate-500 text-base mt-1">Official annual tuition fees set by statutory regulatory bodies.</p>
              </div>
              <a
                href={prospectusLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-3 border border-slate-200 text-slate-700 hover:border-primary hover:text-primary transition-all text-sm font-bold rounded-xl"
              >
                <FaDownload /> Download Brochure
              </a>
            </div>

            <div className="overflow-hidden border border-slate-100 rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-sm font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Programme / Specialization</th>
                    <th className="px-6 py-4">Government Quota (GQ)</th>
                    <th className="px-6 py-4">Management Quota (MQ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-base">
                  {fees.map((fee, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-5 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: fee.name }}></span ></td>
                      <td className="px-6 py-5 text-slate-600 font-semibold"><span dangerouslySetInnerHTML={{ __html: fee.gq }}></span ></td>
                      <td className="px-6 py-5">
                        <span className={`font-semibold ${fee.gq !== fee.mq ? 'text-primary' : 'text-slate-600'}`}><span dangerouslySetInnerHTML={{ __html: fee.mq }}></span ></span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Note alert */}
            <div className="mt-10 p-6 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-500 flex flex-col gap-2 leading-relaxed">
              <p className="font-bold text-dark flex items-center gap-2">⚠️ Important Note:</p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li>The above tuition fees are subject to revision based on regulatory committee updates.</li>
                <li>Hostel, transportation, university registrations, and exam fees are billed separately.</li>
                <li>Eligible candidates can apply for State/Central Government scholarships.</li>
              </ul>
            </div>
          </motion.div>
        )}

        {/* STUDY IN INDIA */}
        {activeTab === 'studyinIndia' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-10">
            {/* Intro */}
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-4">Study in India</h2>
              <p className="text-slate-600 text-base leading-relaxed text-justify mb-4">
                India is one of the world's leading destinations for higher education, offering internationally recognized academic programmes,
                affordable tuition fees, advanced research opportunities, and a vibrant multicultural environment. JKK Munirajah Institute of
                Health Sciences College of Pharmacy welcomes students from across the globe to pursue quality education in pharmaceutical
                sciences and healthcare.
              </p>
            </div>

            {/* Why Study in India */}
            <div className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10 rounded-[2.5rem] p-8 sm:p-12 shadow-xl">
              <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-6">Why Study in India?</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  'Globally recognized qualifications',
                  'Affordable tuition fees and living expenses',
                  'English-medium education',
                  'Experienced faculty and modern laboratories',
                  'Industry-oriented curriculum',
                  'Advanced research and innovation facilities',
                  'Diverse cultural experience',
                  'Safe and inclusive learning environment',
                  'Excellent career and higher education opportunities',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-primary/30 transition-all">
                    <FaCheckCircle className="text-primary mt-0.5 shrink-0 text-base" />
                    <span className="text-slate-700 text-base font-medium"><span dangerouslySetInnerHTML={{ __html: item }}></span ></span>
                  </div>
                ))}
              </div>
            </div>

            {/* Academic Programmes */}
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl">
              <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-6">Academic Programmes</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {[
                  { icon: <FaGraduationCap />, title: 'Diploma in Pharmacy', short: 'D.Pharm' },
                  { icon: <FaGraduationCap />, title: 'Bachelor of Pharmacy', short: 'B.Pharm' },
                  { icon: <FaGraduationCap />, title: 'Master of Pharmacy', short: 'M.Pharm' },
                  { icon: <FaMicroscope />, title: 'Doctoral Programmes', short: 'Ph.D.' },
                  { icon: <FaFlask />, title: 'Certificate & Short-Term Courses', short: 'Certificate' },
                  { icon: <FaMicroscope />, title: 'Research & Innovation Programmes', short: 'Research' },
                ].map((prog, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-3 p-5 bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10 rounded-2xl text-center hover:shadow-md transition-all">
                    <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary text-xl"><span dangerouslySetInnerHTML={{ __html: prog.icon }}></span ></div>
                    <div>
                      <p className="font-bold text-dark text-sm font-poppins leading-snug"><span dangerouslySetInnerHTML={{ __html: prog.title }}></span ></p>
                      <p className="text-primary text-sm font-semibold mt-1"><span dangerouslySetInnerHTML={{ __html: prog.short }}></span ></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Higher Study Opportunities */}
            <div>
              <h3 className="text-2xl font-bold font-poppins text-dark mb-6 text-center">Higher Study Opportunities</h3>
              <p className="text-slate-500 text-base text-center mb-8">Students may continue their education in India through the following pathways:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { category: 'Pharmacy', gradient: 'from-violet-500 to-purple-600', icon: <FaFlask />, items: ['M.Pharm (All Specializations)', 'Pharm.D (Post Baccalaureate)', 'Ph.D. in Pharmaceutical Sciences'] },
                  { category: 'Management', gradient: 'from-blue-500 to-cyan-600', icon: <FaBriefcase />, items: ['MBA in Pharmaceutical Management', 'MBA in Hospital Management', 'MBA in Healthcare Management', 'MBA in General Management'] },
                  { category: 'Clinical & Healthcare Sciences', gradient: 'from-emerald-500 to-teal-600', icon: <FaFlask />, items: ['M.Sc. Clinical Research', 'M.Sc. Pharmacology', 'M.Sc. Medical Biotechnology', 'M.Sc. Medical Microbiology', 'M.Sc. Medical Biochemistry', 'M.Sc. Toxicology'] },
                  { category: 'Regulatory & Quality', gradient: 'from-orange-500 to-amber-600', icon: <FaGlobe />, items: ['PG Diploma in Regulatory Affairs', 'PG Diploma in Clinical Research', 'PG Diploma in Pharmacovigilance', 'PG Diploma in Quality Assurance', 'PG Diploma in IPR'] },
                  { category: 'Research & Innovation', gradient: 'from-rose-500 to-pink-600', icon: <FaMicroscope />, items: ['Junior Research Fellowship (JRF)', 'Senior Research Fellowship (SRF)', 'Research Associate (RA) Programmes', 'Government-Funded Research Projects', 'Doctoral Research Opportunities'] },
                ].map((section, idx) => (
                  <div key={idx} className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-lg hover:shadow-xl transition-all">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.gradient} flex items-center justify-center text-white text-lg mb-4`}><span dangerouslySetInnerHTML={{ __html: section.icon }}></span ></div>
                    <h4 className="font-bold text-dark font-poppins text-base mb-3 border-b border-slate-100 pb-2"><span dangerouslySetInnerHTML={{ __html: section.category }}></span ></h4>
                    <ul className="flex flex-col gap-1.5">
                      {section.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: item }}></span ></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Build Your Future CTA */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary via-primary to-accent p-10 text-center shadow-2xl">
              <div className="absolute top-8 right-16 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />
              <div className="absolute bottom-8 left-10 w-20 h-20 rounded-full bg-white/10 pointer-events-none" />
              <div className="relative z-10">
                <FaGlobe className="text-white/50 text-4xl mx-auto mb-4" />
                <h3 className="text-3xl font-extrabold text-white font-poppins mb-4">Build Your Future in India</h3>
                <p className="text-white/85 text-base leading-relaxed max-w-2xl mx-auto mb-6">
                  India provides an ideal environment for academic excellence, scientific research, professional development, and cultural exchange.
                  At JKK Munirajah Institute of Health Sciences College of Pharmacy, students receive quality education, practical exposure,
                  research opportunities, and career guidance that prepare them to become competent healthcare professionals and global leaders
                  in the pharmaceutical sector.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/study-in-india" className="px-7 py-3.5 bg-white text-primary font-bold rounded-2xl hover:bg-white/90 transition-all shadow-lg text-base">Learn More</Link>
                  <Link to="/contact" className="px-7 py-3.5 bg-white/15 text-white font-bold rounded-2xl border border-white/30 hover:bg-white/25 transition-all text-base">Contact Us</Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* INTERNATIONAL STUDENTS */}
        {activeTab === 'international' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-12"
          >
            {/* Overview */}
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl flex flex-col gap-6">
              <h2 className="text-3xl font-bold font-poppins text-dark flex items-center gap-3">
                <FaGlobe className="text-primary" /> International Admissions (Study In India)
              </h2>
              <p className="text-slate-600 text-base leading-relaxed text-justify">
                J.K.K. Munirajah Institute of Health Sciences College of Pharmacy welcomes students from diverse cultural and geographical backgrounds and is committed to providing quality pharmacy education in an inclusive, safe and supportive academic environment. The institution integrates classroom instruction, laboratory learning, clinical exposure, research opportunities and professional skill development to prepare students for careers in pharmacy and healthcare.
              </p>
              <p className="text-slate-600 text-base leading-relaxed text-justify">
                International admissions are subject to the availability of authorised seats, programme-specific eligibility, recognition and equivalence of foreign qualifications, applicable government regulations, and approval by the affiliating university and other competent authorities. Applicants should confirm the availability of international seats with the Admission Office before initiating the application or travel process. All admissions are governed by the regulations of the affiliating university, statutory authorities and the Government of India.
              </p>
            </div>

            {/* Timeline Steps */}
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl">
              <h3 className="text-2xl font-bold font-poppins text-dark mb-10">Application Progress Timeline</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {steps.map((step, idx) => (
                  <div key={idx} className="relative p-6 border border-slate-50 bg-slate-50/50 rounded-2xl flex flex-col gap-3">
                    <span className="absolute -top-4 left-6 w-8 h-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center"><span dangerouslySetInnerHTML={{ __html: step.step }}></span ></span>
                    <h4 className="font-bold text-dark font-poppins text-base mt-2"><span dangerouslySetInnerHTML={{ __html: step.title }}></span ></h4>
                    <p className="text-slate-500 text-sm leading-relaxed"><span dangerouslySetInnerHTML={{ __html: step.desc }}></span ></p>
                  </div>
                ))}
              </div>
            </div>

            {/* Facilities grid */}
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl">
              <h3 className="text-2xl font-bold font-poppins text-dark mb-8">Dedicated Support & Facilities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {facilities.map((fac, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 hover:border-primary/30 transition-all flex items-center gap-2">
                    <span className="text-primary">✓</span><span dangerouslySetInnerHTML={{ __html: fac }}></span ></div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* REFUND POLICY */}
        {activeTab === 'refund' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl flex flex-col gap-8"
          >
            <div>
              <h2 className="text-3xl font-bold font-poppins text-dark">Cancellation & Refund Rules</h2>
              <p className="text-slate-500 text-base mt-1">Clear, structured terms for seat withdrawals and cancellations.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {refund?.rules?.map((rule, idx) => (
                <div key={idx} className="p-6 border border-slate-100 rounded-2xl hover:border-primary/20 transition-all">
                  <span className="text-2xl font-bold text-primary"><span dangerouslySetInnerHTML={{ __html: rule.title }}></span ></span>
                  <p className="text-slate-600 text-base mt-3 leading-relaxed"><span dangerouslySetInnerHTML={{ __html: rule.desc }}></span ></p>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 bg-slate-50 border border-slate-100 rounded-2xl">
              <h3 className="text-base font-bold text-dark mb-2">Process Timeline</h3>
              <p className="text-slate-600 text-base leading-relaxed">
                <span dangerouslySetInnerHTML={{ __html: refund?.timeline?.replace(/&nbsp;/g, ' ') || '' }} />
              </p>
            </div>
          </motion.div>
        )}

        {/* FAQ SECTION */}
        {activeTab === 'faq' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl flex flex-col gap-8"
          >
            <div>
              <h2 className="text-3xl font-bold font-poppins text-dark">Frequently Asked Questions</h2>
              <p className="text-slate-500 text-base mt-1">Common queries regarding admissions and campus life.</p>
            </div>
            <div className="flex flex-col gap-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="border border-slate-100 rounded-2xl overflow-hidden">
                  <button 
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full text-left p-6 bg-slate-50 hover:bg-slate-100 transition-colors flex justify-between items-center"
                  >
                    <span className="font-bold text-dark text-base"><span dangerouslySetInnerHTML={{ __html: faq.q }}></span ></span>
                    <FaChevronDown className={`text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === idx && (
                    <div className="p-6 bg-white text-base text-slate-600 leading-relaxed border-t border-slate-100"><span dangerouslySetInnerHTML={{ __html: faq.a }}></span ></div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
      </div>
    </div>
  );
}
