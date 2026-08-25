import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaUserMd, FaUserNurse, FaAmbulance, FaLaptopMedical, FaHeartbeat, FaStethoscope } from 'react-icons/fa';
import SmartImage from '../components/UI/SmartImage';

import defaultHealthImg1 from '../../NEW IMG/HEALTH&FACILTY/WhatsApp Image 2026-07-31 at 2.32.01 PM (1).jpeg';
import defaultHealthImg2 from '../../NEW IMG/HEALTH&FACILTY/WhatsApp Image 2026-07-31 at 2.32.01 PM.jpeg';
import defaultHealthImg3 from '../../NEW IMG/HEALTH&FACILTY/WhatsApp Image 2026-07-31 at 2.32.02 PM.jpeg';

export default function HealthFacilities() {
  const [data, setData] = useState({
    header: {
      title: 'Health Facilities',
      subtitle: 'Campus Well-being',
      content_text:
        'J.K.K. Munirajah Institute of Health Sciences College of Pharmacy provides an on-campus healthcare centre to support the health and well-being of students and staff. The centre facilitates first aid, basic healthcare assistance and initial support for medical concerns arising on campus. A dedicated ambulance service is available for the timely transportation of individuals requiring emergency care or referral to a hospital.'
    },
    dedicated_centre: {
      title: 'Dedicated Health Centre',
      content_text:
        'The institution maintains a Memorandum of Understanding with Thanthai Periyar Government Headquarters Hospital, Erode, a 1,100+ bed government hospital, strengthening its healthcare and clinical linkages. Blood-donation camps, medication-education activities and public-health awareness programmes are conducted regularly to promote preventive healthcare, responsible medicine use and community well-being.',
      stat1_value: '24/7',
      stat1_label: 'Availability',
      stat2_value: 'Free',
      stat2_label: 'Consultation'
    },
    emergency_care: {
      title: 'Emergency Care',
      content_text:
        'Immediate response team available round the clock. Equipped with a dedicated ambulance for rapid transit to partner multi-specialty hospitals during critical emergencies.',
      hotline_label: 'Emergency Hotline',
      hotline_number: '+91 99524 79006',
      button_text: 'Call Now',
      button_link: 'tel:+919952479006'
    },
    medical_staff: [
      {
        id: 1,
        name: 'Dr. U. Manikandan',
        degree: 'MBBS',
        badge: 'Campus Doctor',
        role: 'Medical Officer',
        icon: 'FaUserMd'
      },
      {
        id: 2,
        name: 'V. Kokila',
        degree: 'M.Sc. (Nursing)',
        badge: 'Nursing Staff',
        role: 'Healthcare Nursing Officer',
        icon: 'FaUserNurse'
      },
      {
        id: 3,
        name: 'P. Sathya',
        degree: 'M.Sc. (Nursing)',
        badge: 'Nursing Staff',
        role: 'Healthcare Nursing Officer',
        icon: 'FaUserNurse'
      }
    ],
    services: [
      { id: 1, service_name: 'Primary Medical Consultation' },
      { id: 2, service_name: 'First Aid & Trauma Care' },
      { id: 3, service_name: 'Vaccination Drives' },
      { id: 4, service_name: 'Health Counseling' },
      { id: 5, service_name: 'Blood Pressure & Sugar Monitoring' },
      { id: 6, service_name: 'Pharmacy Dispensary' }
    ],
    digital_health: {
      title: 'Digital Health',
      content_text:
        'Our campus employs a completely digitized health management system. Students can book appointments, access prescriptions, and view diagnostic reports through the student portal securely.',
      button_text: 'Access Health Portal',
      button_link: 'https://portal.jkkmihscp.org'
    },
    schedule: {
      header: {
        title: 'Daily Health Program',
        subtitle: 'Standard operating hours for routine consultations'
      },
      slots: [
        { id: 1, time: '08:00 AM', label: 'Morning OPD', is_highlight: '0' },
        { id: 2, time: '01:00 PM', label: 'Lunch Break', is_highlight: '0' },
        { id: 3, time: '02:00 PM', label: 'Evening OPD', is_highlight: '0' },
        { id: 4, time: '24 Hours', label: 'Emergency Services', is_highlight: '1' }
      ]
    },
    gallery: {
      header: {
        title: 'Our Medical Infrastructure',
        subtitle: 'Glimpses of our campus health facilities.'
      },
      images: [
        { id: 1, caption: 'Health Facility 1', image_url: defaultHealthImg1 },
        { id: 2, caption: 'Health Facility 2', image_url: defaultHealthImg2 },
        { id: 3, caption: 'Health Facility 3', image_url: defaultHealthImg3 }
      ]
    }
  });

  useEffect(() => {
    fetch('/api/health_facilities_manager.php?public=true')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.status === 'success' && resData.data) {
          const d = resData.data;
          setData((prev) => ({
            header: d.header || prev.header,
            dedicated_centre: d.dedicated_centre || prev.dedicated_centre,
            emergency_care: d.emergency_care || prev.emergency_care,
            medical_staff: Array.isArray(d.medical_staff) && d.medical_staff.length > 0 ? d.medical_staff : prev.medical_staff,
            services: Array.isArray(d.services) && d.services.length > 0 ? d.services : prev.services,
            digital_health: d.digital_health || prev.digital_health,
            schedule: d.schedule && Array.isArray(d.schedule.slots) && d.schedule.slots.length > 0 ? d.schedule : prev.schedule,
            gallery: d.gallery && Array.isArray(d.gallery.images) && d.gallery.images.length > 0 ? d.gallery : prev.gallery
          }));
        }
      })
      .catch(() => {});
  }, []);

  const { header, dedicated_centre, emergency_care, medical_staff, services, digital_health, schedule, gallery } = data;

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full"
          dangerouslySetInnerHTML={{ __html: header.subtitle || 'Campus Well-being' }}
        ></motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins"
          dangerouslySetInnerHTML={{ __html: header.title || 'Health Facilities' }}
        ></motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-2xl mx-auto mt-4 text-base leading-relaxed text-justify"
        ><span dangerouslySetInnerHTML={{ __html: header.content_text }}></span ></motion.p>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Top Grid: Health Center Intro & Emergency Care */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl shadow-slate-100 border border-slate-100 flex flex-col justify-center relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
            <h2 className="text-4xl font-bold font-poppins text-dark mb-4 relative z-10" dangerouslySetInnerHTML={{ __html: dedicated_centre.title || 'Dedicated Health Centre' }}></h2>
            <p className="text-slate-600 text-base leading-relaxed mb-4 relative z-10 text-justify"><span dangerouslySetInnerHTML={{ __html: dedicated_centre.content_text }}></span ></p>
            <div className="flex gap-4 relative z-10">
              <div className="flex flex-col gap-1 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex-1 text-center">
                <FaStethoscope className="text-3xl text-primary mx-auto mb-2" />
                <span className="text-2xl font-bold text-dark" dangerouslySetInnerHTML={{ __html: dedicated_centre.stat1_value || '24/7' }}></span>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider" dangerouslySetInnerHTML={{ __html: dedicated_centre.stat1_label || 'Availability' }}></span>
              </div>
              <div className="flex flex-col gap-1 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex-1 text-center">
                <FaHeartbeat className="text-3xl text-accent mx-auto mb-2" />
                <span className="text-2xl font-bold text-dark" dangerouslySetInnerHTML={{ __html: dedicated_centre.stat2_value || 'Free' }}></span>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider" dangerouslySetInnerHTML={{ __html: dedicated_centre.stat2_label || 'Consultation' }}></span>
              </div>
            </div>
          </motion.div>

          {/* Emergency Care section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-rose-500 to-red-600 p-8 sm:p-10 rounded-[2.5rem] shadow-2xl shadow-red-500/20 text-white flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute -bottom-10 -right-10 opacity-10">
              <FaAmbulance className="w-64 h-64" />
            </div>
            <div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6">
                <FaAmbulance className="text-4xl text-white" />
              </div>
              <h2 className="text-4xl font-bold font-poppins mb-4" dangerouslySetInnerHTML={{ __html: emergency_care.title || 'Emergency Care' }}></h2>
              <p className="text-white/80 text-base leading-relaxed mb-8 max-w-md"><span dangerouslySetInnerHTML={{ __html: emergency_care.content_text }}></span ></p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="block text-sm text-white/70 uppercase tracking-widest font-bold mb-1" dangerouslySetInnerHTML={{ __html: emergency_care.hotline_label || 'Emergency Hotline' }}></span>
                <span className="text-2xl sm:text-3xl font-bold tracking-wider" dangerouslySetInnerHTML={{ __html: emergency_care.hotline_number || '+91 97893 39900' }}></span>
              </div>
              <a
                href={emergency_care.button_link || 'tel:+919789339900'}
                className="px-6 py-3 bg-white text-red-600 font-bold rounded-xl text-base hover:shadow-lg transition-shadow"
                dangerouslySetInnerHTML={{ __html: emergency_care.button_text || 'Call Now' }}
              ></a>
            </div>
          </motion.div>
        </div>

        {/* Medical Staff Profiles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {medical_staff.map((staff, idx) => (
            <motion.div
              key={staff.id || idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + idx * 0.1 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50 flex flex-col items-center text-center"
            >
              <div className="w-36 h-36 rounded-full bg-primary/10 flex items-center justify-center shrink-0 border-4 border-white shadow-lg shadow-primary/20 mb-6 text-primary overflow-hidden">
                {staff.icon && !staff.icon.startsWith('Fa') ? (
                  <SmartImage src={staff.icon} alt={staff.name} aspectRatio="1/1" containerClassName="w-full h-full rounded-full" className="object-cover" />
                ) : (
                  staff.icon === 'FaUserMd' || idx === 0 ? <FaUserMd className="text-5xl" /> : <FaUserNurse className="text-5xl" />
                )}
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full mb-3 inline-block"><span dangerouslySetInnerHTML={{ __html: staff.badge }}></span ></span>
                <h3 className="text-2xl font-bold font-poppins text-dark"><span dangerouslySetInnerHTML={{ __html: staff.name }}></span ></h3>
                <p className="text-slate-500 text-base font-semibold mt-1"><span dangerouslySetInnerHTML={{ __html: staff.degree }}></span ></p>
                <p className="text-sm text-slate-400 mt-2"><span dangerouslySetInnerHTML={{ __html: staff.role }}></span ></p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Services & Digital Health */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2 bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl shadow-slate-100 border border-slate-100"
          >
            <h3 className="text-3xl font-bold font-poppins text-dark mb-6 flex items-center gap-3">
              <FaStethoscope className="text-primary" /> Health Care Services
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service, idx) => (
                <div
                  key={service.id || idx}
                  className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-primary/20 transition-all"
                >
                  <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <span className="text-base font-bold text-slate-700"><span dangerouslySetInnerHTML={{ __html: service.service_name }}></span ></span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-slate-900 text-white p-8 sm:p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-accent/20 rounded-full blur-3xl"></div>
            <div className="relative z-10 flex flex-col h-full">
              <FaLaptopMedical className="text-4xl text-accent mb-6" />
              <h3 className="text-3xl font-bold font-poppins mb-4" dangerouslySetInnerHTML={{ __html: digital_health.title || 'Digital Health' }}></h3>
              <p className="text-slate-400 text-base leading-relaxed mb-8 flex-grow"><span dangerouslySetInnerHTML={{ __html: digital_health.content_text }}></span ></p>
              <a
                href={digital_health.button_link || 'https://portal.jkkmihscp.org'}
                target="_blank"
                rel="noreferrer"
                className="w-full py-4 bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl font-bold text-base transition-all backdrop-blur-md text-center block"
                dangerouslySetInnerHTML={{ __html: digital_health.button_text || 'Access Health Portal' }}
              ></a>
            </div>
          </motion.div>
        </div>

        {/* Daily Schedule */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl shadow-slate-100 border border-slate-100"
        >
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold font-poppins text-dark" dangerouslySetInnerHTML={{ __html: schedule.header.title || 'Daily Health Program' }}></h3>
            <p className="text-slate-500 text-base mt-2" dangerouslySetInnerHTML={{ __html: schedule.header.subtitle || 'Standard operating hours for routine consultations' }}></p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            {schedule.slots.map((slot, idx) => (
              <div
                key={slot.id || idx}
                className={`p-6 rounded-2xl border ${
                  slot.is_highlight === '1'
                    ? 'bg-primary/5 border-primary/20 text-primary'
                    : 'bg-slate-50 border-slate-100'
                }`}
              >
                <span
                  className={`block text-2xl font-bold mb-1 ${
                    slot.is_highlight === '1' ? 'text-primary' : 'text-dark'
                  }`}
                ><span dangerouslySetInnerHTML={{ __html: slot.time }}></span ></span>
                <span
                  className={`text-sm uppercase font-bold tracking-wider ${
                    slot.is_highlight === '1' ? 'text-primary' : 'text-slate-500'
                  }`}
                ><span dangerouslySetInnerHTML={{ __html: slot.label }}></span ></span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Facilities Gallery */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl shadow-slate-100 border border-slate-100"
        >
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold font-poppins text-dark" dangerouslySetInnerHTML={{ __html: gallery.header.title || 'Our Medical Infrastructure' }}></h3>
            <p className="text-slate-500 text-base mt-2" dangerouslySetInnerHTML={{ __html: gallery.header.subtitle || 'Glimpses of our campus health facilities.' }}></p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {gallery.images.map((img, idx) => (
              <div
                key={img.id || idx}
                className="h-64 rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <SmartImage
                  src={img.image_url}
                  alt={img.caption || `Health Facility ${idx + 1}`}
                  aspectRatio="16/10"
                  containerClassName="w-full h-full"
                  className="object-cover hover:scale-105 transition-transform duration-500"
                  fallbackSrc={idx === 0 ? defaultHealthImg1 : idx === 1 ? defaultHealthImg2 : defaultHealthImg3}
                />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
