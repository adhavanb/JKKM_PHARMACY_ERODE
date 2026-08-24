const fees = [
  { name: 'Pharm.D', gq: '₹2,10,000', mq: '₹5,25,000', label: 'GQ (Govt Quota) / MQ (Mgmt Quota)' },
  { name: 'B.Pharm', gq: '₹50,000', mq: '₹80,000', label: 'GQ (Govt Quota) / MQ (Mgmt Quota)' },
  { name: 'D.Pharm', gq: '₹50,000', mq: '₹50,000', label: 'Fixed Tuition Fee' },
  { name: 'M.Pharm (Pharmaceutics)', gq: '₹60,000', mq: '₹60,000', label: 'Fixed Tuition Fee' },
  { name: 'M.Pharm (Pharmaceutical Chemistry)', gq: '₹50,000', mq: '₹50,000', label: 'Fixed Tuition Fee' },
];

const steps = [
  { step: '1', title: 'Eligibility Verification', desc: 'Confirm academic qualifications satisfy the course-specific criteria.' },
  { step: '2', title: 'Study In India Portal', desc: 'Complete registration through the official Study in India Government portal.' },
  { step: '3', title: 'Application Submission', desc: 'Submit the institution application along with the application fee.' },
  { step: '4', title: 'Document Submission', desc: 'Provide passport copies, academic records, equivalence certificates, and medical fitness proofs.' },
  { step: '5', title: 'Assessment', desc: 'Verification of academic equivalence, eligibility matching, and seat availability.' },
  { step: '6', title: 'Provisional Admission', desc: 'Provisional Admission Offer letter is issued upon verification.' },
  { step: '7', title: 'Student Visa', desc: 'Apply and secure a valid Student Visa / e-Student Visa from the Indian Embassy.' },
  { step: '8', title: 'Reporting & Verification', desc: 'Report to the college with all original certificates, passport, and visa.' },
  { step: '9', title: 'Immigration Registration', desc: 'Complete e-FRRO registration as mandated by the Government of India.' },
];

const facilities = [
  'Admission Guidance', 'Hostel Accommodation', 'Academic Infrastructure',
  'Library & Digital Resources', 'Health & Emergency Services', 'Food & Transportation',
  'Student Welfare Support', 'Sports & Recreation Facilities', 'Specialized Tutoring'
];

const faqs = [
  { q: "Is the institution approved by PCI and AICTE?", a: "Yes, JKKMIHSCP is approved by the Pharmacy Council of India (PCI) and the All India Council for Technical Education (AICTE)." },
  { q: "What is the mode of application?", a: "Applications can be submitted both online through our admission portal and offline at the college admissions office." },
  { q: "Do you provide hostel facilities for students?", a: "Yes, we provide separate, secure, and fully equipped hostel accommodations for boys and girls with hygienic mess facilities." },
  { q: "Are scholarships available?", a: "Eligible students can apply for State and Central Government scholarships. We assist students in the application process." },
  { q: "Is there any entrance exam for admission?", a: "Admission is generally based on the merit of qualifying examinations and counseling processes as per government norms." }
];

const eligibility = [
  { id: 'dpharm', label: 'D. Pharm (Diploma in Pharmacy)', seats: '60 Seats', duration: '2 Years', content: [
    "Passed Intermediate/10+2 examination in Science with Physics, Chemistry, Biology and/or Mathematics including English.",
    "Working days: Not less than 180 working days per academic year + 500 hours practical training (minimum 3 months).",
    "Attendance: At least 75% attendance in individual courses (theory and practical separately).",
    "Relaxation: Up to 10% on medical grounds (with Govt. Hospital certificate) and 5% by VC recommendation."
  ]},
  { id: 'bpharm', label: 'B. Pharm (Bachelor of Pharmacy)', seats: '100 Seats (+ 10 Lateral Entry)', duration: '4 Years (3 Yrs for Lateral)', content: [
    "Passed 10+2 with English, Physics, Chemistry, Mathematics/Biology (PCM or PCB or PCMB).",
    "Lateral Entry: D.Pharm from PCI-approved institution (direct admission to 3rd semester).",
    "Each semester: Not less than 100 working days. Odd semesters: June/July–Nov/Dec. Even: Dec/Jan–May/June.",
    "Attendance: At least 80% attendance in individual courses (theory and practical separately)."
  ]},
  { id: 'mpharm', label: 'M. Pharm (Master of Pharmacy)', seats: '15 Seats (each specialization)', duration: '2 Years', content: [
    "Pass in B.Pharm from a PCI-approved institution with not less than 55% aggregate marks.",
    "Must obtain State Pharmacy Council registration within one month of admission.",
    "Migration certificate from previous university is mandatory.",
    "4 semesters (2 academic years). Attendance: At least 80%."
  ]},
  { id: 'pharmd', label: 'Pharm.D (Doctor of Pharmacy)', seats: '30 Seats', duration: '6 Years', content: [
    "Passed 10+2 with Physics and Chemistry as compulsory subjects along with Mathematics or Biology.",
    "Or a pass in D.Pharm from a PCI-approved institution.",
    "Student should have completed 17 years of age on or before 31st December of the year of admission.",
    "Working days: Not less than 270 working days per academic year. Attendance: At least 80%."
  ]}
];

const reservation = {
  description: "Admissions to the Pharmacy programmes are carried out strictly in accordance with the Government of Tamil Nadu Reservation Policy and the guidelines issued by the Directorate of Medical Education and Research (DME&R), Selection Committee.",
  community: [
    { category: "Open Competition (OC)", pct: "31%" },
    { category: "Backward Class (BC)", pct: "30%" },
    { category: "Most Backward Class / Denotified Communities (MBC/DNC)", pct: "20%" },
    { category: "Scheduled Caste (SC)", pct: "18%" },
    { category: "Scheduled Tribe (ST)", pct: "1%" }
  ],
  special: [
    "3.5% reservation within the BC quota is provided for Backward Class Muslims (BCM).",
    "16% of the SC quota is reserved for Arunthathiyar (SCA) candidates.",
    "Candidates belonging to reserved communities are also eligible for selection under the Open Competition (OC) category based on merit."
  ],
  horizontal: [
    "Persons with Benchmark Disabilities (PwD)",
    "Children of Ex-Servicemen",
    "Other special categories as notified by the Government from time to time."
  ],
  programmes: [
    "Bachelor of Pharmacy (B.Pharm)",
    "Doctor of Pharmacy (Pharm.D – 6 Years)",
    "Master of Pharmacy (M. Pharm)*",
    "Diploma in Pharmacy (D. Pharm)"
  ]
};

const refund = {
  rules: [
    { title: "50% Refund Criteria", desc: "Cancellations submitted in writing on or before the official government or counseling board cut-off dates are eligible for a 50% refund of the paid tuition fee." },
    { title: "Application Submission", desc: "Formal withdrawal requests must be addressed to the Principal. Attach original receipts, allocation slips, and Bank Transfer coordinates." }
  ],
  timeline: "Refunds are processed manually within 30-45 working days following qualification verification, administrative clearing of college inventory dues, and library book returns."
};

const admissionData = {
  fees,
  steps,
  facilities,
  faqs,
  eligibility,
  reservation,
  refund
};

fetch('http://localhost:3000/api/admission_settings.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(admissionData)
})
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));
