import React, { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock, FaPaperPlane } from 'react-icons/fa';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/contact_manager.php?public=true')
      .then(r => r.json())
      .then(res => {
        if (res.status === 'success') setPageData(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch('/api/contact.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: 'Contact Form Inquiry',
        message: formData.message
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSubmitted(true);
          setTimeout(() => {
            setSubmitted(false);
            setFormData({ name: '', email: '', phone: '', message: '' });
          }, 3000);
        } else {
          alert('Failed to send message: ' + data.message);
        }
      })
      .catch(err => {
        console.error(err);
        alert('An error occurred while sending the message.');
      });
  };

  // ── Resolved values (fall back to safe defaults) ──
  const d = pageData || {};
  const header = d['header'] || {};
  const postalAddress = d['postal-address'] || {};
  const phoneContacts = Array.isArray(d.phone_contacts) ? d.phone_contacts : [];
  const adminContact = d['admin-contact'] || {};
  const emailAdmissions = d['email-admissions'] || {};
  const officeHours = d['office-hours'] || {};
  const formSettings = d['form-settings'] || {};
  const directory = Array.isArray(d.directory) ? d.directory : [];
  const locationMap = d['location-map'] || {};

  // Format multi-line text with <br/> tags
  const nl2br = (text) => (text || '').split('\n').map((line, i, arr) =>
    i < arr.length - 1 ? <span key={i}><span dangerouslySetInnerHTML={{ __html: line }}></span ><br /></span> : <span key={i}><span dangerouslySetInnerHTML={{ __html: line }}></span ></span>
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16 text-center">
        <span className="text-sm font-bold uppercase tracking-widest text-primary bg-primary/10 px-4 py-2 rounded-full">
          {header.subtitle || 'Get In Touch'}
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-dark mt-6 font-poppins">
          {header.title || 'Contact Us'}
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto mt-4 text-base">
          {header.content_text || 'Have queries about seat availability, admissions, fee concessions, or research cells? Send us a message.'}
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
        {/* Contact info grid - 5 cols */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Address Card */}
          <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex gap-4">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary text-2xl shrink-0 h-fit">
              <FaMapMarkerAlt />
            </div>
            <div>
              <h4 className="font-bold text-dark font-poppins text-base">
                {postalAddress.title || 'Postal Address'}
              </h4>
              <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                {nl2br(postalAddress.content_text || 'THE PRINCIPAL,\nJ.K.K. Munirajah Institute of Health Sciences College of Pharmacy,\nT.N.Palayam (PO), Gobi Taluk,\nErode District, Tamil Nadu, India - 638506.')}
              </p>
            </div>
          </div>

          {/* Phone Card */}
          <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex gap-4">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary text-2xl shrink-0 h-fit">
              <FaPhoneAlt />
            </div>
            <div>
              <h4 className="font-bold text-dark font-poppins text-base">Phone Contacts</h4>
              <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                {phoneContacts.length > 0
                  ? phoneContacts.map((ph, i) => (
                    <span key={ph.id || i}>
                      {ph.label}: <a href={`tel:${(ph.number || '').replace(/\s/g, '')}`} className="hover:text-primary transition-colors"><span dangerouslySetInnerHTML={{ __html: ph.number }}></span ></a>
                      {i < phoneContacts.length - 1 && <br />}
                    </span>
                  ))
                  : <span>Landline: 04285-262220<br />Cell: +91 99524 79006</span>
                }
              </p>
            </div>
          </div>

          {/* Administrative Contact Card */}
          <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex gap-4">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary text-2xl shrink-0 h-fit">
              <FaPhoneAlt />
            </div>
            <div>
              <h4 className="font-bold text-dark font-poppins text-base">
                {adminContact.title || 'Administrative Contact'}
              </h4>
              <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                <a href={adminContact.button_link || 'tel:9789339900'} className="hover:text-primary transition-colors">
                  {adminContact.content_text || '+91 97893 39900'}
                </a>
              </p>
            </div>
          </div>

          {/* Email Card */}
          <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex gap-4">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary text-2xl shrink-0 h-fit">
              <FaEnvelope />
            </div>
            <div>
              <h4 className="font-bold text-dark font-poppins text-base">
                {emailAdmissions.title || 'Email Admissions'}
              </h4>
              <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                <a href={`mailto:${emailAdmissions.content_text || 'principal309@gmail.com'}`} className="hover:text-primary transition-colors">
                  {emailAdmissions.content_text || 'principal309@gmail.com'}
                </a>
              </p>
            </div>
          </div>

          {/* Working Hours */}
          <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex gap-4">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary text-2xl shrink-0 h-fit">
              <FaClock />
            </div>
            <div>
              <h4 className="font-bold text-dark font-poppins text-base">
                {officeHours.title || 'Office Hours'}
              </h4>
              <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                {nl2br(officeHours.content_text || 'Monday - Saturday: 09:00 AM - 05:00 PM\nSunday: Closed')}
              </p>
            </div>
          </div>
        </div>

        {/* Animated form - 7 cols */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-10 shadow-xl">
          <h3 className="text-2xl font-bold font-poppins text-dark mb-8">
            {formSettings.title || 'Send Us a Message'}
          </h3>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="relative">
                <input type="text" id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder=" "
                  className="peer w-full px-4 py-3.5 border border-slate-200 focus:border-primary rounded-xl focus:outline-none text-base transition-all" required />
                <label htmlFor="name" className="absolute left-4 top-3.5 text-slate-400 text-base pointer-events-none transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-primary peer-focus:bg-white peer-focus:px-1.5 -top-2.5 bg-white px-1.5 text-sm">Full Name</label>
              </div>

              <div className="relative">
                <input type="email" id="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder=" "
                  className="peer w-full px-4 py-3.5 border border-slate-200 focus:border-primary rounded-xl focus:outline-none text-base transition-all" required />
                <label htmlFor="email" className="absolute left-4 top-3.5 text-slate-400 text-base pointer-events-none transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-primary peer-focus:bg-white peer-focus:px-1.5 -top-2.5 bg-white px-1.5 text-sm">Email Address</label>
              </div>
            </div>

            <div className="relative">
              <input type="text" id="phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder=" "
                className="peer w-full px-4 py-3.5 border border-slate-200 focus:border-primary rounded-xl focus:outline-none text-base transition-all" />
              <label htmlFor="phone" className="absolute left-4 top-3.5 text-slate-400 text-base pointer-events-none transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-primary peer-focus:bg-white peer-focus:px-1.5 -top-2.5 bg-white px-1.5 text-sm">Phone Number</label>
            </div>

            <div className="relative">
              <textarea id="message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder=" " rows="4"
                className="peer w-full px-4 py-3.5 border border-slate-200 focus:border-primary rounded-xl focus:outline-none text-base transition-all resize-none" required />
              <label htmlFor="message" className="absolute left-4 top-3.5 text-slate-400 text-base pointer-events-none transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-primary peer-focus:bg-white peer-focus:px-1.5 -top-2.5 bg-white px-1.5 text-sm">Message Details</label>
            </div>

            <button type="submit" className="px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary/95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
              {submitted
                ? (formSettings.secondary_content || 'Message Sent!')
                : <><FaPaperPlane /> {formSettings.button_text || 'Send Query'}</>
              }
            </button>
          </form>
        </div>
      </div>

      {/* Telephone Directory */}
      {directory.length > 0 && (
        <div className="max-w-7xl mx-auto mb-20 bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl">
          <div className="mb-8">
            <h2 className="text-3xl font-bold font-poppins text-dark">Telephone Directory</h2>
            <p className="text-slate-500 text-base mt-1">Direct contact numbers for various departments and officials.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {directory.map((contact, idx) => (
              <div key={contact.id || idx} className="flex flex-col gap-1.5 p-5 border border-slate-100 rounded-2xl bg-slate-50 hover:border-primary/30 hover:shadow-sm transition-all">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full"><span dangerouslySetInnerHTML={{ __html: contact.role_label }}></span ></span>
                </div>
                <span className="font-bold text-dark text-base"><span dangerouslySetInnerHTML={{ __html: contact.person_name }}></span ></span>
                {contact.phone && (
                  <a href={`tel:${contact.phone}`} className="text-slate-500 text-base flex items-center gap-2 hover:text-primary transition-colors">
                    <FaPhoneAlt className="text-sm text-slate-400" /><span dangerouslySetInnerHTML={{ __html: contact.phone }}></span ></a>
                )}
                {contact.email && (
                  <a href={`mailto:${contact.email}`} className="text-slate-500 text-sm flex items-center gap-2 hover:text-primary transition-colors truncate">
                    <FaEnvelope className="text-sm text-slate-400 shrink-0" /><span dangerouslySetInnerHTML={{ __html: contact.email }}></span ></a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Map Segment */}
      {locationMap.button_link && (
        <div className="max-w-7xl mx-auto h-[450px] rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl">
          <iframe
            title={locationMap.title || 'Campus Map'}
            width="100%"
            height="100%"
            src={locationMap.button_link}
            frameBorder="0"
            scrolling="no"
            marginHeight="0"
            marginWidth="0"
            className="grayscale opacity-90 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
          />
        </div>
      )}
    </div>
  );
}
