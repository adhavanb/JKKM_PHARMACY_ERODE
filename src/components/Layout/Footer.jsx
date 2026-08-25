import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaTwitter, FaFacebookF, FaYoutube, FaLinkedinIn, FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';

export default function Footer() {
  const [settings, setSettings] = useState({
    facebook_url: '',
    twitter_url: '',
    youtube_url: '',
    linkedin_url: '',
    instagram_url: '',
    contact_phone: '',
    contact_email: ''
  });

  useEffect(() => {
    fetch('/api/settings.php?keys=facebook_url,twitter_url,youtube_url,linkedin_url,instagram_url,contact_phone,contact_email')
      .then(r => r.json())
      .then(data => {
        if (data.status === 'success' && data.settings) {
          setSettings(prev => ({ ...prev, ...data.settings }));
        }
      })
      .catch(() => {});
  }, []);

  const socialLinks = [
    { href: settings.twitter_url, icon: <FaTwitter />, label: 'Twitter' },
    { href: settings.facebook_url, icon: <FaFacebookF />, label: 'Facebook' },
    { href: settings.youtube_url, icon: <FaYoutube />, label: 'YouTube' },
    { href: settings.linkedin_url, icon: <FaLinkedinIn />, label: 'LinkedIn' },
    { href: settings.instagram_url, icon: <FaInstagram />, label: 'Instagram' },
  ];

  return (
    <footer className="relative bg-dark text-white pt-24 pb-8 overflow-hidden">
      {/* Wave animation separator at the top */}
      <div className="absolute top-0 left-0 w-full rotate-180 overflow-hidden line-height-0">
        <svg
          className="relative block w-[calc(100%+1.3px)] h-[40px]"
          data-name="Layer 1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            fill="#FFFFFF"
            className="opacity-100"
          ></path>
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* About & Info */}
        <div className="flex flex-col gap-6">
          <div>
            <h3 className="text-xl font-bold font-poppins bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              JKKMIHSCP
            </h3>
            <p className="text-sm text-slate-400 mt-1 uppercase tracking-wider font-semibold">
              College of Pharmacy
            </p>
          </div>
          <p className="text-base text-slate-400 leading-relaxed">
            Eminence in Pharmacy Education. Cultivating research, professional discipline, and leadership qualities in pharmaceutical care.
          </p>
          <div className="flex flex-wrap gap-3">
            {socialLinks.map(({ href, icon, label }) =>
              href ? (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={label}
                  className="p-3 bg-white/5 hover:bg-primary rounded-xl text-slate-400 hover:text-white transition-all"
                >
                  {icon}
                </a>
              ) : null
            )}
            {/* Fallback: show all icons greyed out if no URLs configured */}
            {socialLinks.every(l => !l.href) && socialLinks.map(({ icon, label }) => (
              <span key={label} className="p-3 bg-white/5 rounded-xl text-slate-600 cursor-default" title={`${label} (not configured)`}>
                {icon}
              </span>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-6">
          <h4 className="text-md font-semibold font-poppins relative pb-2 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-[2px] after:bg-primary">
            Quick Links
          </h4>
          <div className="flex flex-col gap-3 text-base text-slate-400">
            <Link to="/about/vision-mission" className="hover:text-primary transition-colors">About Us</Link>
            <Link to="/admission" className="hover:text-primary transition-colors">Admissions</Link>
            <Link to="/academics/programs" className="hover:text-primary transition-colors">Courses Offered</Link>
            <Link to="/research/rd-cell" className="hover:text-primary transition-colors">Research Cell</Link>
            <Link to="/faculty" className="hover:text-primary transition-colors">Faculty Directory</Link>
            <Link to="/gallery" className="hover:text-primary transition-colors">Campus Gallery</Link>
          </div>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col gap-6">
          <h4 className="text-md font-semibold font-poppins relative pb-2 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-[2px] after:bg-primary">
            Contact
          </h4>
          <div className="flex flex-col gap-4 text-base text-slate-400">
            <div className="flex gap-3">
              <FaMapMarkerAlt className="mt-1 text-primary shrink-0" />
              <span>T.N.Palayam (PO), Gobi Taluk, Erode District, Tamil Nadu, India - 638506.</span>
            </div>
            {settings.contact_phone && (
              <div className="flex gap-3">
                <FaPhoneAlt className="mt-1 text-primary shrink-0" />
                <span>{settings.contact_phone}</span>
              </div>
            )}
            {settings.contact_email && (
              <div className="flex gap-3">
                <FaEnvelope className="mt-1 text-primary shrink-0" />
                <span>{settings.contact_email}</span>
              </div>
            )}
          </div>
        </div>

        {/* Maps Embed */}
        <div className="flex flex-col gap-6">
          <h4 className="text-md font-semibold font-poppins relative pb-2 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-[2px] after:bg-primary">
            Reach Us
          </h4>
          <div className="w-full h-44 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
            <iframe
              title="JKKM College of Pharmacy Location"
              width="100%"
              height="100%"
              src="https://maps.google.com/maps?q=JKKM+Institute+Of+Health+Sciences+College+Of+Pharmacy%2C+G99W%2B8V2%2C+T.N.palayam%2C+Gobichettipalayam%2C+Tamil+Nadu+638506&t=k&z=17&ie=UTF8&iwloc=&output=embed"
              frameBorder="0"
              scrolling="no"
              marginHeight="0"
              marginWidth="0"
              className="grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
            />
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} JKKMIHSCP. All Rights Reserved.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-primary transition-colors">Terms of Use</a>
          <a href="#" className="hover:text-primary transition-colors">Sitemap</a>
        </div>
      </div>
    </footer>
  );
}
