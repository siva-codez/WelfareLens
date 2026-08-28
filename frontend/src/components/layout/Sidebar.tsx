import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FileSpreadsheet,
  MapPin,
  Scale,
  SlidersHorizontal,
  FileCheck2,
  Cpu,
  History,
  ShieldAlert,
  Database,
  Users2,
  BookOpen,
  LineChart,
  HelpCircle
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { role } = useAuth();
  const location = useLocation();

  const navSections = [
    {
      title: 'Overview',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, badge: null },
        { name: 'Applications Grid', path: '/applications', icon: FileSpreadsheet, badge: '25k' },
        { name: 'Flagship Case (Demo)', path: '/applications/WL-2026-004281', icon: FileCheck2, badge: 'Sample' },
      ]
    },
    {
      title: 'Decision Intelligence',
      items: [
        { name: 'Village Anomaly Radar', path: '/villages', icon: MapPin, badge: '12 Anom' },
        { name: 'Why Simulator', path: '/why-simulator', icon: SlidersHorizontal, badge: 'Interactive' },
        { name: 'Fairness & Disparities', path: '/fairness', icon: Scale, badge: null },
        { name: 'Statistical Testing', path: '/statistics', icon: LineChart, badge: 'χ² / Z' },
      ]
    },
    {
      title: 'Evidence & Governance',
      items: [
        { name: 'RTI Evidence Generator', path: '/rti-generator', icon: FileCheck2, badge: 'PDF' },
        { name: 'Officer & Process Audit', path: '/officers', icon: Users2, badge: null },
        { name: 'Audit Trail Logs', path: '/audit-log', icon: History, badge: null },
      ]
    },
    {
      title: 'System & Responsible AI',
      items: [
        { name: 'Model Diagnostics', path: '/model-performance', icon: Cpu, badge: 'SHAP' },
        { name: 'Data Hygiene & Quality', path: '/data-quality', icon: Database, badge: '98.4%' },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 min-h-[calc(100vh-4rem)]">
      {/* Navigation Groups */}
      <div className="flex-1 py-4 px-3 space-y-6 overflow-y-auto">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-1">
            <h3 className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {section.title}
            </h3>
            <div className="space-y-0.5 pt-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path) && item.path !== '/applications');
                
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => `
                      flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group
                      ${isActive
                        ? 'bg-sky-600/20 text-sky-400 font-semibold border-l-2 border-sky-400 pl-2.5'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                      }
                    `}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                        item.badge === 'Interactive' || item.badge === 'PDF' 
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Banner */}
      <div className="p-3 bg-slate-950/60 border-t border-slate-800/80 m-2 rounded-xl text-xs">
        <div className="flex items-center gap-2 text-sky-400 font-semibold mb-1">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Responsible AI Active</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Decisions are audited with SHAP and hypothesis testing to safeguard citizen rights.
        </p>
      </div>
    </aside>
  );
};
