import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ClipboardCheck,
  Compass,
  Database,
  FileSpreadsheet,
  FolderCheck,
  Home,
  LayoutDashboard,
  Lock,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  RotateCcw,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ROLE_META } from '../data/seedData';
import { canAccess } from '../services/aiEngine';
import type { ResourceKey, Role } from '../types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  resource?: ResourceKey;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Core',
    items: [
      { label: 'Overview', to: '/', icon: Home },
      { label: 'Workspace', to: '/app', icon: LayoutDashboard },
      { label: 'Case Sandbox', to: '/demo-user', icon: FolderCheck, resource: 'legal_case' },
      { label: 'Attorney Review', to: '/demo-admin', icon: Scale, resource: 'hitl_queue' },
    ],
  },
  {
    title: 'AI & Trust',
    items: [
      { label: 'Security & RBAC', to: '/security', icon: ShieldCheck },
      { label: 'Controls', to: '/admin', icon: SlidersHorizontal, resource: 'admin_controls' },
      { label: 'Audit Log', to: '/audit', icon: Activity, resource: 'audit_raw' },
      { label: 'Architecture', to: '/architecture', icon: Compass },
    ],
  },
  {
    title: 'Review & Pitch',
    items: [
      { label: 'Feature Claims', to: '/features', icon: ClipboardCheck },
      { label: 'Data Dictionary', to: '/data', icon: Database },
      { label: 'Presentation', to: '/presentation', icon: Presentation },
      { label: 'Pitch & Launch', to: '/pitchdeck', icon: TrendingUp },
    ],
  },
];

const PAGE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/app': 'Workspace',
  '/demo-user': 'Case Sandbox',
  '/demo-admin': 'Attorney Review',
  '/security': 'Security & RBAC',
  '/admin': 'Controls',
  '/audit': 'Audit Log',
  '/architecture': 'Architecture',
  '/features': 'Feature Claims',
  '/data': 'Data Dictionary',
  '/presentation': 'Presentation',
  '/pitchdeck': 'Pitch & Launch',
};

const ROLES_ORDER: Role[] = ['client', 'attorney', 'consultant', 'recruiter', 'admin'];

function SettlePathLogoMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="28" height="28" rx="8" fill="#0D9488" />
      <path d="M8.5 18.5L13.5 9.5L17 15.5L19.5 12" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="19.5" cy="9" r="1.75" fill="#99F6E4" />
    </svg>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { state, switchRole, resetDemoData, toasts, dismissToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const roleRef = useRef<HTMLDivElement | null>(null);

  const activeMeta = ROLE_META[state.activeRole];
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'SettlePath AI';

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    setMobileMoreOpen(false);
    setRoleMenuOpen(false);
  }, [location.pathname]);

  const handleSelectRole = (nextRole: Role) => {
    setRoleMenuOpen(false);
    switchRole(nextRole);
    if (location.pathname === '/') {
      navigate('/app');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#0F172A] flex flex-col overflow-x-hidden">
      {/* Slim disclaimer bar */}
      <div className="h-8 bg-slate-50 border-b border-slate-200/70 flex items-center justify-center px-4 text-[11px] text-slate-500 text-center">
        <span className="truncate">Synthetic Demo · Informational Only — Not Legal Advice</span>
      </div>

      {/* Top Header — 3 clean items only: Left (Logo + page title), Right (Role Switcher pill + Reset Demo icon) */}
      <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur border-b border-slate-200/80">
        <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Logo + concise page title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer shrink-0"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink-0">
              <SettlePathLogoMark />
              <span className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
                SettlePath AI
              </span>
            </Link>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
            <span className="text-sm font-medium text-slate-600 truncate hidden sm:inline">{pageTitle}</span>
          </div>

          {/* Right: Role Switcher pill + Reset Demo icon */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative" ref={roleRef}>
              <button
                type="button"
                onClick={() => setRoleMenuOpen((v) => !v)}
                aria-expanded={roleMenuOpen}
                aria-haspopup="menu"
                aria-label={`Switch active role, current role ${activeMeta.label}`}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className={`h-2 w-2 rounded-full ${activeMeta.dotColor}`} aria-hidden="true" />
                <span>{activeMeta.label}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {roleMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-50"
                >
                  <p className="px-2.5 py-1.5 text-[11px] font-medium text-slate-500">Switch workspace role</p>
                  {ROLES_ORDER.map((r) => {
                    const meta = ROLE_META[r];
                    const active = state.activeRole === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelectRole(r)}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                          active ? 'bg-teal-50 text-teal-900 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className={`h-2 w-2 rounded-full shrink-0 ${meta.dotColor}`} aria-hidden="true" />
                          <span className="truncate">{meta.label}</span>
                        </span>
                        {active && <span className="text-[11px] text-teal-700">Active</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              title="Reset Demo Data"
              aria-label="Reset demo data"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Collapsible Desktop Sidebar + Airy Content Canvas */}
      <div className="flex flex-1 min-w-0">
        <aside
          aria-label="Primary navigation"
          className={`hidden lg:flex flex-col border-r border-slate-200/80 bg-white transition-all duration-200 shrink-0 ${
            sidebarCollapsed ? 'w-16' : 'w-60'
          }`}
        >
          <div className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
            {NAV_GROUPS.map((group) => (
              <div key={group.title}>
                {!sidebarCollapsed && (
                  <p className="px-2.5 mb-2 text-[11px] font-semibold text-slate-400">
                    {group.title}
                  </p>
                )}
                <nav className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = location.pathname === item.to;
                    const restricted = item.resource ? !canAccess(state.activeRole, item.resource).allowed : false;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        title={sidebarCollapsed ? item.label : undefined}
                        className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                          active
                            ? 'bg-teal-50 text-teal-800 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <item.icon className={`h-4 w-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                          {!sidebarCollapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
                        </span>
                        {!sidebarCollapsed && restricted && (
                          <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-label="Restricted for active role" />
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>

          {!sidebarCollapsed && (
            <div className="p-4 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              Sandbox Mode · Zero External API Required. All state stays in browser storage.
            </div>
          )}
        </aside>

        <main className="flex-1 min-w-0 pb-20 lg:pb-10">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-8">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Fixed Bottom Nav (Home, App, Features, Security, More) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur border-t border-slate-200 grid grid-cols-5"
      >
        {[
          { label: 'Home', to: '/', icon: Home },
          { label: 'App', to: '/app', icon: LayoutDashboard },
          { label: 'Features', to: '/features', icon: ClipboardCheck },
          { label: 'Security', to: '/security', icon: ShieldCheck },
        ].map((tab) => {
          const active = location.pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                active ? 'text-teal-700' : 'text-slate-500'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span className="whitespace-nowrap">{tab.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          aria-label="Open more navigation links"
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500 cursor-pointer"
        >
          <Menu className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Slide-Over Drawer */}
      {mobileMoreOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/30"
            onClick={() => setMobileMoreOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full border-l border-slate-200 flex flex-col">
            <div className="h-14 px-4 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">All Routes</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close navigation drawer"
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {NAV_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="px-2 mb-1.5 text-[11px] font-semibold text-slate-400">{group.title}</p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const active = location.pathname === item.to;
                      const restricted = item.resource ? !canAccess(state.activeRole, item.resource).allowed : false;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-2.5 text-sm ${
                            active ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <item.icon className="h-4 w-4 text-slate-400" />
                            <span>{item.label}</span>
                          </span>
                          {restricted && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
              <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
              <span>Zero external APIs · Synthetic data only</span>
            </div>
          </div>
        </div>
      )}

      {/* Toast stack */}
      <div
        aria-live="polite"
        className="fixed bottom-20 lg:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
      >
        {toasts.map((t) => {
          const styles =
            t.tone === 'rose'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : t.tone === 'amber'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : t.tone === 'emerald'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-teal-200 bg-white text-slate-900';
          return (
            <div
              key={t.id}
              className={`pointer-events-auto rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-sm flex items-center justify-between gap-2 ${styles}`}
            >
              <span>{t.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
