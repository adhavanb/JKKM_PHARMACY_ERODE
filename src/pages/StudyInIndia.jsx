import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaGlobe, FaUniversity, FaFlask, FaBriefcase,
  FaChevronLeft, FaChevronRight, FaCheckCircle,
  FaGraduationCap, FaMicroscope, FaPhoneAlt, FaEnvelope
} from 'react-icons/fa';
import SmartImage from '../components/UI/SmartImage';
import { StudyInIndiaSkeleton } from '../components/UI/PageSkeleton';

const iconMap = {
  FaGlobe: <FaGlobe />,
  FaUniversity: <FaUniversity />,
  FaFlask: <FaFlask />,
  FaBriefcase: <FaBriefcase />,
  FaGraduationCap: <FaGraduationCap />,
  FaMicroscope: <FaMicroscope />
};

function ImageSlider({ slides }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!slides || slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides]);

  if (!slides || slides.length === 0) return null;

  const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length);
  const next = () => setCurrent((c) => (c + 1) % slides.length);

  return (
    <div className="relative w-full h-[360px] sm:h-[460px] rounded-[2.5rem] overflow-hidden shadow-2xl mb-16">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <SmartImage
            src={slides[current].image}
            alt={slides[current].title}
            aspectRatio="16/10"
            containerClassName="w-full h-full rounded-none"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-10 left-10 right-20">
            <motion.p
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="text-white/75 text-sm sm:text-base font-semibold uppercase tracking-widest mb-2"
            >
              {slides[current].subtitle}
            </motion.p>
            <motion.h2
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-white text-3xl sm:text-4xl font-extrabold font-poppins leading-tight"
            >
              {slides[current].title}
            </motion.h2>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Left Arrow */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-white/20 hover:bg-white/45 backdrop-blur-sm text-white rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110 border border-white/20"
      >
        <FaChevronLeft />
      </button>

      {/* Right Arrow */}
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-white/20 hover:bg-white/45 backdrop-blur-sm text-white rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110 border border-white/20"
      >
        <FaChevronRight />
      </button>

      {/* Dots */}
      <div className="absolute bottom-5 right-8 flex gap-2 z-10">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${
              idx === current ? 'bg-white w-7' : 'bg-white/45 w-2'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function StudyInIndia() {
  const [data, setData] = useState({
    slides: [],
    whyIndia: [],
    programmes: [],
    higherStudy: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/study_in_india_settings.php')
      .then(res => res.json())
      .then(resData => {
        if (resData.status === 'success' && resData.data) {
          setData(resData.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <StudyInIndiaSkeleton />;
  }

  const { slides, whyIndia, programmes, higherStudy } = data;

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto mb-12 text-center">
        {/* Image Slider */}
        <div className="max-w-7xl mx-auto">
          <ImageSlider slides={slides} />
        </div>  <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full"
        >
          International Students
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins"
        >
          Study in India
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-2xl mx-auto mt-4 text-base leading-relaxed"
        >
          India is one of the world's leading destinations for higher education, offering internationally recognized
          academic programmes, affordable tuition fees, advanced research opportunities, and a vibrant multicultural
          environment.
        </motion.p>
      </div>

      <div className="max-w-7xl mx-auto">

        {/* Intro Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <FaUniversity className="text-xl" />
            </div>
            <h2 className="text-3xl font-bold font-poppins text-dark">Welcome to JKK Munirajah Institute</h2>
          </div>
          <p className="text-slate-600 text-base leading-relaxed text-justify">
            JKK Munirajah Institute of Health Sciences College of Pharmacy welcomes students from across the globe to
            pursue quality education in pharmaceutical sciences and healthcare. Our institution integrates classroom
            instruction, laboratory learning, clinical exposure, research opportunities and professional skill development
            to prepare students for careers in pharmacy and healthcare.
          </p>
        </motion.div>

        {/* Why Study in India */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10 rounded-[2.5rem] p-8 sm:p-12 shadow-xl mb-12"
        >
          <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-primary pl-4 mb-8">
            Why Study in India?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {whyIndia?.map((item, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                      <FaCheckCircle className="text-emerald-500 w-3 h-3" />
                    </div>
                    <span className="text-slate-600 font-medium"><span dangerouslySetInnerHTML={{ __html: item }}></span ></span>
                  </motion.li>
                ))}
          </div>
        </motion.div>

        {/* Academic Programmes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl mb-12"
        >
          <h2 className="text-3xl font-bold font-poppins text-dark border-l-4 border-accent pl-4 mb-8">
            Academic Programmes
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {programmes?.map((prog, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-xl hover:-translate-y-2 hover:shadow-2xl hover:border-primary/20 transition-all group flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-3xl mb-4 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all">
                  {iconMap[prog.icon] || <FaGraduationCap />}
                </div>
                <h3 className="font-bold text-dark mb-1"><span dangerouslySetInnerHTML={{ __html: prog.title }}></span ></h3>
                <span className="text-sm font-semibold text-primary uppercase tracking-widest"><span dangerouslySetInnerHTML={{ __html: prog.short }}></span ></span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Higher Study Opportunities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-12"
        >
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold font-poppins text-dark">Higher Study Opportunities</h2>
            <p className="text-slate-500 text-base mt-2">
              Students may continue their education in India through the following pathways:
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {higherStudy?.map((section, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx }}
                className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-lg hover:shadow-xl transition-all"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.gradient} flex items-center justify-center text-white text-lg mb-4`}>
                  {iconMap[section.icon] || <FaGraduationCap />}
                </div>
                <h3 className="font-bold text-dark font-poppins text-base mb-4 border-b border-slate-100 pb-3"><span dangerouslySetInnerHTML={{ __html: section.category }}></span ></h3>
                <ul className="flex flex-col gap-2">
                  {section.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /><span dangerouslySetInnerHTML={{ __html: item }}></span ></li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
