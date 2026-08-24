import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FaHandsHelping, FaTree, FaTint, FaCampground, FaCertificate, FaChevronRight, FaSearch } from 'react-icons/fa';
import { nssVolunteers, nssUnitMembers } from '../data/nssData';

export default function NSS() {
  const [activeTab, setActiveTab] = useState('about');
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full"
        >
          Student Life
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins"
        >
          National Service Scheme (NSS)
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-2xl mx-auto mt-4 text-base leading-relaxed"
        >
          "Not Me But You" - Fostering social responsibility, community service, and leadership skills among youth.
        </motion.p>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 justify-center bg-white p-2 border border-slate-100 rounded-3xl shadow-sm">
          {[
            { id: 'about', label: 'About & Unit Staff' },
            { id: 'volunteers', label: 'NSS Volunteers (169)' },
            { id: 'activities', label: 'Regular Activities' },
            { id: 'camps', label: 'Special Camps' },
            { id: 'gallery', label: 'Gallery & Certificates' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 text-sm font-bold rounded-2xl transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            ><span dangerouslySetInnerHTML={{ __html: tab.label }}></span ></button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-white p-8 sm:p-12 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50">
          
          {/* ABOUT TAB */}
          {activeTab === 'about' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-10">
              <div>
                <h2 className="text-3xl font-bold font-poppins text-dark mb-4">National Service Scheme (NSS)</h2>
                <p className="text-slate-600 text-base leading-relaxed text-justify">
                  The National Service Scheme Unit of J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides students with structured opportunities to participate in community service and contribute to social development. The Unit conducts community health initiatives, public-health awareness programmes, blood-donation campaigns, environmental and sanitation drives, rural outreach activities, road-safety education, substance-abuse prevention programmes and observance of nationally significant days.
                </p>
                <p className="text-slate-600 text-base leading-relaxed text-justify mt-4">
                  These activities enable students to apply their academic knowledge in community settings while developing leadership, teamwork, discipline, empathy and civic responsibility. Through sustained community engagement, the NSS Unit seeks to develop socially responsible healthcare professionals committed to improving public health and community well-being.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-6">NSS Unit Staff</h3>
                <div className="overflow-x-auto" data-lenis-prevent="true">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">S.No</th>
                        <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">Name</th>
                        <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">Designation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {nssUnitMembers.map((member) => (
                        <tr key={member.no} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3 text-sm text-slate-400 font-bold"><span dangerouslySetInnerHTML={{ __html: member.no }}></span ></td>
                          <td className="px-4 py-3 font-bold text-dark text-base"><span dangerouslySetInnerHTML={{ __html: member.name }}></span ></td>
                          <td className="px-4 py-3 text-base text-slate-600"><span dangerouslySetInnerHTML={{ __html: member.designation }}></span ></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* VOLUNTEERS TAB */}
          {activeTab === 'volunteers' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold font-poppins text-dark">NSS Volunteers</h2>
                  <p className="text-slate-500 text-base mt-1">Total: {nssVolunteers.length} registered volunteers across all programmes.</p>
                </div>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type="text"
                    placeholder="Search volunteers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary/50 text-base w-64"
                  />
                </div>
              </div>
              <div className="overflow-x-auto max-h-[600px] overflow-y-auto rounded-xl border border-slate-100" data-lenis-prevent="true">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white shadow-sm z-10">
                    <tr className="border-b border-slate-200">
                      <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">S.No</th>
                      <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">Name</th>
                      <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">Course</th>
                      <th className="px-4 py-3 text-sm font-bold text-slate-500 uppercase">Semester</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nssVolunteers
                      .filter(v => 
                        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        v.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        v.sem.toLowerCase().includes(searchTerm.toLowerCase())
                      )
                      .map((vol) => (
                        <tr key={vol.no} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3 text-sm text-slate-400 font-bold"><span dangerouslySetInnerHTML={{ __html: vol.no }}></span ></td>
                          <td className="px-4 py-3 font-semibold text-dark text-base"><span dangerouslySetInnerHTML={{ __html: vol.name }}></span ></td>
                          <td className="px-4 py-3 text-base text-slate-600"><span dangerouslySetInnerHTML={{ __html: vol.course }}></span ></td>
                          <td className="px-4 py-3 text-base text-slate-500"><span dangerouslySetInnerHTML={{ __html: vol.sem }}></span ></td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* ACTIVITIES TAB */}
          {activeTab === 'activities' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-4">Regular Activities</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-3">
                  <FaTint className="text-4xl text-rose-500 mb-2" />
                  <h3 className="text-xl font-bold font-poppins text-dark">Blood Donation Drives</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Organizing frequent blood donation camps in collaboration with government hospitals and Red Cross society to ensure adequate blood supply for emergencies.
                  </p>
                </div>
                
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-3">
                  <FaTree className="text-4xl text-emerald-500 mb-2" />
                  <h3 className="text-xl font-bold font-poppins text-dark">Tree Plantation</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Environmental awareness programs and mass tree plantation drives within the campus and in adopted nearby villages.
                  </p>
                </div>
                
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-3">
                  <FaHandsHelping className="text-4xl text-blue-500 mb-2" />
                  <h3 className="text-xl font-bold font-poppins text-dark">Health & Hygiene Awareness</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Conducting awareness rallies and street plays on communicable diseases, personal hygiene, and sanitation in rural areas.
                  </p>
                </div>
                
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-3">
                  <FaCampground className="text-4xl text-amber-500 mb-2" />
                  <h3 className="text-xl font-bold font-poppins text-dark">Disaster Relief Operations</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Collection of relief materials and active participation in rescue/rehabilitation works during natural calamities.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* CAMPS TAB */}
          {activeTab === 'camps' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-4">Special Camping Programmes</h2>
              
              <div className="bg-slate-900 text-white p-8 rounded-3xl relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
                
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold font-poppins mb-4">Annual 7-Day Rural Camp</h3>
                  <p className="text-white/80 text-base leading-relaxed mb-8 max-w-2xl">
                    Every year, the NSS unit adopts a village and conducts a 7-day special camp. Volunteers stay in the village and work closely with the community.
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                      <span className="block text-3xl font-bold text-accent mb-1">5+</span>
                      <span className="text-sm font-semibold uppercase tracking-wider text-white/70">Adopted Villages</span>
                    </div>
                    <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                      <span className="block text-3xl font-bold text-accent mb-1">500+</span>
                      <span className="text-sm font-semibold uppercase tracking-wider text-white/70">Beneficiaries</span>
                    </div>
                    <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                      <span className="block text-3xl font-bold text-accent mb-1">120+</span>
                      <span className="text-sm font-semibold uppercase tracking-wider text-white/70">Active Volunteers</span>
                    </div>
                  </div>
                  
                  <h4 className="font-bold text-white mb-3">Key Camp Activities:</h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base text-white/80">
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-accent" /> Medical & Dental Checkup</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-accent" /> Eye Screening Camp</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-accent" /> Veterinary Camp</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-accent" /> School Infrastructure Repair</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* GALLERY TAB */}
          {activeTab === 'gallery' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-amber-500 pl-4">Gallery & Certificates</h2>
                <div className="p-3 bg-amber-500/10 text-amber-600 rounded-full">
                  <FaCertificate className="text-2xl" />
                </div>
              </div>
              
              <div className="p-8 bg-slate-50 border border-slate-100 rounded-2xl text-center flex flex-col items-center justify-center">
                <FaCertificate className="text-5xl text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-dark font-poppins mb-2">NSS Volunteer Certification</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
                  Volunteers who complete 240 hours of regular service and attend one special camp are eligible for the NSS certificate issued by the University.
                </p>
                <button className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-sm hover:border-primary hover:text-primary transition-all shadow-sm">
                  View Eligibility Criteria
                </button>
              </div>
              
              <div className="mt-4 text-center">
                <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl text-sm hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
                  Open NSS Photo Gallery
                </button>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
