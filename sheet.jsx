import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Calendar, BarChart3, Settings, Plus, ClipboardList } from "lucide-react";
import { useLanguage, t } from "@/lib/i18n";
import { base44 } from "@/api/base44Client";
import LeadsPopup from "@/components/leads/LeadsPopup";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const lang = useLanguage();
  const isRTL = lang === "he";
  const [showLeads, setShowLeads] = useState(false);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    try {
      const all = await base44.entities.Appointment.list();
      const unscheduled = all.filter(a => !a.appointment_date && a.status !== "בוטל");
      setLeads(unscheduled);
    } catch (e) {
      // silent
    }
  };

  const handleLeadsClick = () => {
    if (showLeads) {
      setShowLeads(false);
      return;
    }
    loadLeads();
    setShowLeads(true);
  };

  const navigationItems = [
    { title: t("nav.calendar"), url: createPageUrl("Calendar"), icon: Calendar },
    // { title: "לידים", url: null, icon: ClipboardList, isLeads: true },
    { title: t("nav.newJob"), url: createPageUrl("AddAppointment"), icon: Plus },
    { title: t("nav.reports"), url: createPageUrl("Reports"), icon: BarChart3 },
    { title: t("nav.settings"), url: createPageUrl("Settings"), icon: Settings },
  ];

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 relative page-transition" style={{ height: '100dvh', overflowY: 'auto', WebkitOverflowScrolling: 'touch', overscrollBehavior: 'none' }} dir={isRTL ? "rtl" : "ltr"}>
      <style>{`
        :root {
          --clay-bg: #F8FBF6;
          --clay-green-light: #E6F4EA;
          --clay-green-medium: #A7D7C5;
          --clay-green-dark: #5C8D89;
          --clay-green-deep: #2C5F2D;
          --clay-text: #1E4620;
          --clay-text-light: #4A5568;
          --clay-shadow-light: rgba(255, 255, 255, 0.8);
          --clay-shadow-dark: rgba(0, 0, 0, 0.1);
        }
        
        .clay-card {
          background: var(--clay-bg);
          border-radius: 20px;
          box-shadow: 
            8px 8px 16px var(--clay-shadow-dark),
            -8px -8px 16px var(--clay-shadow-light),
            inset 2px 2px 4px rgba(255, 255, 255, 0.5);
          border: none;
        }
        
        .clay-button {
          border-radius: 16px;
          box-shadow: 
            6px 6px 12px var(--clay-shadow-dark),
            -6px -6px 12px var(--clay-shadow-light);
          transition: all 0.2s ease;
        }
        
        .clay-button:active {
          box-shadow: 
            inset 4px 4px 8px var(--clay-shadow-dark),
            inset -4px -4px 8px var(--clay-shadow-light);
        }
        
        .clay-input {
          background: var(--clay-bg);
          border-radius: 12px;
          box-shadow: 
            inset 4px 4px 8px var(--clay-shadow-dark),
            inset -4px -4px 8px var(--clay-shadow-light);
          border: 1px solid var(--clay-green-light);
        }
        
        .clay-nav-active {
          background: var(--clay-green-light);
          box-shadow: 
            inset 4px 4px 8px rgba(44, 95, 45, 0.15),
            inset -4px -4px 8px rgba(255, 255, 255, 0.8);
        }

        body {
          overflow-x: hidden;
          scroll-behavior: smooth;
        }
        
        html {
          scroll-behavior: smooth;
        }

        /* Dark mode */
        html.dark body {
          background: #0d1f0e !important;
        }
        html.dark .min-h-screen {
          background: linear-gradient(135deg, #0d1f0e, #0a1a0b) !important;
        }
        html.dark .clay-card {
          background: #162518 !important;
          box-shadow: 8px 8px 16px rgba(0,0,0,0.5), -8px -8px 16px rgba(255,255,255,0.02), inset 2px 2px 4px rgba(255,255,255,0.04) !important;
          --clay-bg: #162518;
          --clay-text: #bbf7d0;
          --clay-text-light: #86efac;
          --clay-shadow-light: rgba(255,255,255,0.03);
          --clay-shadow-dark: rgba(0,0,0,0.5);
        }
        html.dark .clay-card h1,
        html.dark .clay-card h2,
        html.dark .clay-card h3,
        html.dark .clay-card p,
        html.dark .clay-card span,
        html.dark .clay-card label,
        html.dark .clay-card .text-clay-text,
        html.dark .clay-card .text-clay-text-light {
          color: #bbf7d0 !important;
        }
        html.dark .clay-card .text-green-800,
        html.dark .clay-card .text-green-700 {
          color: #4ade80 !important;
        }
        html.dark nav.clay-card,
        html.dark header.clay-card {
          background: #162518 !important;
        }
        html.dark nav .text-gray-600 { color: #86efac !important; }
        html.dark nav .hover\:bg-green-50:hover { background: #1e3a20 !important; }
        html.dark [role="dialog"] {
          background: #162518 !important;
          color: #bbf7d0 !important;
          border-color: #2d4a30 !important;
        }
        html.dark [role="dialog"] h2,
        html.dark [role="dialog"] p,
        html.dark [role="dialog"] span,
        html.dark [role="dialog"] label {
          color: #bbf7d0 !important;
        }
        html.dark [role="dialog"] .bg-gray-50 {
          background: #1e3a20 !important;
        }
        html.dark [role="dialog"] .border-gray-200 {
          border-color: #2d4a30 !important;
        }
        html.dark button[variant="outline"],
        html.dark .clay-button {
          --clay-shadow-light: rgba(255,255,255,0.03);
          --clay-shadow-dark: rgba(0,0,0,0.5);
        }
      `}</style>

      {/* Leads Popup */}
      {showLeads && (
        <LeadsPopup
          leads={leads}
          onClose={() => setShowLeads(false)}
        />
      )}

      {/* Header */}
      <header className={`clay-card mx-4 mt-4 p-6 mb-6 ${showLeads ? 'invisible' : ''}`}>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-green-800 tracking-wider">GREEN CLEAN</h1>
            <p className="text-clay-text-light text-sm">{t("app.subtitle")}</p>
          </div>
          <div className="w-12 h-12 clay-button bg-gradient-to-br from-green-200 to-emerald-200 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-green-700" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-32 px-4">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 clay-card rounded-t-3xl border-t bg-white/90 backdrop-blur-sm z-50" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex justify-between items-center py-3 px-4">
          {navigationItems.map((item) => {
            if (item.isLeads) {
              return (
                <button
                  key={item.title}
                  onClick={handleLeadsClick}
                  className={`flex flex-col items-center py-2 px-4 rounded-2xl transition-all duration-200 relative ${
                    showLeads ? 'clay-nav-active' : 'hover:bg-green-50'
                  }`}
                >
                  <div className="relative">
                    <item.icon className={`w-6 h-6 mb-1 ${showLeads ? 'text-green-700' : 'text-gray-600'}`} />
                    {leads.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center leading-none">
                        {leads.length > 9 ? '9+' : leads.length}
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-medium ${showLeads ? 'text-green-700' : 'text-gray-600'}`}>
                    {item.title}
                  </span>
                </button>
              );
            }
            const isActive = location.pathname === item.url;
            return (
              <Link
                key={item.title}
                to={item.url}
                className={`flex flex-col items-center py-2 px-4 rounded-2xl transition-all duration-200 ${
                  isActive ? 'clay-nav-active' : 'hover:bg-green-50'
                }`}
              >
                <item.icon className={`w-6 h-6 mb-1 ${isActive ? 'text-green-700' : 'text-gray-600'}`} />
                <span className={`text-xs font-medium ${isActive ? 'text-green-700' : 'text-gray-600'}`}>
                  {item.title}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}