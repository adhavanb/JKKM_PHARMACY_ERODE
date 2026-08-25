import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Home,
  Info,
  GraduationCap,
  FlaskConical,
  Briefcase,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  FileText,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Building2,
  Layers,
  ClipboardList,
  Settings,
  Layout,
  Palette
} from 'lucide-react';

export default function AdminLayout({
  activeTab,
  setActiveTab,
  onLogout,
  user = { name: 'Super Admin', email: 'admin@jkkm.ac.in', role: 'Super Admin' },
  statsData = {},
  children
}) {
  const getBadgeCount = (id) => {
    if (!statsData) return 0;
    
    // Child submenus
    if (id === 'contacts') {
      return statsData.messagesCount || 0;
    }
    if (id === 'admissions-enquiries') {
      return statsData.enquiriesCount || 0;
    }
    if (id === 'bug-reports') {
      return (statsData.openBugsCount || 0) + (statsData.suspiciousSecurityCount || 0);
    }
    
    // Collapsed Parent menus
    if (id === 'admissions') {
      return statsData.enquiriesCount || 0;
    }
    if (id === 'contact-management') {
      return statsData.messagesCount || 0;
    }
    if (id === 'site-settings-group') {
      return (statsData.openBugsCount || 0) + (statsData.suspiciousSecurityCount || 0);
    }
    
    return 0;
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Accordion state for expandable menu groups
  const [expandedMenus, setExpandedMenus] = useState({
    home: true, // Default open — Home Management is the primary page
    about: false,
    academics: false,
    research: false,
    quality: false,
    'quality-iqac': false,
    'quality-iic': false,
    'committees-management': false,
    'quality-health-management': false,
    'news-management': false,
    'contact-management': false,
    'contact-management-parent': false,
    campus: false,
    'home-management': false,
    'home-slider': false
  });

  useEffect(() => {
    if (activeTab.startsWith('quality-iqac') || activeTab === 'quality-iqac') {
      setExpandedMenus((prev) => ({ ...prev, quality: true, 'quality-iqac': true }));
    } else if (activeTab.startsWith('quality-iic')) {
      setExpandedMenus((prev) => ({ ...prev, quality: true, 'quality-iic': true }));
    } else if (activeTab.startsWith('quality-health') || activeTab === 'health-facilities') {
      setExpandedMenus((prev) => ({ ...prev, quality: true, 'quality-health-management': true }));
    } else if (activeTab.startsWith('committees-') || activeTab === 'committees' || activeTab.startsWith('quality-sexual-harassment') || activeTab.startsWith('quality-sc-st') || activeTab.startsWith('quality-grievance') || activeTab === 'quality-anti-ragging') {
      setExpandedMenus((prev) => ({ ...prev, quality: true, 'committees-management': true }));
    } else if (activeTab.startsWith('news')) {
      setExpandedMenus((prev) => ({ ...prev, campus: true, 'news-management': true }));
    } else if (activeTab.startsWith('contact-') && activeTab !== 'contacts') {
      setExpandedMenus((prev) => ({ ...prev, 'contact-management': true, 'contact-management-parent': true }));
    } else if (activeTab.startsWith('home-slider-') || activeTab === 'home-slider') {
      setExpandedMenus((prev) => ({ ...prev, home: true, 'home-slider': true }));
    } else if (activeTab === 'home') {
      setExpandedMenus((prev) => ({ ...prev, home: true }));
    } else if (
      activeTab === 'home-management' ||
      activeTab === 'home-popup' ||
      activeTab === 'home-core-strengths' ||
      activeTab === 'home-stats' ||
      activeTab === 'home-about' ||
      activeTab === 'home-programs' ||
      activeTab === 'home-events'
    ) {
      setExpandedMenus((prev) => ({ ...prev, 'home-management': true }));
    } else if (activeTab.startsWith('about-')) {
      setExpandedMenus((prev) => ({ ...prev, about: true }));
    } else if (activeTab.startsWith('academics-') || activeTab === 'faculty') {
      setExpandedMenus((prev) => ({ ...prev, academics: true }));
    } else if (activeTab.startsWith('research-')) {
      setExpandedMenus((prev) => ({ ...prev, research: true }));
    } else if (activeTab.startsWith('placement-')) {
      setExpandedMenus((prev) => ({ ...prev, placement: true }));
    } else if (activeTab.startsWith('campus-') || activeTab === 'gallery') {
      setExpandedMenus((prev) => ({ ...prev, campus: true }));
    } else if (activeTab === 'users-management' || activeTab === 'site-settings' || activeTab === 'bug-reports') {
      setExpandedMenus((prev) => ({ ...prev, 'site-settings-group': true }));
    }
  }, [activeTab]);

  const [dynamicMenu, setDynamicMenu] = useState([]);

  useEffect(() => {
    fetch('/api/menu_settings.php')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.data)) {
          setDynamicMenu(data.data);
        }
      })
      .catch(() => {});
  }, []);

  const mergeDynamicSubItems = (navItemId, prefix, hardcodedSubItems) => {
    const list = [...hardcodedSubItems];

    const parent = dynamicMenu.find(item => 
      item.name.toLowerCase().includes(navItemId.toLowerCase()) || 
      (item.dropdown && item.dropdown.some(sub => sub.path.startsWith(prefix)))
    );

    if (parent && Array.isArray(parent.dropdown) && parent.dropdown.length > 0) {
      parent.dropdown.forEach(sub => {
        const lastPart = sub.path.split('/').pop();
        if (!lastPart) return;
        
        // Exclude specific tabs that have dedicated layouts/handlers
        if (['gallery', 'contact', 'contacts', 'iic', 'feedback', 'study-in-india'].includes(lastPart)) return;

        let targetId = lastPart;
        
        // Map common dynamic URLs to existing static configuration keys to prevent duplicates
        if (lastPart === 'vision-mission') targetId = 'about-vision';
        else if (lastPart === 'founder-message') targetId = 'about-founder';
        else if (lastPart === 'chairman-message') targetId = 'about-chairman';
        else if (lastPart === 'secretary-message') targetId = 'about-secretary';
        else if (lastPart === 'principal-message') targetId = 'about-principal';
        else if (lastPart === 'syllabus') targetId = 'academics-syllabus';
        else if (lastPart === 'programs') targetId = 'academics-programs';
        else if (lastPart === 'calendar') targetId = 'academics-calendar';
        else if (lastPart === 'non-teaching' || lastPart === 'non-teaching-faculty') targetId = 'academics-non-teaching';
        else if (lastPart === 'faculty') targetId = 'faculty';
        else if (lastPart === 'rd-cell') targetId = 'research-cell';
        else if (lastPart === 'e-cell') targetId = 'research-ecell';
        
        // Auto prefix fallback keys for newly created dynamic submenus
        if (!targetId.startsWith(navItemId) && !targetId.startsWith('about-') && !targetId.startsWith('academics-') && !targetId.startsWith('research-') && !targetId.startsWith('placement-') && targetId !== 'faculty') {
          targetId = `${navItemId}-${lastPart}`;
        }

        const exists = list.some(existing => existing.id === targetId);
        if (!exists) {
          list.push({ id: targetId, label: sub.name });
        }
      });
    }
    
    return list;
  };

  const toggleSubmenu = (key) => {
    setExpandedMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Nav structure matching the exact public college website header navigation (Navbar.jsx)
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      hasSubmenu: true,
      subItems: [
        {
          id: 'home-slider',
          label: 'Home Slider',
          hasSubmenu: false
        }
      ]
    },
    {
      id: 'home-management',
      label: 'Home Management',
      icon: Layers,
      hasSubmenu: true,
      subItems: [
        { id: 'home-popup', label: 'Popup Notification Settings' },
        { id: 'home-core-strengths', label: 'Core Strengths Section' },
        { id: 'home-stats', label: 'Stats & Highlights Bar' },
        { id: 'home-about', label: 'About Us Block' },
        { id: 'home-programs', label: 'Programs Offered Block' },
        { id: 'home-events', label: 'Campus Events Block' }
      ]
    },
    {
      id: 'about',
      label: 'About Us',
      icon: Info,
      hasSubmenu: true,
      subItems: mergeDynamicSubItems('about', '/about/', [
        { id: 'about-vision', label: 'Vision & Mission' },
        { id: 'about-founder', label: "Founder's Message" },
        { id: 'about-chairman', label: "Chairman's Message" },
        { id: 'about-secretary', label: "Secretary's Message" },
        { id: 'about-principal', label: "Principal's Message" }
      ])
    },
    {
      id: 'academics',
      label: 'Academics',
      icon: GraduationCap,
      hasSubmenu: true,
      subItems: mergeDynamicSubItems('academics', '/academics/', [
        { id: 'academics-programs', label: 'Programs Offered' },
        { id: 'academics-calendar', label: 'Academic Calendar' },
        { id: 'faculty', label: 'Teaching Faculty' },
        { id: 'academics-non-teaching', label: 'Non-Teaching Faculty' },
        { id: 'academics-syllabus', label: 'Syllabus Details' }
      ])
    },
    {
      id: 'admissions',
      label: 'Admissions & Fees',
      icon: ClipboardList,
      hasSubmenu: true,
      subItems: [
        { id: 'admissions-info', label: 'Admissions Info' },
        { id: 'admissions-studyinindia', label: 'Study in India Page' },
        { id: 'admissions-enquiries', label: 'Enquiries' }
      ]
    },
    {
      id: 'research',
      label: 'Research',
      icon: FlaskConical,
      hasSubmenu: true,
      subItems: mergeDynamicSubItems('research', '/research/', [
        { id: 'research-cell', label: 'R & D Cell' },
        { id: 'research-ecell', label: 'Incubation Centre (E-Cell)' }
      ])
    },
    {
      id: 'placement',
      label: 'Placement',
      icon: Briefcase,
      hasSubmenu: true,
      subItems: mergeDynamicSubItems('placement', '/placement/', [
        { id: 'placement-overview', label: 'Placement Officer & Overview' },
        { id: 'placement-sectors', label: 'Job Sectors' },
        { id: 'placement-recruiters', label: 'Major Recruiters' }
      ])
    },
    {
      id: 'quality',
      label: 'Quality & Committees',
      icon: ShieldCheck,
      hasSubmenu: true,
      subItems: [
        { 
          id: 'quality-iic', 
          label: 'Institutional Innovation Council (IIC)',
          hasSubmenu: true,
          subItems: [
            { id: 'quality-iic-about', label: 'About & Vision' },
            { id: 'quality-iic-members', label: 'Members & Committees' },
            { id: 'quality-iic-activities', label: 'Activities & Events' },
            { id: 'quality-iic-achievements', label: 'Achievements' }
          ]
        },
        { 
          id: 'quality-iqac', 
          label: 'IQAC Composition',
          hasSubmenu: true,
          subItems: [
            { id: 'quality-iqac-composition', label: 'IQAC Composition' },
            { id: 'quality-iqac-mom', label: 'Minutes of Meetings (MOM)' },
            { id: 'quality-iqac-naac', label: 'NAAC Certifications' },
            { id: 'quality-iqac-rti', label: 'RTI Compliance' },
            { id: 'quality-iqac-nirf', label: 'NIRF Reports' }
          ]
        },
        { 
          id: 'committees-management', 
          label: 'Anti Ragging Cell Management',
          hasSubmenu: true,
          subItems: [
            { id: 'committees-anti-ragging', label: 'Anti Ragging' },
            { id: 'committees-sexual-harassment', label: 'Sexual Harassment Committee' },
            { id: 'committees-sc-st', label: 'SC/ST Cell' },
            { id: 'committees-grievance', label: 'Grievance Redressal' },
            { id: 'committees-nss', label: 'NSS Committee' },
            { id: 'committees-health', label: 'Health Facilities' }
          ]
        },
        { 
          id: 'quality-health-management', 
          label: 'Health & Ambulance Facilities Management',
          hasSubmenu: true,
          subItems: [
            { id: 'quality-health-centre', label: 'Dedicated Health Centre' },
            { id: 'quality-health-emergency', label: 'Emergency Care' },
            { id: 'quality-health-staff', label: 'Medical Staff Profiles' },
            { id: 'quality-health-services', label: 'Health Care Services' },
            { id: 'quality-health-digital', label: 'Digital Health' },
            { id: 'quality-health-schedule', label: 'Daily Health Program' },
            { id: 'quality-health-gallery', label: 'Medical Infrastructure Gallery' }
          ]
        }
      ]
    },
    {
      id: 'campus',
      label: 'Campus Life',
      icon: Sparkles,
      hasSubmenu: true,
      subItems: mergeDynamicSubItems('campus', '/campus/', [
        { 
          id: 'news-management', 
          label: 'Announcements / News',
          hasSubmenu: true,
          subItems: [
            { id: 'news-bell-signals', label: 'Public Announcement – Bell Signals' },
            { id: 'news-articles', label: 'News Articles & Updates' },
            { id: 'news-newsletters', label: 'Vigil Pharm Newsletters' }
          ]
        },
        { id: 'campus-library', label: 'Library & Digital Resources' },
        { id: 'campus-hostels', label: 'Hostel Accommodations' },
        { id: 'campus-transport', label: 'Transportation Services' },
        { id: 'campus-canteen', label: 'Canteen & Catering' },
        { id: 'campus-sports', label: 'Sports & Athletics' },
        { id: 'campus-national-service', label: 'NSS (National Service Scheme)' },
        { id: 'campus-alumni', label: 'Alumni Association' },
        { id: 'campus-feedback', label: 'Feedback Forms' },
        { id: 'gallery', label: 'Campus Gallery' }
      ])
    },
    { id: 'documents', label: 'PDF & Document Vault', icon: FileText },
    {
      id: 'contact-management',
      label: 'Contact Us',
      icon: MessageSquare,
      hasSubmenu: true,
      subItems: [
        { id: 'contact-management-parent', label: 'Contact Us Management', hasSubmenu: true,
          subItems: [
            { id: 'contact-header', label: 'Contact Header' },
            { id: 'contact-postal', label: 'Postal Address' },
            { id: 'contact-phones', label: 'Phone Contacts' },
            { id: 'contact-admin', label: 'Administrative Contact' },
            { id: 'contact-email', label: 'Email Admissions' },
            { id: 'contact-hours', label: 'Office Hours' },
            { id: 'contact-form', label: 'Send Us a Message' },
            { id: 'contact-directory', label: 'Telephone Directory' },
            { id: 'contact-map', label: 'Location / Google Map' }
          ]
        },
        { id: 'contacts', label: 'Contact Messages' }
      ]
    }
  ];

  if (user?.role === 'superadmin') {
    navItems.push(
      {
        id: 'menu-builder',
        label: 'Menu Builder',
        icon: Settings,
        hasSubmenu: false
      },
      {
        id: 'site-settings-group',
        label: 'Site Settings',
        icon: Settings,
        hasSubmenu: true,
        subItems: [
          { id: 'site-settings', label: 'General Settings' },
          { id: 'users-management', label: 'Admin Users' },
          { id: 'bug-reports', label: 'Security & Bug Center' }
        ]
      },
      {
        id: 'page-builder',
        label: 'Page Builder',
        icon: Layout,
        hasSubmenu: false
      },
      {
        id: 'theme-manager',
        label: 'Theme Settings',
        icon: Palette,
        hasSubmenu: false
      }
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] flex text-slate-800 font-sans antialiased">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR - Dark Navy Theme */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[275px] bg-[#0E1526] text-slate-300 flex flex-col justify-between transition-transform duration-300 ease-in-out shrink-0 border-r border-slate-800/60 shadow-xl lg:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Sidebar Header Brand */}
          <div className="p-5 border-b border-slate-800/80 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-extrabold text-base text-white tracking-wide leading-tight">
                  JKKM PHARMACY
                </h1>
                <p className="text-[11px] font-medium text-slate-400">Admin Console</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1 custom-scrollbar" data-lenis-prevent="true">
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Content Management
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isExpanded = expandedMenus[item.id];

              if (item.hasSubmenu) {
                const hasActiveChild = item.subItems?.some((sub) => sub.id === activeTab);

                return (
                  <div key={item.id} className="space-y-1">
                    <button
                      onClick={() => {
                        toggleSubmenu(item.id);
                        // For Home item, also navigate to it
                        if (item.id === 'home') {
                          setActiveTab('home');
                          setSidebarOpen(false);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                        hasActiveChild || isActive || activeTab === item.id
                          ? 'bg-slate-800/90 text-white border border-slate-700/60'
                          : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${hasActiveChild || isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                        {getBadgeCount(item.id) > 0 && !isExpanded && (
                          <span className="ml-2 px-1.5 py-0.5 text-[9px] font-black rounded-full bg-amber-400 text-slate-900 leading-none shrink-0 shadow-sm shadow-amber-400/20 animate-pulse">
                            {getBadgeCount(item.id)}
                          </span>
                        )}
                      </div>
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {/* Submenu Dropdown */}
                    {isExpanded && (
                      <div className="pl-7 pr-1 py-1 space-y-0.5 bg-slate-900/50 rounded-xl border border-slate-800/40">
                        {item.subItems?.map((sub) => {
                          const isSubActive = activeTab === sub.id || (sub.hasSubmenu && sub.subItems.some(s => s.id === activeTab));
                          const isSubExpanded = expandedMenus[sub.id];

                          return (
                            <div key={sub.id} className="space-y-0.5">
                              {sub.hasSubmenu ? (
                                <button
                                  onClick={() => toggleSubmenu(sub.id)}
                                  className={`w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold rounded-lg transition-colors truncate ${
                                    isSubActive
                                      ? 'text-indigo-400 bg-indigo-500/10'
                                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                                  }`}
                                >
                                  <span className="truncate">{sub.label}</span>
                                  {isSubExpanded ? <ChevronDown className="w-3 h-3 shrink-0" /> : <ChevronRight className="w-3 h-3 shrink-0" />}
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setActiveTab(sub.id);
                                    setSidebarOpen(false);
                                  }}
                                  className={`w-full text-left px-3 py-2 text-[11px] font-medium rounded-lg transition-colors truncate ${
                                    isSubActive
                                      ? 'text-indigo-400 font-bold bg-indigo-500/10'
                                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                                  }`}
                                >
                                  <span className="flex items-center justify-between w-full min-w-0">
                                    <span className="truncate">{sub.label}</span>
                                    {getBadgeCount(sub.id) > 0 && (
                                      <span className="ml-2 px-1.5 py-0.5 text-[9px] font-black rounded-full bg-amber-400 text-slate-900 leading-none shrink-0 shadow-sm shadow-amber-400/20 animate-pulse">
                                        {getBadgeCount(sub.id)}
                                      </span>
                                    )}
                                  </span>
                                </button>
                              )}
                              
                              {/* Level 3 Submenu */}
                              {sub.hasSubmenu && isSubExpanded && (
                                <div className="pl-4 pr-1 py-1 space-y-0.5 border-l border-slate-700/50 ml-2">
                                  {sub.subItems.map((subSub) => {
                                    const isSubSubActive = activeTab === subSub.id;
                                    return (
                                      <button
                                        key={subSub.id}
                                        onClick={() => {
                                          setActiveTab(subSub.id);
                                          setSidebarOpen(false);
                                        }}
                                        className={`w-full text-left px-3 py-1.5 text-[10px] font-medium rounded-lg transition-colors truncate ${
                                          isSubSubActive
                                            ? 'text-indigo-400 font-bold bg-indigo-500/10'
                                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                                        }`}
                                      >
                                        {subSub.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Logout Sidebar Footer */}
          <div className="p-4 border-t border-slate-800/80 shrink-0">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition-colors"
            >
              <LogOut className="w-4 h-4 text-slate-400 group-hover:text-red-400" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* TOP NAVIGATION BAR */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          {/* Mobile Menu Toggle & Search Bar */}
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Search Input Box */}
            <div className="relative max-w-md w-full hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search admin content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-100/70 border border-slate-200/70 rounded-full text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Right Section: Notifications & User Profile */}
          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-full text-slate-500 hover:bg-slate-100 transition-colors">
              <Bell className="w-5 h-5 text-slate-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white"></span>
            </button>

            {/* User Profile Pill Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-3 pl-1 pr-3 py-1 rounded-full hover:bg-slate-100 transition-all border border-transparent hover:border-slate-200"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-sm uppercase">
                  {user?.username?.substring(0, 2) || 'SA'}
                </div>
                <div className="text-left hidden md:block">
                  <div className="text-xs font-bold text-slate-900 leading-tight flex items-center gap-1.5">
                    {user?.username || 'Admin'}
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${user?.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                      {user?.role === 'superadmin' ? 'Super Admin' : 'Admin'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 leading-tight mt-0.5">{user?.email || ''}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-800 flex items-center gap-2">
                      {user?.username || 'Admin'}
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${user?.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                        {user?.role}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">{user?.email || ''}</p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('dashboard');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                  >
                    Dashboard Overview
                  </button>
                  <button
                    onClick={() => {
                      onLogout();
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 font-semibold"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT CONTAINER */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8" data-lenis-prevent="true">
          {children}
        </main>
      </div>
    </div>
  );
}
