import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaPaperPlane, FaUserGraduate, FaCheckCircle } from 'react-icons/fa';

export default function AdmissionHub() {
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    gender: 'Male',
    email: '',
    student_mobile: '',
    father_name: '',
    parent_mobile: '',
    address: '',
    hsc_group: '',
    school_name: '',
    marks: '',
    tnau_registered: 'Yes',
    security_check: ''
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  
  // Dynamic Math Captcha
  const [captcha, setCaptcha] = useState({
    num1: Math.floor(Math.random() * 10) + 1,
    num2: Math.floor(Math.random() * 10) + 1
  });
  
  const generateNewCaptcha = () => {
    setCaptcha({
      num1: Math.floor(Math.random() * 10) + 1,
      num2: Math.floor(Math.random() * 10) + 1
    });
    setFormData(prev => ({ ...prev, security_check: '' }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    if (parseInt(formData.security_check) !== (captcha.num1 + captcha.num2)) {
      setStatus({ type: 'error', message: 'Security check failed. Please answer the math question correctly.' });
      setLoading(false);
      generateNewCaptcha();
      return;
    }

    fetch('/api/submit_enquiry.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStatus({ type: 'success', message: 'Enquiry submitted successfully! A copy of your responses will be emailed to you.' });
          setFormData({
            name: '', dob: '', gender: 'Male', email: '', student_mobile: '', father_name: '',
            parent_mobile: '', address: '', hsc_group: '', school_name: '', marks: '', tnau_registered: 'Yes', security_check: ''
          });
          setStatus({ type: 'error', message: data.message || 'Something went wrong. Please try again.' });
          generateNewCaptcha();
        }
        setLoading(false);
      })
      .catch(err => {
        setStatus({ type: 'error', message: 'Failed to connect to the server.' });
        generateNewCaptcha();
        setLoading(false);
      });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-16 px-6 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl shadow-sm flex items-center justify-center text-primary text-4xl mx-auto mb-6 rotate-3">
            <FaUserGraduate />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-dark font-poppins mb-4 tracking-tight">Admission Hub</h1>
          <p className="text-slate-500 max-w-xl mx-auto">Fill out the enquiry form below to start your journey with JKK Munirajah Institute of Health Sciences College of Pharmacy.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-100"
        >
          <p className="text-sm font-bold text-rose-500 mb-8">* All fields marked with an asterisk are required.</p>

          {status && (
            <div className={`p-4 rounded-xl mb-8 flex items-start gap-3 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
              {status.type === 'success' && <FaCheckCircle className="mt-0.5 shrink-0" />}
              <span className="font-semibold text-base"><span dangerouslySetInnerHTML={{ __html: status.message }}></span ></span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">Name *</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="Full name" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors" />
              </div>

              {/* DOB */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">Date of Birth *</label>
                <input type="date" name="dob" required value={formData.dob} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors text-slate-600" />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">Gender *</label>
                <select name="gender" required value={formData.gender} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors text-slate-600">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Email */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">E-Mail ID *</label>
                <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="you@example.com" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors" />
              </div>

              {/* Student Mobile */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">Mobile Number (Student) *</label>
                <input type="tel" name="student_mobile" required value={formData.student_mobile} onChange={handleChange} placeholder="+91 ..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors" />
              </div>

              {/* Parent Mobile */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">Mobile Number (Parent) *</label>
                <input type="tel" name="parent_mobile" required value={formData.parent_mobile} onChange={handleChange} placeholder="+91 ..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors" />
              </div>

              {/* Father Name */}
              <div className="md:col-span-2">
                <label className="block text-base font-bold text-slate-700 mb-2">Father's Name *</label>
                <input type="text" name="father_name" required value={formData.father_name} onChange={handleChange} placeholder="Full name" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors" />
              </div>

              {/* Address */}
              <div className="md:col-span-2">
                <label className="block text-base font-bold text-slate-700 mb-2">Address *</label>
                <textarea name="address" required value={formData.address} onChange={handleChange} placeholder="Door no, street, town, district, pincode" rows="3" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors resize-none"></textarea>
              </div>

              {/* HSC Group */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">Group Studied in HSC *</label>
                <input type="text" name="hsc_group" required value={formData.hsc_group} onChange={handleChange} placeholder="e.g. Bio-Maths, Bio-Botany, Computer Science" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors" />
              </div>

              {/* School Name */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">Name of School & Place *</label>
                <input type="text" name="school_name" required value={formData.school_name} onChange={handleChange} placeholder="School name, town" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors" />
              </div>

              {/* Marks */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">Marks obtained in +2 (out of 600) *</label>
                <input type="text" name="marks" required value={formData.marks} onChange={handleChange} placeholder="0 - 600" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors" />
              </div>

              {/* TNAU */}
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">TNAU Online Registration *</label>
                <select name="tnau_registered" required value={formData.tnau_registered} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors text-slate-600">
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              {/* Security Check */}
              <div className="md:col-span-2 pt-4 border-t border-slate-100">
                <label className="block text-base font-bold text-slate-700 mb-2">Security Check: What is {captcha.num1} + {captcha.num2}? *</label>
                <input type="number" name="security_check" required value={formData.security_check} onChange={handleChange} placeholder="Enter result" className="w-full max-w-[200px] p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary focus:bg-white outline-none transition-colors font-bold" />
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-primary/20 transition-all hover:-translate-y-1 hover:shadow-xl flex items-center gap-3 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? 'Submitting...' : 'Submit Enquiry'}
                <FaPaperPlane />
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
