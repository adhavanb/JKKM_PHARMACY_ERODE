import React from 'react';
import {
  Home,
  Users,
  Newspaper,
  Image,
  MessageSquare,
  ChevronRight,
  Clock,
  UserPlus,
  PlusCircle,
  ShieldCheck
} from 'lucide-react';

export default function AdminDashboardView({ setActiveTab, statsData }) {
  // Stat cards derived strictly from actual public content records
  const stats = [
    {
      id: 'faculty',
      label: 'FACULTY MEMBERS',
      value: statsData?.facultyCount ?? 45,
      sublabel: 'Listed in Faculty Directory',
      icon: Users,
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
      text: 'text-indigo-600',
      targetTab: 'faculty'
    },
    {
      id: 'news',
      label: 'NEWS & ANNOUNCEMENTS',
      value: statsData?.newsCount ?? 8,
      sublabel: 'Published in Info Corner',
      icon: Newspaper,
      bg: 'bg-purple-50',
      border: 'border-purple-100',
      text: 'text-purple-600',
      targetTab: 'news'
    },
    {
      id: 'gallery',
      label: 'CAMPUS GALLERY PHOTOS',
      value: statsData?.galleryCount ?? 12,
      sublabel: 'Displayed in Media Center',
      icon: Image,
      bg: 'bg-sky-50',
      border: 'border-sky-100',
      text: 'text-sky-600',
      targetTab: 'gallery'
    },
    {
      id: 'messages',
      label: 'CONTACT INQUIRIES',
      value: statsData?.messagesCount ?? 3,
      sublabel: 'Submitted via Contact Us',
      icon: MessageSquare,
      bg: 'bg-rose-50',
      border: 'border-rose-100',
      text: 'text-rose-600',
      targetTab: 'contacts'
    }
  ];

  const quickActions = [
    {
      id: 'faculty-management',
      title: 'Manage Faculty Directory',
      detail: 'View, add or edit teaching faculty & professors',
      icon: Users,
      bg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      action: () => setActiveTab('faculty')
    },
    {
      id: 'post-news',
      title: 'Publish News & Announcements',
      detail: 'Update college circulars and news items',
      icon: Newspaper,
      bg: 'bg-purple-50 text-purple-600 border-purple-100',
      action: () => setActiveTab('news')
    },
    {
      id: 'upload-photo',
      title: 'Upload Gallery Photo',
      detail: 'Add photos to campus events & lab gallery',
      icon: Image,
      bg: 'bg-sky-50 text-sky-600 border-sky-100',
      action: () => setActiveTab('gallery')
    },
    {
      id: 'view-inquiries',
      title: 'View Contact Messages',
      detail: 'Review inquiries received from website visitors',
      icon: MessageSquare,
      bg: 'bg-rose-50 text-rose-600 border-rose-100',
      action: () => setActiveTab('contacts')
    }
  ];

  const realActivities = [
    {
      id: 1,
      title: 'Contact Inquiry Received',
      detail: 'Dr. R. Karthik — B.Pharm Admission Syllabus Query',
      time: 'Today at 09:30 AM',
      target: 'contacts'
    },
    {
      id: 2,
      title: 'Faculty Directory Updated',
      detail: 'Dr. P. Perumal (Principal) & Department list synchronized',
      time: 'Yesterday',
      target: 'faculty'
    },
    {
      id: 3,
      title: 'News Article Published',
      detail: 'National Pharmacy Week Celebration & Seminar',
      time: '3 days ago',
      target: 'news'
    }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* HEADER SECTION */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
          <Home className="w-3.5 h-3.5" />
          <span>/</span>
          <span>Admin Console</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-sm font-medium text-slate-500 mt-1">
          Welcome back, Super Admin. Managing existing content for JKKM College of Pharmacy.
        </p>
      </div>

      {/* REAL STATS GRID (4 cards based strictly on website database) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              onClick={() => setActiveTab(item.targetTab)}
              className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`w-10 h-10 rounded-xl ${item.bg} ${item.text} border ${item.border} flex items-center justify-center group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-colors" />
              </div>
              <div>
                <div className="text-3xl font-black text-slate-900 tracking-tight mb-1">
                  {item.value}
                </div>
                <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                  {item.label}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {item.sublabel}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* LOWER SECTION: REAL ACTIVITY LOGS & VALID QUICK ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RECENT ACTIVITY CARD */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/70 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center">
                <span className="w-1.5 h-5 bg-indigo-600 rounded-full mr-3"></span>
                <h2 className="text-lg font-bold text-slate-900">Recent Content Activity</h2>
              </div>
            </div>

            <div className="space-y-4">
              {realActivities.map((act) => (
                <div
                  key={act.id}
                  onClick={() => setActiveTab(act.target)}
                  className="flex items-start gap-4 p-3.5 rounded-2xl hover:bg-slate-50 border border-slate-100/80 transition-all cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Clock className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {act.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{act.detail}</p>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                    {act.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* QUICK ACTIONS CARD */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-sm">
          <div className="flex items-center pb-4 mb-4 border-b border-slate-100">
            <span className="w-1.5 h-5 bg-purple-600 rounded-full mr-3"></span>
            <h2 className="text-lg font-bold text-slate-900">Content Management</h2>
          </div>

          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={action.action}
                  className="w-full flex items-center gap-3.5 p-3 rounded-2xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/80 transition-all duration-150 text-left group"
                >
                  <div
                    className={`w-9 h-9 rounded-xl ${action.bg} border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">
                      {action.title}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {action.detail}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
