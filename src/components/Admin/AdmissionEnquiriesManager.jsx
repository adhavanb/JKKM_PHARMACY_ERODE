import React, { useState, useEffect } from 'react';
import { Loader2, Mail, Phone, Calendar, User, Search, RefreshCw, BookOpen, GraduationCap, MapPin, CheckCircle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import FloatingRichText from './FloatingRichText';

export default function AdmissionEnquiriesManager({ onToast }) {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  const fetchEnquiries = () => {
    setLoading(true);
    fetch('/api/get_enquiries.php')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setEnquiries(data.data);
        } else {
          if (onToast) onToast(data.message || 'Error fetching enquiries', 'error');
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Failed to connect to server', 'error');
        setLoading(false);
      });
  };

  const deleteEnquiry = (id) => {
    if (!window.confirm('Are you sure you want to delete this enquiry? This action cannot be undone.')) return;

    fetch('/api/delete_enquiry.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          if (onToast) onToast('Enquiry deleted successfully', 'success');
          setSelectedEnquiry(null);
          fetchEnquiries();
        } else {
          if (onToast) onToast(data.message || 'Failed to delete enquiry', 'error');
        }
      })
      .catch(err => {
        console.error(err);
        if (onToast) onToast('Error connecting to server', 'error');
      });
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const filteredEnquiries = enquiries.filter(enq => 
    enq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    enq.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    enq.student_mobile.includes(searchTerm)
  );

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50">
        <div>
          <h2 className="text-xl font-bold font-poppins text-dark">Admission Enquiries</h2>
          <p className="text-xs text-slate-500 mt-1">Total {enquiries.length} submissions from the Admission Hub.</p>
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" 
              placeholder="Search by name, email, phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-colors"
            />
          </div>
          <button 
            onClick={fetchEnquiries}
            className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:text-primary hover:bg-slate-100 transition-colors bg-white flex items-center justify-center shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col md:flex-row">
        
        {/* Left Side: List */}
        <div className={`w-full ${selectedEnquiry ? 'hidden md:flex md:w-1/3 border-r border-slate-100' : 'flex'} flex-col bg-white`}>
          {loading && enquiries.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : filteredEnquiries.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              No enquiries found.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredEnquiries.map((enq) => (
                <button
                  key={enq.id}
                  onClick={() => setSelectedEnquiry(enq)}
                  className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${selectedEnquiry?.id === enq.id ? 'bg-primary/5 border-l-4 border-primary' : 'border-l-4 border-transparent'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-dark text-sm truncate pr-2">{enq.name}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">{formatDate(enq.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1 truncate">
                    <Mail className="w-3 h-3 shrink-0" /> <span className="truncate">{enq.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
                    <Phone className="w-3 h-3 shrink-0" /> <span>{enq.student_mobile}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Details */}
        <div className={`${!selectedEnquiry ? 'hidden' : 'flex flex-1'} flex-col bg-slate-50/50`}>
          {selectedEnquiry ? (
            <div className="p-6 md:p-8 max-w-3xl mx-auto w-full">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold font-poppins text-dark mb-1">{selectedEnquiry.name}</h3>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-600 uppercase tracking-wider">ID: ENQ-{selectedEnquiry.id}</span>
                  <span className="text-xs text-slate-400 ml-3">Submitted on {formatDate(selectedEnquiry.created_at)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => deleteEnquiry(selectedEnquiry.id)}
                    className="p-2 border border-rose-200 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete Enquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setSelectedEnquiry(null)}
                    className="md:hidden text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-lg"
                  >
                    Back to List
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0"><Mail className="w-4 h-4" /></div>
                  <div className="truncate">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Email</p>
                    <p className="text-sm font-semibold text-slate-700 truncate">{selectedEnquiry.email}</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0"><Phone className="w-4 h-4" /></div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Student Mobile</p>
                    <p className="text-sm font-semibold text-slate-700">{selectedEnquiry.student_mobile}</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center shrink-0"><User className="w-4 h-4" /></div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Gender & DOB</p>
                    <p className="text-sm font-semibold text-slate-700">{selectedEnquiry.gender} | {selectedEnquiry.dob}</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center shrink-0"><Phone className="w-4 h-4" /></div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Parent Mobile</p>
                    <p className="text-sm font-semibold text-slate-700">{selectedEnquiry.parent_mobile}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-6">
                <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-slate-500" />
                  <h4 className="font-bold text-sm text-slate-700">Academic Details</h4>
                </div>
                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Group Studied in HSC</p>
                    <p className="text-sm font-medium text-slate-700">{selectedEnquiry.hsc_group}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Marks in +2 (Out of 600)</p>
                    <p className="text-sm font-medium text-slate-700">{selectedEnquiry.marks}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">School Name & Place</p>
                    <p className="text-sm font-medium text-slate-700">{selectedEnquiry.school_name}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                      TNAU Online Registration
                      {selectedEnquiry.tnau_registered === 'Yes' && <CheckCircle className="w-3 h-3 text-emerald-500" />}
                    </p>
                    <p className="text-sm font-medium text-slate-700">{selectedEnquiry.tnau_registered}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <h4 className="font-bold text-sm text-slate-700">Personal & Address Info</h4>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Father's Name</p>
                    <p className="text-sm font-medium text-slate-700">{selectedEnquiry.father_name}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Residential Address</p>
                    <p className="text-sm font-medium text-slate-700 whitespace-pre-wrap">{selectedEnquiry.address}</p>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="hidden md:flex flex-1 items-center justify-center text-center p-8">
              <div>
                <div className="w-16 h-16 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-4">
                  <User className="w-8 h-8" />
                </div>
                <p className="text-slate-500 font-medium">Select an enquiry to view details</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
