const slides = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=1200&q=80',
    title: 'Study in India',
    subtitle: 'World-Class Pharmacy Education at JKKMIHSCP',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=1200&q=80',
    title: 'Excellence in Research & Innovation',
    subtitle: 'Join our vibrant international academic community',
  },
];

const whyIndia = [
  'Globally recognized qualifications',
  'Affordable tuition fees and living expenses',
  'English-medium education',
  'Experienced faculty and modern laboratories',
  'Industry-oriented curriculum',
  'Advanced research and innovation facilities',
  'Diverse cultural experience',
  'Safe and inclusive learning environment',
  'Excellent career and higher education opportunities',
];

const programmes = [
  { icon: 'FaGraduationCap', title: 'Diploma in Pharmacy', short: 'D.Pharm' },
  { icon: 'FaGraduationCap', title: 'Bachelor of Pharmacy', short: 'B.Pharm' },
  { icon: 'FaGraduationCap', title: 'Master of Pharmacy', short: 'M.Pharm' },
  { icon: 'FaMicroscope', title: 'Doctoral Programmes', short: 'Ph.D.' },
  { icon: 'FaFlask', title: 'Certificate & Short-Term Courses', short: 'Certificate' },
  { icon: 'FaMicroscope', title: 'Research & Innovation Programmes', short: 'Research' },
];

const higherStudy = [
  {
    category: 'Pharmacy',
    icon: 'FaFlask',
    gradient: 'from-violet-500 to-purple-600',
    items: [
      'M.Pharm (All Specializations)',
      'Pharm.D (Post Baccalaureate)',
      'Ph.D. in Pharmaceutical Sciences',
    ],
  },
  {
    category: 'Management',
    icon: 'FaBriefcase',
    gradient: 'from-blue-500 to-cyan-600',
    items: [
      'MBA in Pharmaceutical Management',
      'MBA in Hospital Management',
      'MBA in Healthcare Management',
      'MBA in General Management',
    ],
  },
  {
    category: 'Clinical & Healthcare Sciences',
    icon: 'FaFlask',
    gradient: 'from-emerald-500 to-teal-600',
    items: [
      'M.Sc. Clinical Research',
      'M.Sc. Pharmacology',
      'M.Sc. Medical Biotechnology',
      'M.Sc. Medical Microbiology',
      'M.Sc. Medical Biochemistry',
      'M.Sc. Toxicology',
    ],
  },
  {
    category: 'Regulatory & Quality',
    icon: 'FaGlobe',
    gradient: 'from-orange-500 to-amber-600',
    items: [
      'PG Diploma in Regulatory Affairs',
      'PG Diploma in Clinical Research',
      'PG Diploma in Pharmacovigilance',
      'PG Diploma in Quality Assurance',
      'PG Diploma in Intellectual Property Rights (IPR)',
    ],
  },
  {
    category: 'Research & Innovation',
    icon: 'FaMicroscope',
    gradient: 'from-rose-500 to-pink-600',
    items: [
      'Junior Research Fellowship (JRF)',
      'Senior Research Fellowship (SRF)',
      'Research Associate (RA) Programmes',
      'Government-Funded Research Projects',
      'Doctoral Research Opportunities',
    ],
  },
];

const data = {
  slides,
  whyIndia,
  programmes,
  higherStudy
};

fetch('http://localhost:3000/api/study_in_india_settings.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
})
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));
