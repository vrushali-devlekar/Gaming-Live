import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Swords, 
  LayoutDashboard, 
  DoorOpen, 
  Radio, 
  BarChart3, 
  Package, 
  Shield, 
  Map, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Zap,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './CommandHeader.css';

export default function CommandHeader({ onOpenSettings }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const currentPath = location.pathname;

  const navItems = [
    { path: '/arena', label: 'Arena', icon: Swords, highlight: true },
    { path: '/lobby', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/rooms', label: 'Custom Rooms', icon: DoorOpen },
    { path: '/stream', label: 'Live Stream', icon: Radio },
    { path: '/analytics', label: 'Telemetry', icon: BarChart3 },
    { path: '/inventory', label: 'Locker', icon: Package },
    { path: '/clan', label: 'Clans', icon: Shield },
    { path: '/theme', label: 'Sectors', icon: Map },
  ];

  const handleLogout = async () => {
    if (logout) await logout();
    navigate('/login');
  };

  const username = user?.username || 'GHOST_OPERATOR';
  const rawRank = user?.rank || 'Conqueror Tier';
  const shortRank = rawRank.replace(/\s*Tier$/i, '');
  const mmr = user?.stats?.mmr || user?.mmr || '3,850';

  return (
    <header className="editorial-app-header">
      <div className="h-16 px-6 max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <Link to="/" className="brand-badge-container whitespace-nowrap shrink-0">
          <span className="header-brand-dot"></span>
          <span className="header-brand-text">
            CODEBATTLE<span className="text-amber-500">.</span>
          </span>
        </Link>

        {/* Center: Compact Desktop Navigation */}
        <nav className="desktop-only flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white/[0.08] text-white border border-white/15'
                    : item.highlight
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25 hover:bg-amber-500/20'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon size={13} className="shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: User Badge + MMR Pill + Settings */}
        <div className="flex items-center gap-3 shrink-0">
          {/* User Profile Pill / Dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="desktop-only inline-flex items-center gap-2 whitespace-nowrap px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-amber-500/40 text-xs font-medium text-zinc-100 transition-all cursor-pointer"
            >
              <img 
                src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`}
                alt="Avatar"
                className="w-5 h-5 rounded-full bg-zinc-900 shrink-0"
              />
              <span className="whitespace-nowrap">{username} • <span className="text-amber-400">{shortRank}</span></span>
              <ChevronDown size={13} className="text-zinc-400 shrink-0" />
            </button>

            {userDropdownOpen && (
              <div className="user-dropdown-menu">
                <div className="dropdown-header">
                  <span className="dropdown-username">{username}</span>
                  <span className="dropdown-rank">{rawRank}</span>
                </div>
                <div className="dropdown-divider" />
                <button onClick={() => { setUserDropdownOpen(false); navigate('/analytics'); }} className="dropdown-item">
                  <BarChart3 size={14} />
                  <span>Player Telemetry</span>
                </button>
                <button onClick={() => { setUserDropdownOpen(false); navigate('/inventory'); }} className="dropdown-item">
                  <Package size={14} />
                  <span>3D Locker & Skins</span>
                </button>
                <button onClick={() => { setUserDropdownOpen(false); if (onOpenSettings) onOpenSettings(); }} className="dropdown-item">
                  <Settings size={14} />
                  <span>Settings</span>
                </button>
                <div className="dropdown-divider" />
                <button onClick={handleLogout} className="dropdown-item text-danger">
                  <LogOut size={14} />
                  <span>Disconnect Session</span>
                </button>
              </div>
            )}
          </div>

          <div className="desktop-only inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-xs font-mono font-semibold text-amber-400">
            <Zap size={12} className="shrink-0" />
            <span>{mmr} MMR</span>
          </div>

          <button 
            onClick={onOpenSettings}
            className="action-icon-btn shrink-0"
            title="Settings"
          >
            <Settings size={15} />
          </button>

          {/* Mobile Menu Toggle Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-toggle mobile-only shrink-0"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer mobile-only">
          <div className="mobile-drawer-inner">
            <div className="mobile-operator-info">
              <img 
                src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`}
                alt="Avatar"
                className="w-8 h-8 rounded-full border border-lime"
              />
              <div>
                <span className="font-display text-sm text-white font-bold block">{username}</span>
                <span className="font-mono text-[11px] text-amber-400">{rawRank} • {mmr} MMR</span>
              </div>
            </div>

            <div className="mobile-nav-list">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(item.path);
                    }}
                    className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mobile-drawer-footer">
              <button 
                onClick={() => { setMobileMenuOpen(false); if (onOpenSettings) onOpenSettings(); }}
                className="mobile-footer-btn"
              >
                <Settings size={15} />
                <span>Settings</span>
              </button>
              <button 
                onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                className="mobile-footer-btn danger"
              >
                <LogOut size={15} />
                <span>Disconnect</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
