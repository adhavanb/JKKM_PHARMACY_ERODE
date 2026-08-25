import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiMenuAlt3, HiX, HiChevronDown } from 'react-icons/hi';
import { FaFacebookF, FaTwitter, FaYoutube, FaLinkedinIn, FaInstagram, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';

const defaultNavItems = [
  { name: 'Home', path: '/' },
  {
    name: 'About Us',
    dropdown: [
      { name: 'Vision & Mission', path: '/about/vision-mission' },
      { name: "Founder's Message", path: '/about/founder-message' },
      { name: "Chairman's Message", path: '/about/chairman-message' },
      { name: "Secretary's Message", path: '/about/secretary-message' },
      { name: "Principal's Message", path: '/about/principal-message' },
    ],
  },
  {
    name: 'Academics',
    dropdown: [
      { name: 'Programs Offered', path: '/academics/programs' },
      { name: 'Academic Calendar', path: '/academics/calendar' },
      { name: 'Teaching Faculty', path: '/academics/faculty' },
      { name: 'Non-Teaching Faculty', path: '/academics/non-teaching' },
      { name: 'Syllabus Details', path: '/academics/syllabus' },
    ],
  },
  {
    name: 'Research',
    dropdown: [
      { name: 'R & D Cell', path: '/research/rd-cell' },
      { name: 'Incubation Centre (E-Cell)', path: '/research/e-cell' },
    ],
  },
  { name: 'Placement', path: '/placement' },
  {
    name: 'Quality & Committees',
    dropdown: [
      { name: 'Institutional Innovation Council (IIC)', path: '/research/iic' },
      { name: 'IQAC Composition', path: '/iqac/iqac' },
      { name: 'NAAC Certifications', path: '/iqac/naac' },
      { name: 'NIRF Cycle Reports', path: '/nirf' },
      { name: 'RTI Disclosures', path: '/iqac/rti' },
      { name: 'Anti Ragging Cell', path: '/committees/anti-ragging' },
      { name: 'Sexual Harassment Committee', path: '/committees/sexual-harassment' },
      { name: 'SC/ST Cell Committee', path: '/committees/sc-st' },
      { name: 'Grievance Redressal', path: '/committees/grievance-redressal' },
      { name: 'Health & Ambulance Facilities', path: '/committees/health-facilities' },
    ],
  },
  {
    name: 'Campus Life',
    dropdown: [
      { name: 'Announcements / News', path: '/news' },
      { name: 'Library & Digital Resources', path: '/infrastructure/library' },
      { name: 'Hostel Accommodations', path: '/infrastructure/hostels' },
      { name: 'Transportation Services', path: '/infrastructure/transportation' },
      { name: 'Canteen & Catering', path: '/infrastructure/canteen' },
      { name: 'Sports & Athletics', path: '/infrastructure/sports' },
      { name: 'NSS (National Service Scheme)', path: '/committees/nss' },
      { name: 'Alumni Association', path: '/alumni' },
      { name: 'Feedback Forms', path: '/feedback' },
      { name: 'Campus Gallery', path: '/gallery' },
    ],
  },
  { name: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [siteSettings, setSiteSettings] = useState({
    site_name: 'JKKMIHSCP COLLEGE OF PHARMACY',
    site_logo: '/assets/images/favicon.png',
    facebook_url: '',
    twitter_url: '',
    youtube_url: '',
    linkedin_url: '',
    instagram_url: '',
    contact_phone: '+91 99524 79006',
    contact_email: 'principal309@gmail.com'
  });

  useEffect(() => {
    fetch('/api/settings.php')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSiteSettings(data.data);
        }
      })
      .catch(() => {});
  }, []);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileExpanded, setMobileExpanded] = useState({});
  const [navItems, setNavItems] = useState(defaultNavItems);
  const location = useLocation();

  useEffect(() => {
    fetch('/api/menu_settings.php')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && data.data) {
          setNavItems(data.data);
        }
      })
      .catch(err => console.error('Error fetching menu:', err));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const toggleMobileExpanded = (idx) => {
    setMobileExpanded((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <>
      {/* Top Bar for Socials & Contact */}
      <div className="hidden lg:block bg-gradient-to-r from-primary to-purple-900 text-white/90 py-1.5 text-xs font-semibold relative z-50">
        <div className="max-w-full mx-auto px-4 xl:px-6 flex justify-between items-center">
          <div className="flex gap-6 items-center">
            <a href={`tel:${siteSettings.contact_phone}`} className="flex items-center gap-2 hover:text-white transition-colors">
              <FaPhoneAlt className="text-[10px]" /> {siteSettings.contact_phone}
            </a>
            <a href={`mailto:${siteSettings.contact_email}`} className="flex items-center gap-2 hover:text-white transition-colors">
              <FaEnvelope className="text-[10px]" /> {siteSettings.contact_email}
            </a>
          </div>
          <div className="flex gap-4 items-center">
            <span className="text-white/60">Follow Us:</span>
            {siteSettings.facebook_url && <a href={siteSettings.facebook_url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><FaFacebookF /></a>}
            {siteSettings.twitter_url && <a href={siteSettings.twitter_url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><FaTwitter /></a>}
            {siteSettings.youtube_url && <a href={siteSettings.youtube_url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><FaYoutube /></a>}
            {siteSettings.linkedin_url && <a href={siteSettings.linkedin_url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><FaLinkedinIn /></a>}
            {siteSettings.instagram_url && <a href={siteSettings.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><FaInstagram /></a>}
          </div>
        </div>
      </div>

      <header
        className={`fixed left-0 w-full z-50 transition-all duration-300 ${scrolled
            ? 'top-0 bg-white/95 backdrop-blur-xl shadow-lg shadow-slate-200/50 py-3 border-b border-slate-100'
            : 'top-[32px] bg-white/80 backdrop-blur-md py-4 border-b border-slate-100/50'
          }`}
      >
        <div className="w-full max-w-full mx-auto px-2 lg:px-4 xl:px-6 flex items-center justify-between">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-3 shrink-0 mr-2 xl:mr-4"
            style={{ zoom: `${siteSettings.logo_zoom || 100}%`, transformOrigin: 'left center' }}>
            <img
              src={siteSettings.site_logo}
              alt="Site Logo"
              className="h-14 md:h-16 w-auto object-contain shrink-0"
              onError={(e) => {
                e.target.src = "/assets/images/favicon.png";
              }}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex flex-1 justify-end items-center gap-2 xl:gap-3"
            style={{ zoom: `${siteSettings.menu_zoom || 100}%`, transformOrigin: 'right center' }}>
            {navItems.map((item, idx) => {
              if (item.dropdown) {
                return (
                  <div
                    key={idx}
                    className="relative group py-2"
                    onMouseEnter={() => setActiveDropdown(idx)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button className="flex items-center gap-1 text-xs xl:text-sm font-bold text-slate-800 hover:text-primary transition-colors">
                      {item.name}
                      <HiChevronDown className={`transition-transform duration-300 ${activeDropdown === idx ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {activeDropdown === idx && (
                        <motion.div
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 15 }}
                          transition={{ duration: 0.2 }}
                          className="absolute top-full left-0 w-64 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 py-3 z-50 overflow-hidden"
                        >
                          {item.dropdown.map((sub, sidx) => (
                            <Link
                              key={sidx}
                              to={sub.path}
                              className="block px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-primary hover:bg-slate-50 transition-colors"
                            ><span dangerouslySetInnerHTML={{ __html: sub.name }}></span ></Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={idx}
                  to={item.path}
                  className={`relative py-2 text-xs xl:text-sm font-bold transition-colors ${isActive ? 'text-primary' : 'text-slate-800 hover:text-primary'}`}
                >
                  {item.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute bottom-0 left-0 w-full h-[2px] bg-primary"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}

            {/* NAAC Accreditation Badge (2nd Logo) */}
            <img
              src="/assets/images/naac.png"
              alt="NAAC Accredited A+"
              className="h-10 xl:h-12 object-contain ml-2 shrink-0 hidden lg:block"
              onError={(e) => {
                e.target.src = "/assets/images/NAAC-A+.png";
              }}
            />

            {/* Admission Button in Navigation */}
            <Link
              to="/admission"
              className="hidden lg:flex items-center justify-center bg-gradient-to-r from-primary to-secondary text-white px-4 py-2.5 xl:px-6 xl:py-3 rounded-xl shadow-md hover:shadow-primary/30 hover:-translate-y-0.5 transition-all text-sm xl:text-base font-bold font-poppins shrink-0 ml-2"
            >
              <span>Admission 2026-27</span>
            </Link>
          </nav>

          {/* Mobile Toggle */}
          <div className="flex items-center gap-4 lg:hidden">
            <Link
              to="/admission"
              className="bg-gradient-to-r from-primary to-secondary text-white px-5 py-2.5 rounded-xl text-xs font-bold font-poppins shadow-md"
            >
              Apply
            </Link>
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2.5 bg-slate-100 rounded-xl text-slate-800 hover:text-primary hover:bg-primary/10 transition-colors"
              aria-label="Toggle Menu"
            >
              <HiMenuAlt3 className="w-7 h-7" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer (Bottom-sheet Drawer style) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-[60]"
            />

            {/* Bottom Drawer */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 w-full max-h-[85vh] overflow-y-auto bg-white backdrop-blur-lg rounded-t-[2.5rem] shadow-2xl z-[70] flex flex-col p-6 sm:p-8" data-lenis-prevent="true"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-dark font-poppins">Navigation Menu</h3>
                  {siteSettings.site_name && (
                    <p className="text-xs text-slate-500"><span dangerouslySetInnerHTML={{ __html: siteSettings.site_name }}></span></p>
                  )}
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 bg-slate-100 text-slate-700 rounded-full hover:bg-primary hover:text-white transition-colors"
                >
                  <HiX className="w-5 h-5" />
                </button>
              </div>

              {/* Items */}
              <div className="flex flex-col gap-3">
                {navItems.map((item, idx) => {
                  if (item.dropdown) {
                    const isExpanded = !!mobileExpanded[idx];
                    return (
                      <div key={idx} className="flex flex-col border-b border-slate-100 pb-3">
                        <button
                          onClick={() => toggleMobileExpanded(idx)}
                          className="flex items-center justify-between w-full py-2 text-base font-bold text-slate-800 hover:text-primary transition-colors text-left"
                        >
                          <span><span dangerouslySetInnerHTML={{ __html: item.name }}></span ></span>
                          <HiChevronDown
                            className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180 text-primary' : ''}`}
                          />
                        </button>
                        
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden flex flex-col gap-1 pl-4 mt-1 border-l-2 border-primary/20"
                            >
                              {item.dropdown.map((sub, sIdx) => (
                                <Link
                                  key={sIdx}
                                  to={sub.path}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="text-sm font-semibold text-slate-600 hover:text-primary transition-colors py-2 block"
                                ><span dangerouslySetInnerHTML={{ __html: sub.name }}></span ></Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={idx}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-base font-bold text-slate-800 hover:text-primary transition-colors border-b border-slate-100 py-2.5 block"
                    ><span dangerouslySetInnerHTML={{ __html: item.name }}></span ></Link>
                  );
                })}
              </div>

              {/* CTA */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-4">
                <Link
                  to="/admission"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 text-center bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20 hover:bg-primary/95 transition-all text-sm"
                >
                  Apply Now (Admission 2026-27)
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
