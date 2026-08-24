import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaLightbulb, FaRocket, FaUsers, FaTrophy, FaCalendarAlt, FaChevronRight } from 'react-icons/fa';

export default function IIC() {
  const [activeTab, setActiveTab] = useState('about');

  const [header, setHeader] = useState({ title: 'Institutional Innovation Council (IIC)', subtitle: 'Innovation & Entrepreneurship', content_text: 'Fostering a culture of innovation, research, and entrepreneurial thinking among students and faculty members.' });
  const [aboutMain, setAboutMain] = useState({ title: 'Institution\'s Innovation Council (IIC)', content_text: 'The Institution\'s Innovation Council (IIC) is established to promote a culture of innovation, creativity, entrepreneurship, and research among students and faculty members. The committee encourages innovative thinking by providing a platform for developing ideas, solving real-world problems, and transforming innovations into viable products, technologies, and start-up ventures.\n\nThe IIC works to strengthen the institution\'s innovation ecosystem through various academic and extracurricular activities aligned with national initiatives for innovation and entrepreneurship.' });
  const [aboutFooter, setAboutFooter] = useState({ content_text: 'The Institution\'s Innovation Council is committed to nurturing future innovators, entrepreneurs, and socially responsible professionals by creating an ecosystem that supports creativity, research, and innovation.' });
  
  const [data, setData] = useState({
    members: [],
    activities: [],
    achievements: [],
    about_lists: { objective: [], activity: [], outcome: [] }
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/content.php?page_key=research-iic&section_key=iic-header&public=true').then(r => r.json()),
      fetch('/api/content.php?page_key=research-iic&section_key=iic-about-main&public=true').then(r => r.json()),
      fetch('/api/content.php?page_key=research-iic&section_key=iic-about-footer&public=true').then(r => r.json()),
      fetch('/api/iic_manager.php?public=true').then(r => r.json())
    ]).then(([h, am, af, d]) => {
      if (h.status === 'success' && h.data) setHeader(h.data);
      if (am.status === 'success' && am.data) setAboutMain(am.data);
      if (af.status === 'success' && af.data) setAboutFooter(af.data);
      if (d.status === 'success' && d.data) setData(d.data);
    }).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full"
        ><span dangerouslySetInnerHTML={{ __html: header.subtitle }}></span ></motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins"
        ><span dangerouslySetInnerHTML={{ __html: header.title }}></span ></motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-2xl mx-auto mt-4 text-base leading-relaxed"
        ><span dangerouslySetInnerHTML={{ __html: header.content_text }}></span ></motion.p>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 justify-center bg-white p-2 border border-slate-100 rounded-3xl shadow-sm">
          {[
            { id: 'about', label: 'About & Vision' },
            { id: 'members', label: 'Members & Committees' },
            { id: 'activities', label: 'Activities & Events' },
            { id: 'achievements', label: 'Achievements' },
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
                <h2 className="text-3xl font-bold font-poppins text-dark mb-4"><span dangerouslySetInnerHTML={{ __html: aboutMain.title }}></span ></h2>
                {aboutMain.content_text.split('\n\n').map((para, idx) => (
                  <p key={idx} className="text-slate-600 text-base leading-relaxed text-justify mb-4"><span dangerouslySetInnerHTML={{ __html: para }}></span ></p>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-2xl font-bold font-poppins text-dark mb-4 flex items-center gap-2"><FaLightbulb className="text-amber-500" /> Objectives</h3>
                  <ul className="flex flex-col gap-2">
                    {data.about_lists.objective.map((obj) => (
                      <li key={obj.id} className="flex items-start gap-2 text-base text-slate-600">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: obj.content }}></span ></li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-2xl font-bold font-poppins text-dark mb-4 flex items-center gap-2"><FaRocket className="text-secondary" /> Major Activities</h3>
                  <ul className="flex flex-col gap-2">
                    {data.about_lists.activity.map((act) => (
                      <li key={act.id} className="flex items-start gap-2 text-base text-slate-600">
                        <div className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: act.content }}></span ></li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold font-poppins text-dark mb-4 flex items-center gap-2"><FaTrophy className="text-amber-500" /> Expected Outcomes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {data.about_lists.outcome.map((out, idx) => (
                    <div key={out.id} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-base text-slate-600">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center mb-3">
                        <span className="text-sm font-bold text-amber-600">{String(idx+1).padStart(2,'0')}</span>
                      </div><span dangerouslySetInnerHTML={{ __html: out.content }}></span ></div>
                  ))}
                </div>
                <p className="text-base text-slate-600 leading-relaxed text-justify mt-6"><span dangerouslySetInnerHTML={{ __html: aboutFooter.content_text }}></span ></p>
              </div>
            </motion.div>
          )}

          {/* MEMBERS TAB */}
          {activeTab === 'members' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-4">IIC Committee Members</h2>
              <div className="overflow-x-auto" data-lenis-prevent="true">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-sm font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-4">Sr. No.</th>
                      <th className="px-4 py-4">Name</th>
                      <th className="px-4 py-4">Member Type</th>
                      <th className="px-4 py-4">Key Role / Position</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-base text-slate-600">
                    {data.members.map((member, idx) => (
                      <tr key={member.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-4 text-slate-400 font-bold text-sm">{idx + 1}</td>
                        <td className="px-4 py-4 font-bold text-dark"><span dangerouslySetInnerHTML={{ __html: member.name }}></span ></td>
                        <td className="px-4 py-4"><span dangerouslySetInnerHTML={{ __html: member.member_type }}></span ></td>
                        <td className="px-4 py-4"><span dangerouslySetInnerHTML={{ __html: member.role }}></span ></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* ACTIVITIES TAB */}
          {activeTab === 'activities' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-4">Activities, Events & Gallery</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.activities.map((event) => (
                  <div key={event.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-3 group hover:border-primary/30 transition-colors">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent bg-accent/10 w-fit px-2 py-0.5 rounded"><span dangerouslySetInnerHTML={{ __html: event.activity_type }}></span ></span>
                    <h3 className="text-base font-bold font-poppins text-dark group-hover:text-primary transition-colors"><span dangerouslySetInnerHTML={{ __html: event.title }}></span ></h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500 font-semibold mt-auto">
                      <FaCalendarAlt /><span dangerouslySetInnerHTML={{ __html: event.event_date }}></span ></div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 text-center">
                <button className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-sm hover:border-primary hover:text-primary transition-colors inline-flex items-center gap-2">
                  View Full Gallery <FaChevronRight />
                </button>
              </div>
            </motion.div>
          )}

          {/* ACHIEVEMENTS TAB */}
          {activeTab === 'achievements' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
              <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-amber-500 pl-4 mb-4">Key Achievements</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {data.achievements.map((ach, idx) => (
                  <div key={ach.id} className={`p-8 rounded-2xl text-white shadow-lg ${idx % 2 === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-orange-500/20' : 'bg-gradient-to-br from-primary to-secondary shadow-primary/20'}`}>
                    {idx % 2 === 0 ? <FaTrophy className="text-4xl mb-4" /> : <FaLightbulb className="text-4xl mb-4" />}
                    <h3 className="text-2xl font-bold font-poppins mb-2"><span dangerouslySetInnerHTML={{ __html: ach.title }}></span ></h3>
                    <p className="text-base text-white/90"><span dangerouslySetInnerHTML={{ __html: ach.description }}></span ></p>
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
