import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const defaultForms = [
  {
    title: 'Student Feedback',
    description: 'For currently enrolled students to rate teaching, infrastructure, and learning facilities.',
    button_link: 'https://docs.google.com/forms/d/e/1FAIpQLSfeEBo4ITZiZAG0YrJssZxr0-ujvFC1QAd9frDjbr6SasKqSw/viewform?usp=sf_link',
    icon: '🎓',
    theme: 'bg-primary/5 border-primary/10 hover:border-primary text-primary'
  },
  {
    title: 'Teacher Feedback',
    description: 'For faculty members to evaluate curriculum design, academic freedom, and research support.',
    button_link: 'https://docs.google.com/forms/d/e/1FAIpQLSduATovbMfTTqOrEI-duA-ysy-xYuAOLeWctHs_dnn-3TdI4Q/viewform?usp=sf_link',
    icon: '🔬',
    theme: 'bg-accent/5 border-accent/10 hover:border-accent text-accent'
  },
  {
    title: 'Alumni Feedback',
    description: 'For graduates to reflect on course relevance and provide feedback on professional prep.',
    button_link: 'https://docs.google.com/forms/d/e/1FAIpQLSc5pGGlTMlWW077qPv8a12bNwpBIY1W8CRIvap65_qQ-A5tWw/viewform?usp=sf_link',
    icon: '🤝',
    theme: 'bg-emerald-50 border-emerald-100 hover:border-emerald-500 text-emerald-600'
  },
  {
    title: 'Employer Feedback',
    description: 'For recruiters and companies to rate our graduates\' skills, ethics, and performance.',
    button_link: 'https://docs.google.com/forms/d/e/1FAIpQLScHYHQy0tRyBSRR4CDdysnD-17FjFJoNJCCM7TbrBKBRy-J1g/viewform?usp=sf_link',
    icon: '💼',
    theme: 'bg-amber-50 border-amber-100 hover:border-amber-500 text-amber-600'
  }
];

const defaultReports = [
  {
    title: 'Action Taken Report',
    description: 'Summary report on actions and adjustments implemented based on cumulative stakeholder feedback.',
    button_link: '/assets/Files/NAAC/SSR/Criterion/1/1.4.1/5.pdf'
  },
  {
    title: 'Evidence for Action Taken on Feedback',
    description: 'Official verification documents and approvals confirming feedback resolutions.',
    button_link: '/assets/Files/NAAC/SSR/Criterion/1/1.4.1/6.pdf'
  }
];

export default function Feedback() {
  const [headerData, setHeaderData] = useState({
    title: 'Stakeholder Feedback',
    content_text: 'We actively listen to students, teachers, alumni, and industry employers to continually refine our academic quality.'
  });
  const [forms, setForms] = useState(defaultForms);
  const [reports, setReports] = useState(defaultReports);

  useEffect(() => {
    // Fetch header content
    fetch('/api/content.php?page_key=campus&section_key=campus-feedback')
      .then(res => res.json())
      .then(d => {
        if (d.status === 'success' && d.data) {
          setHeaderData({
            title: d.data.title || 'Stakeholder Feedback',
            content_text: d.data.content_text || 'We actively listen to students, teachers, alumni, and industry employers to continually refine our academic quality.'
          });
        }
      })
      .catch(() => {});

    // Fetch repeatable forms and reports
    fetch('/api/page_items.php?page_key=campus&public=true')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && Array.isArray(resData.data)) {
          const feedbackItems = resData.data.filter(item => item.section_key === 'campus-feedback');
          if (feedbackItems.length > 0) {
            // Map forms
            const dbForms = feedbackItems.filter(item => item.category === 'Form' || !item.category);
            const dbReports = feedbackItems.filter(item => item.category === 'Report');
            
            if (dbForms.length > 0) {
              setForms(dbForms.map((item, idx) => ({
                title: item.title,
                description: item.description,
                button_link: item.button_link,
                icon: item.subtitle || defaultForms[idx % defaultForms.length].icon,
                theme: defaultForms[idx % defaultForms.length].theme
              })));
            }
            if (dbReports.length > 0) {
              setReports(dbReports.map(item => ({
                title: item.title,
                description: item.description,
                button_link: item.button_link
              })));
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          Feedback Loop
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          <span dangerouslySetInnerHTML={{ __html: headerData.title }}></span >
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          <span dangerouslySetInnerHTML={{ __html: headerData.content_text }}></span >
        </p>
      </div>

      <div className="max-w-5xl mx-auto flex flex-col gap-12">
        {/* Forms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {forms.map((form, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -4 }}
              className={`p-8 rounded-[2rem] border bg-white shadow-xl shadow-slate-100/50 flex flex-col justify-between items-start gap-6 hover:shadow-2xl transition-all ${form.theme}`}
            >
              <div className="flex flex-col gap-2">
                <div className="text-4xl mb-2"><span dangerouslySetInnerHTML={{ __html: form.icon }}></span ></div>
                <h3 className="font-bold text-dark font-poppins text-xl"><span dangerouslySetInnerHTML={{ __html: form.title }}></span ></h3>
                <p className="text-slate-500 text-sm leading-relaxed"><span dangerouslySetInnerHTML={{ __html: form.description }}></span ></p>
              </div>
              <a
                href={form.button_link}
                target="_blank"
                rel="noreferrer"
                className="w-full text-center bg-dark hover:bg-dark-light text-white font-bold text-sm py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>Access Form Online</span>
                <span>➜</span>
              </a>
            </motion.div>
          ))}
        </div>

        {/* Action Reports */}
        <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl shadow-slate-100">
          <h3 className="text-xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-8">
            Feedback Action Reports
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reports.map((rep, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-100 rounded-3xl p-6 flex flex-col justify-between items-start gap-4 hover:shadow-md transition-all"
              >
                <div className="flex flex-col gap-1.5">
                  <h4 className="font-bold text-dark font-poppins text-base"><span dangerouslySetInnerHTML={{ __html: rep.title }}></span ></h4>
                  <p className="text-slate-500 text-sm leading-relaxed"><span dangerouslySetInnerHTML={{ __html: rep.description }}></span ></p>
                </div>
                <a
                  href={rep.button_link}
                  download
                  className="bg-primary/10 hover:bg-primary/20 text-primary font-bold text-sm px-5 py-2.5 rounded-xl transition-all flex items-center gap-1.5 mt-2"
                >
                  <span>Download Report PDF</span>
                  <span>↓</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
