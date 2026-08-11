import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Package, FileText, LogOut, Menu, Bell, Plus } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { GlobalSearch } from '../components/GlobalSearch';

// Minimalist Logistics Package/Network Logo for NEXORA
const OpsLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
    <line x1="12" y1="22.08" x2="12" y2="12"></line>
  </svg>
);

const NavCard = ({ title, microLabel, metadata, icon: Icon, bgImage, themeColor, isActive, onClick }: any) => {
  const themeClasses = {
    indigo: {
      activeBorder: 'border-indigo-500/40 shadow-[0_4px_20px_rgba(99,102,241,0.15)]',
      activeText: 'text-indigo-100',
      activeIcon: 'text-indigo-400',
      hoverBorder: 'hover:border-indigo-500/20',
      accentLine: 'bg-indigo-500',
    },
    cyan: {
      activeBorder: 'border-cyan-500/40 shadow-[0_4px_20px_rgba(6,182,212,0.15)]',
      activeText: 'text-cyan-100',
      activeIcon: 'text-cyan-400',
      hoverBorder: 'hover:border-cyan-500/20',
      accentLine: 'bg-cyan-500',
    },
    emerald: {
      activeBorder: 'border-emerald-500/40 shadow-[0_4px_20px_rgba(16,185,129,0.15)]',
      activeText: 'text-emerald-100',
      activeIcon: 'text-emerald-400',
      hoverBorder: 'hover:border-emerald-500/20',
      accentLine: 'bg-emerald-500',
    },
    amber: {
      activeBorder: 'border-amber-500/40 shadow-[0_4px_20px_rgba(245,158,11,0.15)]',
      activeText: 'text-amber-100',
      activeIcon: 'text-amber-400',
      hoverBorder: 'hover:border-amber-500/20',
      accentLine: 'bg-amber-500',
    },
    rose: {
      activeBorder: 'border-rose-500/40 shadow-[0_4px_20px_rgba(244,63,94,0.15)]',
      activeText: 'text-rose-100',
      activeIcon: 'text-rose-400',
      hoverBorder: 'hover:border-rose-500/20',
      accentLine: 'bg-rose-500',
    }
  }[themeColor as 'indigo' | 'cyan' | 'emerald' | 'amber' | 'rose'];

  return (
    <div 
      onClick={onClick}
      className="relative flex items-center group cursor-pointer mb-4"
    >
      {/* Network Node Dot on the left */}
      <div className="absolute -left-[32px] z-20 flex items-center justify-center w-3 h-3 bg-[#0A1122] rounded-full">
        <div className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${isActive ? themeClasses.accentLine + ' shadow-[0_0_8px_currentColor]' : 'bg-slate-700 group-hover:bg-slate-500'}`} />
      </div>

      <div className={`relative block w-full rounded-2xl transition-all duration-300 ease-out overflow-hidden ${
        isActive 
          ? `bg-[#0A1122]/90 -translate-y-[1px] ${themeClasses.activeBorder}` 
          : `bg-[#0A1122]/70 border border-white/5 ${themeClasses.hoverBorder} hover:bg-[#0A1122]/80 hover:-translate-y-[1px] shadow-lg`
      }`}
      style={{ minHeight: '92px' }}
      >
        {/* Full Card Background Image */}
        <div 
          className={`absolute inset-0 z-0 bg-center bg-cover transition-all duration-500 ${isActive ? 'opacity-70 scale-100' : 'opacity-50 grayscale-[20%] scale-[1.03] group-hover:scale-100 group-hover:opacity-60'}`}
          style={{ backgroundImage: `url(${bgImage})` }}
        />
        
        {/* Global Dark Overlay to ensure readability across the entire card */}
        <div className={`absolute inset-0 z-0 bg-[#030814] ${isActive ? 'opacity-30' : 'opacity-45 group-hover:opacity-35'} transition-opacity duration-300`} />

        {/* Content */}
        <div className="relative z-20 flex flex-col justify-center h-full p-4 w-full">
          
          {/* Top Line: Icon + MicroLabel */}
          <div className="flex items-center gap-2 mb-1.5">
            <Icon size={14} strokeWidth={2.5} className={`transition-colors duration-300 ${isActive ? themeClasses.activeIcon : 'text-slate-400 group-hover:text-slate-300'}`} />
            <p className={`text-[9px] font-bold tracking-widest uppercase opacity-80 transition-colors duration-300 ${isActive ? themeClasses.activeIcon : 'text-slate-400 group-hover:text-slate-300'}`}>
              {microLabel}
            </p>
          </div>

          {/* Main Title */}
          <h3 className={`text-base font-bold tracking-wide transition-colors duration-300 ${isActive ? 'text-white' : 'text-slate-200 group-hover:text-white'}`}>
            {title}
          </h3>

          {/* Bottom Line: Metadata */}
          <p className={`text-[10px] mt-0.5 font-semibold uppercase tracking-wider ${isActive ? 'text-slate-300' : 'text-slate-500 group-hover:text-slate-400'}`}>
            {metadata}
          </p>
          
          {/* Active Indicator Line on the Right */}
          {isActive && (
            <div className={`w-0.5 h-12 ${themeClasses.accentLine} rounded-full absolute right-0 top-1/2 -translate-y-1/2 shadow-[0_0_8px_currentColor] opacity-90`} />
          )}
        </div>
      </div>
    </div>
  );
};

const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="flex h-screen bg-transparent overflow-hidden font-sans text-slate-300">
      
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#030814]/90 backdrop-blur-md lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Operations Rail Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-[300px] border-r border-white/5 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 rounded-none shadow-2xl flex flex-col bg-[#040A19] relative
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* Layer 1: Ambient Warehouse Texture for Sidebar */}
        <div className="absolute inset-0 pointer-events-none z-0 opacity-40 mix-blend-screen bg-cover bg-center grayscale" style={{ backgroundImage: "url('/images/sidebar/overview.png')" }} />
        {/* Layer 2: Deep Navy Overlay */}
        <div className="absolute inset-0 pointer-events-none z-0 bg-[#040A19]/80" />
        {/* Layer 3: Technical Grid */}
        <div className="absolute inset-0 pointer-events-none z-0"
             style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '24px 24px' }} 
        />

        {/* Branding Area - Authentic Logistics Identity */}
        <div className="flex flex-col justify-center h-28 px-7 border-b border-white/5 relative z-10 shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg border border-white/10 bg-[#0A1224] shadow-inner">
                  <OpsLogo />
                </div>
                <h1 className="text-xl leading-none font-sans tracking-tight text-white font-bold">
                  NEXORA
                </h1>
              </div>
              <p className="text-[9px] font-semibold tracking-widest text-slate-400 uppercase">
                Operations & Inventory Management Platform
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4 opacity-80">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]" />
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">SYSTEM ONLINE <span className="text-slate-600 mx-1">•</span> OPS-01</span>
          </div>
        </div>

        {/* Navigation Modules */}
        <nav className="flex-1 px-7 py-8 overflow-y-auto scrollbar-hide relative z-10">
          
          {/* Vertical Operational Timeline */}
          <div className="absolute left-[27px] top-12 bottom-12 w-px bg-white/5 z-0" />

          {/* MAIN */}
          <div className="relative z-10">
            <NavLink to="/" end className="block outline-none">
              {({ isActive }) => (
                <NavCard 
                  to="/" 
                  title="Overview" 
                  microLabel="Command Center"
                  metadata="Live Operations"
                  icon={LayoutDashboard} 
                  bgImage="/images/sidebar/overview.png" 
                  themeColor="indigo" 
                  isActive={isActive} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                />
              )}
            </NavLink>
          </div>

          {/* CRM */}
          {['ADMIN', 'SALES', 'ACCOUNTS'].includes(user.role) && (
          <div className="relative z-10">
            <NavLink to="/customers" className="block outline-none">
              {({ isActive }) => (
                <NavCard 
                  to="/customers" 
                  title="Customers" 
                  microLabel="CRM Network"
                  metadata="Customers & Leads"
                  icon={Users} 
                  bgImage="/images/sidebar/customers.png" 
                  themeColor="cyan" 
                  isActive={isActive} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                />
              )}
            </NavLink>
          </div>
          )}

          {/* OPERATIONS */}
          {['ADMIN', 'SALES', 'WAREHOUSE'].includes(user.role) && (
          <div className="relative z-10">
            <NavLink to="/inventory" className="block outline-none">
              {({ isActive }) => (
                <NavCard 
                  to="/inventory" 
                  title="Inventory" 
                  microLabel="Warehouse Hub"
                  metadata="Stock & Movement"
                  icon={Package} 
                  bgImage="/images/sidebar/inventory.png" 
                  themeColor="emerald" 
                  isActive={isActive} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                />
              )}
            </NavLink>
          </div>
          )}

          {/* SALES */}
          {['ADMIN', 'SALES', 'ACCOUNTS'].includes(user.role) && (
          <div className="relative z-10">
            <NavLink to="/challans" className="block outline-none">
              {({ isActive }) => (
                <NavCard 
                  to="/challans" 
                  title="Challans" 
                  microLabel="Dispatch Control"
                  metadata="Orders & Delivery"
                  icon={FileText} 
                  bgImage="/images/sidebar/challans.png" 
                  themeColor="amber" 
                  isActive={isActive || window.location.pathname.startsWith('/challans')} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                />
              )}
            </NavLink>
          </div>
          )}

          {/* SECURITY */}
          {['ADMIN'].includes(user.role) && (
          <div className="relative z-10">
            <NavLink to="/users" className="block outline-none">
              {({ isActive }) => (
                <NavCard 
                  to="/users" 
                  title="Users & Roles" 
                  microLabel="Access Control"
                  metadata="Users & Permissions"
                  icon={Users} 
                  bgImage="/images/sidebar/security.png" 
                  themeColor="rose" 
                  isActive={isActive} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                />
              )}
            </NavLink>
          </div>
          )}

        </nav>

        {/* User Profile Area */}
        <div className="p-5 border-t border-white/5 bg-[#040A19]/90 relative z-10 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-[#0A1224] text-white font-bold border border-white/10 shadow-inner">
              {(user.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-white truncate tracking-wide">{user.name || 'User'}</p>
              <p className="text-[9px] text-cyan-400 font-bold tracking-widest uppercase truncate">{user.role} OPERATIONS</p>
            </div>
          </div>
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-1.5 opacity-80">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]" />
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ONLINE</span>
            </div>
            <button 
              onClick={logout} 
              className="group flex items-center gap-1.5 text-[10px] tracking-widest font-bold text-slate-500 uppercase transition-colors hover:text-rose-400"
            >
              <span>Sign out</span>
              <LogOut size={12} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area - Transparent to show global background */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-transparent">
        
        {/* Top Header - Glass Panel */}
        <header className="sticky top-0 z-30 flex items-center h-20 px-6 bg-[rgba(8,16,35,0.75)] backdrop-blur-[14px] border-b border-white/5 rounded-none shadow-none shrink-0">
          <button 
            className="mr-4 text-slate-400 hover:text-white lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded" 
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open mobile menu"
          >
            <Menu size={28} aria-hidden="true" />
          </button>
          
          <div className="flex items-center justify-between w-full">
            {/* Global Search */}
            <GlobalSearch />
            
            <div className="flex items-center gap-4 ml-auto">
              <button className="relative p-2 text-slate-400 hover:text-white transition-colors bg-white/5 rounded-full border border-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500" aria-label="Notifications">
                <Bell size={20} aria-hidden="true" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-slate-900 shadow-glow-rose"></span>
              </button>
              
              {['ADMIN', 'SALES'].includes(user.role) && (
                <Button 
                  onClick={() => navigate('/challans/new')} 
                  leftIcon={<Plus size={16} />}
                  className="hidden sm:flex rounded-full px-5 py-2 text-sm shadow-[0_4px_15px_rgba(99,102,241,0.2)] border border-indigo-500/30"
                >
                  Create Challan
                </Button>
              )}
            </div>
          </div>
        </header>
        
        {/* Content Scrollable Area */}
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto scrollbar-hide relative z-10">
          <div className="mx-auto max-w-[1400px]">
            <Outlet />
          </div>
        </div>
      </main>
      
    </div>
  );
};

export default AdminLayout;
