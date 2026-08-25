import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';

const defaultAntiRaggingMembers = [
  { name: 'Dr. P. PERUMAL', role: 'Principal', position: 'Chairman' },
  { name: 'Mr. A. VETRIVEL', role: 'Lawyer', position: 'Vice Chairman' },
  { name: 'Mr. C. VADIVELKUMAR', role: 'Department Of Police', position: 'Member Secretary' },
  { name: 'Mr. K. ILLAYARAJA', role: 'Reporter', position: 'Convenor' },
  { name: 'Dr. P. MOHANRAJ', role: 'Faculty', position: 'Member' },
  { name: 'Dr. S. SELVARAJ', role: 'Faculty', position: 'Member' },
  { name: 'Dr. K. K. SENTHILKUMAR', role: 'Faculty', position: 'Member' },
  { name: 'Mr. S. KANNAN', role: 'Faculty', position: 'Member' },
  { name: 'Dr. J. PRIYA', role: 'Faculty', position: 'Member' },
  { name: 'Mr. G. M. SIVAKUMAR', role: 'Faculty', position: 'Member' },
  { name: 'Mr. T. P. MANIKANDAN', role: 'Lab Assistant', position: 'Member' },
  { name: 'Mr. RANJITHKUMAR S', role: 'Student', position: 'Member' },
  { name: 'Ms. JANAT SELVIYA P', role: 'Student', position: 'Member' },
  { name: 'Mr. KAVIARASAN. R', role: 'Student', position: 'Member' }
];

const defaultAntiRaggingSquad = [
  { name: 'Dr. P. PERUMAL', role: 'Principal', position: 'Chairman' },
  { name: 'Dr. P. MOHANRAJ', role: 'Faculty', position: 'Member' },
  { name: 'Dr. S. SELVARAJ', role: 'Faculty', position: 'Member' },
  { name: 'Dr. K. K. SENTHILKUMAR', role: 'Faculty', position: 'Member' },
  { name: 'Mr. S. KANNAN', role: 'Faculty', position: 'Member' },
  { name: 'Dr. J. PRIYA', role: 'Faculty', position: 'Member' },
  { name: 'Mr. G. M. SIVAKUMAR', role: 'Faculty', position: 'Member' },
  { name: 'Mr. KAVIARASAN R', role: 'Student', position: 'Member' }
];

const defaultShcMembers = [
  { name: 'Dr. K. Abhenaya', role: 'Presiding Officer', position: 'Chairperson' },
  { name: 'Dr. S. Gandhimathi', role: 'Member', position: 'Member' },
  { name: 'Mrs. Gomathi', role: 'Member', position: 'Member' },
  { name: 'Ms. D. Dineshya', role: 'Member', position: 'Member' },
  { name: 'Ms. R. P. Rithika', role: 'Member', position: 'Member' },
  { name: 'Ms. R. G. Harishma', role: 'Member', position: 'Member' },
  { name: 'Mrs. S. Uma Roselin', role: 'Advocate', position: 'External Member' }
];

const defaultShcObjectives = [
  'To provide a safe and harassment-free academic and work environment.',
  'To prevent incidents of sexual harassment through awareness and education.',
  'To receive and redress complaints in a confidential and impartial manner.',
  'To promote gender sensitivity, dignity, and equality across the institution.',
  'To recommend appropriate corrective and preventive measures in accordance with statutory provisions.'
];

const defaultScstMembers = [
  { name: 'Dr. P. PERUMAL', role: 'Principal', position: 'Chair Person' },
  { name: 'Dr. P. MOHANRAJ', role: 'Professor', position: 'Member' },
  { name: 'Dr. J. PRIYA', role: 'Associate Professor', position: 'Member' },
  { name: 'Ms. M. REVATHI', role: 'Associate Professor', position: 'Member' },
  { name: 'Dr. S. YOGA KRISHNAN', role: 'Assistant Professor', position: 'Member' },
  { name: 'Mr. K. VARATHARAJAN', role: 'Librarian', position: 'Member' },
  { name: 'Mr. T. P. MANIKANDAN', role: 'Non-Teaching Staff', position: 'Member' }
];

const defaultGrievanceMembers = [
  { name: 'Dr. P. PERUMAL', role: 'Principal', position: 'Chair Person' },
  { name: 'Dr. P. MOHANRAJ', role: 'Professor', position: 'Internal Member' },
  { name: 'Dr. S. SELVARAJ', role: 'Professor', position: 'Internal Member' },
  { name: 'Dr. K. K. SENTHILKUMAR', role: 'Associate Professor', position: 'Internal Member' },
  { name: 'Mr. S. KANNAN', role: 'Associate Professor', position: 'Internal Member' },
  { name: 'Dr. J. PRIYA', role: 'Associate Professor', position: 'Internal Member' },
  { name: 'Dr. K. ABHENAYA', role: 'Associate Professor', position: 'Internal Member' },
  { name: 'Mr. G. M. SIVAKUMAR', role: 'Associate Professor', position: 'Internal Member' },
  { name: 'Ms. M. REVATHI', role: 'Associate Professor', position: 'Internal Member' },
  { name: 'Mrs. K. AMUDHAVALLI', role: 'Assistant Professor', position: 'Internal Member' },
  { name: 'Mr. K. GOBINATH', role: 'Assistant Professor', position: 'Internal Member' },
  { name: 'Mr. C. GOVINDARAJ', role: 'Assistant Professor', position: 'Internal Member' },
  { name: 'Dr. S. YOGAKRISHNAN', role: 'Assistant Professor', position: 'Internal Member' },
  { name: 'Mr. R. KAVIARASAN', role: 'III Pharm D Student', position: 'Student Representative' },
  { name: 'Ms. M. KOKILA', role: 'IV B. Pharm Student', position: 'Student Representative' }
];

const defaultNssInitiatives = [
  'Community health camps and blood-donation campaign setups.',
  'Environmental protection and sanitation/hygiene drives.',
  'Rural medical outreach activities & distribution.',
  'Road-safety educational campaigns and substance-abuse prevention.',
  'Observance of nationally significant days and awareness rallies.'
];

const defaultHealthFacilities = [
  {
    title: 'Medical Center',
    description: 'A dedicated medical room equipped with patient beds, basic testing gear, and essential medicines. A visiting doctor conducts routine health checkups weekly.'
  },
  {
    title: 'Dedicated Ambulance',
    description: 'A dedicated 24/7 institutional ambulance stationed on-campus for immediate transit to neighboring multi-specialty partner hospitals in case of emergencies.'
  },
  {
    title: 'First-Aid Repositories',
    description: 'Every laboratory, hostel warden desk, and transit bus is equipped with fresh first-aid kits and emergency procedures list.'
  },
  {
    title: 'Hostel Medical Support',
    description: 'Residential wardens are trained in first-aid procedures and basic emergency care. Medicine stocks are audited monthly.'
  }
];

const defaultTabs = [
  { id: 'anti-ragging', name: 'Anti Ragging' },
  { id: 'sexual-harassment', name: 'Sexual Harassment Committee' },
  { id: 'internal-complaints', name: 'Internal Complaints Committee' },
  { id: 'sc-st', name: 'SC/ST Cell' },
  { id: 'grievance-redressal', name: 'Grievance Redressal' },
  { id: 'nss', name: 'NSS Committee' },
  { id: 'health-facilities', name: 'Health Facilities' }
];

export default function Committees() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('anti-ragging');
  const [tabs, setTabs] = useState(defaultTabs);

  // Dynamic States
  const [headerData, setHeaderData] = useState({
    title: 'Committees & Welfare Cells',
    subtitle: 'Governance & Welfare',
    content_text: 'Ensuring student safety, legal compliance, rights protection, and community engagement.'
  });

  const [antiRaggingData, setAntiRaggingData] = useState({
    info: {
      title: 'Ragging is a Social Crime',
      content_text: 'As per the statutory guidelines of the Pharmacy Council of India (PCI), ragging is strictly prohibited within and outside the college campus. Any student participating directly or indirectly in ragging is subject to severe disciplinary and legal action, including immediate dismissal from the college and imprisonment up to three years with a fine of ₹50,000.',
      button_text: 'File Ragging Incident Grievance Online',
      button_link: 'https://docs.google.com/forms/d/1NXZpn2PyXZ-Tph3yAgpD7QIp3HX8ioVdAP_SqwKUzxo/edit'
    },
    members: defaultAntiRaggingMembers,
    squad: defaultAntiRaggingSquad
  });

  const [shcData, setShcData] = useState({
    info: {
      title: 'Sexual Harassment Prevention Committee',
      content_text: 'The Sexual Harassment Prevention Committee is constituted in accordance with the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013. The Committee is committed to fostering a safe, secure, inclusive, and respectful environment for all students, faculty, staff, and visitors. The Committee works to prevent sexual harassment through awareness, sensitization, and timely redressal of complaints. It ensures that every complaint is handled with fairness, confidentiality, and impartiality while protecting the dignity and rights of all individuals. The institution follows a Zero Tolerance Policy towards any form of sexual harassment and strives to maintain a campus culture based on equality, mutual respect, and professional ethics.',
      contact_info: "Sexual Harassment Prevention Committee (Internal Committee)\nJ.K.K. Munirajah Institute of Health Sciences College of Pharmacy\nT.N. Palayam, Gobichettipalayam, Erode – 638506",
      contact_email: 'abhenaya@jkkmihscp.org',
      button_text: 'File a Complaint Confidentially',
      button_link: 'https://docs.google.com/forms/d/1F6ZZr6y0dlRmavprV92rysnBi44DiycJv_f7fyMD554/edit'
    },
    objectives: defaultShcObjectives,
    members: defaultShcMembers
  });

  const [scstData, setScstData] = useState({
    info: {
      title: 'Committee for SC / ST Welfare',
      content_text: 'The SC/ST cell was established to prevent atrocities and protect the rights of students and staff belonging to Scheduled Castes and Scheduled Tribes. The committee is constituted under the Scheduled Caste and the Scheduled Tribes (Prevention of Atrocities) Act, 1989 (No. 33 of 1989).',
      secondary_content: 'The cell is responsible for ensuring social equality on campus, implementing government scholarship allocations, addressing grievances, and building a highly inclusive environment.'
    },
    members: defaultScstMembers
  });

  const [grievanceData, setGrievanceData] = useState({
    info: {
      title: 'Grievance Redressal Committee',
      student_title: 'For Students',
      student_text: 'The cell maintains a congenial environment, encouraging students to express their concerns candidly without fear of victimization. It develops a responsive, accountable attitude to prevent partiality or issues in academic or hostel services.',
      staff_title: 'For Staff Members',
      staff_text: 'Any staff facing professional or personal campus difficulties can approach the committee. The cell ensures complete confidentiality and works directly with management to deliver resolutions.',
      button_text: 'Submit Grievance Redressal Form Online',
      button_link: 'https://docs.google.com/forms/d/1xRBshbpGs4s1Ye-PoOd59nh46BzuAf_4zqx-2anGctQ/edit'
    },
    members: defaultGrievanceMembers
  });

  const [nssData, setNssData] = useState({
    info: {
      title: 'National Service Scheme (NSS)',
      content_text: 'The National Service Scheme Unit of J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides students with structured opportunities to participate in community service and contribute to social development.',
      secondary_content: 'These activities enable pharmacy students to apply their healthcare knowledge in rural settings while developing critical leadership, teamwork, empathy, and civic responsibility.'
    },
    initiatives: defaultNssInitiatives
  });

  const [healthData, setHealthData] = useState({
    info: {
      title: 'On-Campus Health & Medical Facilities',
      content_text: 'The safety and physical well-being of our students and staff members are of highest priority. The college maintains advanced healthcare resources to manage emergencies and daily requirements.'
    },
    facilities: defaultHealthFacilities
  });

  // Fetch dynamic content
  useEffect(() => {
    fetch('/api/committees_manager.php?public=true')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && resData.data) {
          const d = resData.data;
          if (d.header) setHeaderData(d.header);

          if (d.anti_ragging) {
            setAntiRaggingData({
              info: d.anti_ragging.info || antiRaggingData.info,
              members: Array.isArray(d.anti_ragging.members) && d.anti_ragging.members.length > 0 ? d.anti_ragging.members : defaultAntiRaggingMembers,
              squad: Array.isArray(d.anti_ragging.squad) && d.anti_ragging.squad.length > 0 ? d.anti_ragging.squad : defaultAntiRaggingSquad
            });
          }

          if (d.shc) {
            setShcData({
              info: d.shc.info || shcData.info,
              objectives: Array.isArray(d.shc.objectives) && d.shc.objectives.length > 0 ? d.shc.objectives.map((o) => (typeof o === 'string' ? o : o.content)) : defaultShcObjectives,
              members: Array.isArray(d.shc.members) && d.shc.members.length > 0 ? d.shc.members : defaultShcMembers
            });
          }

          if (d.scst) {
            setScstData({
              info: d.scst.info || scstData.info,
              members: Array.isArray(d.scst.members) && d.scst.members.length > 0 ? d.scst.members : defaultScstMembers
            });
          }

          if (d.grievance) {
            setGrievanceData({
              info: d.grievance.info || grievanceData.info,
              members: Array.isArray(d.grievance.members) && d.grievance.members.length > 0 ? d.grievance.members : defaultGrievanceMembers
            });
          }

          if (d.nss) {
            setNssData({
              info: d.nss.info || nssData.info,
              initiatives: Array.isArray(d.nss.initiatives) && d.nss.initiatives.length > 0 ? d.nss.initiatives.map((i) => (typeof i === 'string' ? i : i.content)) : defaultNssInitiatives
            });
          }

          if (d.health) {
            setHealthData({
              info: d.health.info || healthData.info,
              facilities: Array.isArray(d.health.facilities) && d.health.facilities.length > 0 ? d.health.facilities : defaultHealthFacilities
            });
          }
        }
      })
      .catch(() => {});

    fetch('/api/menu_settings.php')
      .then(r => r.json())
      .then(res => {
        if (res.status === 'success' && Array.isArray(res.data)) {
          const match = res.data.find(m => 
            m.name.toLowerCase().includes('committee') || 
            (m.dropdown && m.dropdown.some(s => s.path.startsWith('/committees/')))
          );
          if (match && Array.isArray(match.dropdown)) {
            const list = match.dropdown.map(s => {
              const tid = s.path.split('/').pop();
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
    const matchingTab = tabs.find((t) => t.id === lastSegment);
    if (matchingTab) {
      setActiveTab(matchingTab.id);
    }
  }, [location, tabs]);

  const handleTabChange = (id) => {
    setActiveTab(id);
    navigate(`/committees/${id}`);
  };

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full" dangerouslySetInnerHTML={{ __html: headerData.subtitle || 'Governance & Welfare' }}></span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins" dangerouslySetInnerHTML={{ __html: headerData.title || 'Committees & Welfare Cells' }}></h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: headerData.content_text || 'Ensuring student safety, legal compliance, rights protection, and community engagement.' }}></p>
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

      {/* Panels */}
      <div className="max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'anti-ragging' && (
            <motion.div
              key="anti-ragging"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-10"
            >
              {/* Rules banner */}
              <div className="bg-red-50 border-l-4 border-red-500 p-8 rounded-r-[2rem] flex flex-col gap-3">
                <h3 className="text-xl font-bold text-red-800 font-poppins">
                  {antiRaggingData.info.title || 'Ragging is a Social Crime'}
                </h3>
                <p className="text-red-700/80 text-base leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: antiRaggingData.info.content_text }}></span ></p>
                {antiRaggingData.info.button_link && (
                  <a
                    href={antiRaggingData.info.button_link}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-6 py-3 rounded-full transition-all w-fit mt-2 shadow-sm"
                  >
                    {antiRaggingData.info.button_text || 'File Ragging Incident Grievance Online'}
                  </a>
                )}
              </div>

              {/* Committee Table */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-6">
                  Anti-Ragging Committee Composition
                </h3>
                <div className="overflow-x-auto" data-lenis-prevent="true">
                  <table className="w-full text-base text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                        <th className="py-3 px-4 font-bold">Committee Position</th>
                        <th className="py-3 px-4 font-bold">Member Name</th>
                        <th className="py-3 px-4 font-bold">Designation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-slate-600">
                      {antiRaggingData.members.map((m, idx) => (
                        <tr key={m.id || idx} className="hover:bg-slate-50/50">
                          <td className="py-3.5 px-4 font-bold text-sm text-primary"><span dangerouslySetInnerHTML={{ __html: m.position }}></span ></td>
                          <td className="py-3.5 px-4 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: m.name }}></span ></td>
                          <td className="py-3.5 px-4"><span dangerouslySetInnerHTML={{ __html: m.role }}></span ></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Squad Table */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-6">
                  Anti-Ragging Vigilance Squad
                </h3>
                <div className="overflow-x-auto" data-lenis-prevent="true">
                  <table className="w-full text-base text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                        <th className="py-3 px-4 font-bold">Squad Position</th>
                        <th className="py-3 px-4 font-bold">Member Name</th>
                        <th className="py-3 px-4 font-bold">Designation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-slate-600">
                      {antiRaggingData.squad.map((m, idx) => (
                        <tr key={m.id || idx} className="hover:bg-slate-50/50">
                          <td className="py-3.5 px-4 font-bold text-sm text-accent"><span dangerouslySetInnerHTML={{ __html: m.position }}></span ></td>
                          <td className="py-3.5 px-4 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: m.name }}></span ></td>
                          <td className="py-3.5 px-4"><span dangerouslySetInnerHTML={{ __html: m.role }}></span ></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {['sexual-harassment', 'internal-complaints'].includes(activeTab) && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-10"
            >
              {/* Introduction and POSH laws */}
              <div className="bg-white border border-slate-100 p-8 sm:p-12 rounded-[2.5rem] shadow-xl shadow-slate-100 flex flex-col gap-6">
                <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">
                  {activeTab === 'internal-complaints'
                    ? 'Internal Complaints Committee (ICC)'
                    : (shcData.info.title || 'Sexual Harassment Prevention Committee')}
                </h3>
                <p className="text-slate-600 text-base leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: shcData.info.content_text }}></span ></p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-50">
                  <div className="flex flex-col gap-2">
                    <h4 className="font-bold text-dark font-poppins text-sm uppercase tracking-wide">Objectives</h4>
                    <ul className="text-slate-500 text-sm list-disc pl-4 flex flex-col gap-1.5 leading-relaxed text-justify">
                      {shcData.objectives.map((obj, idx) => (
                        <li key={idx}><span dangerouslySetInnerHTML={{ __html: obj }}></span ></li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col justify-end gap-3">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                      <strong>Contact:</strong>
                      <br /><span dangerouslySetInnerHTML={{ __html: shcData.info.contact_info }}></span ><br />
                      <strong>Email:</strong><span dangerouslySetInnerHTML={{ __html: shcData.info.contact_email }}></span ></div>
                    {shcData.info.button_link && (
                      <a
                        href={shcData.info.button_link}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-primary hover:bg-primary-dark text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md text-center transition-all"
                      >
                        {shcData.info.button_text || 'File a Complaint Confidentially'}
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Committee Table */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-6">
                  Committee Members
                </h3>
                <div className="overflow-x-auto" data-lenis-prevent="true">
                  <table className="w-full text-base text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                        <th className="py-3 px-4 font-bold w-16">S. No.</th>
                        <th className="py-3 px-4 font-bold">Name</th>
                        <th className="py-3 px-4 font-bold">Designation in Committee</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-slate-600">
                      {shcData.members.map((m, idx) => (
                        <tr key={m.id || idx} className="hover:bg-slate-50/50">
                          <td className="py-3.5 px-4 font-bold text-sm text-slate-400">{idx + 1}</td>
                          <td className="py-3.5 px-4 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: m.name }}></span ></td>
                          <td className="py-3.5 px-4"><span dangerouslySetInnerHTML={{ __html: m.role }}></span ></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'sc-st' && (
            <motion.div
              key="sc-st"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-10"
            >
              {/* Introduction */}
              <div className="bg-white border border-slate-100 p-8 sm:p-12 rounded-[2.5rem] shadow-xl shadow-slate-100 flex flex-col gap-6">
                <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">
                  {scstData.info.title || 'Committee for SC / ST Welfare'}
                </h3>
                <p className="text-slate-600 text-base leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: scstData.info.content_text }}></span ></p>
                <p className="text-slate-500 text-sm leading-relaxed"><span dangerouslySetInnerHTML={{ __html: scstData.info.secondary_content }}></span ></p>
              </div>

              {/* Committee Table */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-6">
                  SC/ST Committee Composition
                </h3>
                <div className="overflow-x-auto" data-lenis-prevent="true">
                  <table className="w-full text-base text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                        <th className="py-3 px-4 font-bold">Committee Position</th>
                        <th className="py-3 px-4 font-bold">Member Name</th>
                        <th className="py-3 px-4 font-bold">Designation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-slate-600">
                      {scstData.members.map((m, idx) => (
                        <tr key={m.id || idx} className="hover:bg-slate-50/50">
                          <td className="py-3.5 px-4 font-bold text-sm text-accent"><span dangerouslySetInnerHTML={{ __html: m.position }}></span ></td>
                          <td className="py-3.5 px-4 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: m.name }}></span ></td>
                          <td className="py-3.5 px-4"><span dangerouslySetInnerHTML={{ __html: m.role }}></span ></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'grievance-redressal' && (
            <motion.div
              key="grievance-redressal"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-10"
            >
              {/* Introduction and description */}
              <div className="bg-white border border-slate-100 p-8 sm:p-12 rounded-[2.5rem] shadow-xl shadow-slate-100 flex flex-col gap-6">
                <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4">
                  {grievanceData.info.title || 'Grievance Redressal Committee'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="flex flex-col gap-3">
                    <h4 className="font-bold text-dark font-poppins text-base">
                      {grievanceData.info.student_title || 'For Students'}
                    </h4>
                    <p className="text-slate-500 text-sm leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: grievanceData.info.student_text }}></span ></p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <h4 className="font-bold text-dark font-poppins text-base">
                      {grievanceData.info.staff_title || 'For Staff Members'}
                    </h4>
                    <p className="text-slate-500 text-sm leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: grievanceData.info.staff_text }}></span ></p>
                  </div>
                </div>
                {grievanceData.info.button_link && (
                  <div className="pt-6 border-t border-slate-50 text-center">
                    <a
                      href={grievanceData.info.button_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block bg-primary hover:bg-primary-dark text-white font-bold text-sm px-8 py-4 rounded-xl shadow-md transition-all"
                    >
                      {grievanceData.info.button_text || 'Submit Grievance Redressal Form Online'}
                    </a>
                  </div>
                )}
              </div>

              {/* Committee Table */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
                <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-6">
                  Grievance Redressal Committee Composition
                </h3>
                <div className="overflow-x-auto" data-lenis-prevent="true">
                  <table className="w-full text-base text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                        <th className="py-3 px-4 font-bold">Committee Position</th>
                        <th className="py-3 px-4 font-bold">Member Name</th>
                        <th className="py-3 px-4 font-bold">Designation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-slate-600">
                      {grievanceData.members.map((m, idx) => (
                        <tr key={m.id || idx} className="hover:bg-slate-50/50">
                          <td className="py-3.5 px-4 font-bold text-sm text-accent"><span dangerouslySetInnerHTML={{ __html: m.position }}></span ></td>
                          <td className="py-3.5 px-4 font-bold text-dark font-poppins"><span dangerouslySetInnerHTML={{ __html: m.name }}></span ></td>
                          <td className="py-3.5 px-4"><span dangerouslySetInnerHTML={{ __html: m.role }}></span ></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'nss' && (
            <motion.div
              key="nss"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100 flex flex-col gap-6"
            >
              <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-2">
                {nssData.info.title || 'National Service Scheme (NSS)'}
              </h3>
              <p className="text-slate-600 text-base leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: nssData.info.content_text }}></span ></p>
              <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 flex flex-col gap-3 mt-2">
                <h4 className="font-bold text-dark font-poppins text-sm uppercase tracking-wide">
                  NSS Volunteer Initiatives
                </h4>
                <ul className="text-slate-500 text-sm list-disc pl-4 flex flex-col gap-2 leading-relaxed text-justify">
                  {nssData.initiatives.map((init, idx) => (
                    <li key={idx}><span dangerouslySetInnerHTML={{ __html: init }}></span ></li>
                  ))}
                </ul>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: nssData.info.secondary_content }}></span ></p>
            </motion.div>
          )}

          {activeTab === 'health-facilities' && (
            <motion.div
              key="health-facilities"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100 flex flex-col gap-6"
            >
              <h3 className="text-2xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-2">
                {healthData.info.title || 'On-Campus Health & Medical Facilities'}
              </h3>
              <p className="text-slate-600 text-base leading-relaxed text-justify"><span dangerouslySetInnerHTML={{ __html: healthData.info.content_text }}></span ></p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                {healthData.facilities.map((fac, idx) => (
                  <div key={fac.id || idx} className="border border-slate-100 rounded-2xl p-5 hover:shadow-md transition-all">
                    <h4 className="font-bold text-dark font-poppins text-base mb-2"><span dangerouslySetInnerHTML={{ __html: fac.title }}></span ></h4>
                    <p className="text-slate-500 text-sm leading-relaxed"><span dangerouslySetInnerHTML={{ __html: fac.description }}></span ></p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
