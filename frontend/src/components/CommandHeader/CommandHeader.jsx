import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  Trophy,
  DoorOpen,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './CommandHeader.css';

export default function CommandHeader({ onOpenSettings }) {
  const navigate = useNavigate();
  const { user, isLoggedIn, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navItems = [
    { path: '/lobby', label: 'Lobby', icon: LayoutDashboard },
    { path: '/challenges', label: 'Challenges', icon: Code2 },
    { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { path: '/rooms', label: 'Live Rooms', icon: DoorOpen },
  ];

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    if (logout) await logout();
    navigate('/login');
  };

  const displayName = user?.username || user?.name || user?.email?.split('@')[0] || null;
  const userAvatar = user?.avatar || (displayName ? `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(displayName)}` : null);
  const userXp = user?.stats?.exp;

  return (
    <header className="editorial-app-header">
      <div className="h-16 px-6 max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* Left: CodeBattle Brand Logo */}
        <Link to="/" className="brand-badge-container whitespace-nowrap shrink-0">
          <div className="header-brand-icon">
            <Code2 size={17} />
          </div>
          <span className="header-brand-text">CodeBattle</span>
        </Link>

        {/* Center: 4 Working Navigation Items */}
        <nav className="desktop-only flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
                    isActive
                      ? 'bg-[#ff6b1a]/15 text-[#ff6b1a] border border-[#ff6b1a]/35'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`
                }
              >
                <Icon size={13} className="shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Authenticated User Profile + Settings */}
        <div className="flex items-center gap-3 shrink-0">
          {isLoggedIn && displayName ? (
            <div className="relative shrink-0">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="desktop-only inline-flex items-center gap-2 whitespace-nowrap px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-amber-500/40 text-xs font-medium text-zinc-100 transition-all cursor-pointer"
              >
                {userAvatar && (
                  <img
                    src={userAvatar}
                    alt={displayName}
                    className="w-5 h-5 rounded-full bg-zinc-900 shrink-0"
                  />
                )}
                <span className="whitespace-nowrap">{displayName}</span>
                {typeof userXp === 'number' && (
                  <span className="text-[11px] font-mono text-[#ff6b1a] whitespace-nowrap">
                    {userXp.toLocaleString()} XP
                  </span>
                )}
                <ChevronDown size={13} className="text-zinc-400 shrink-0" />
              </button>

              {userDropdownOpen && (
                <div className="user-dropdown-menu">
                  <div className="dropdown-header">
                    <span className="dropdown-username">{displayName}</span>
                    {user?.email && <span className="dropdown-rank truncate">{user.email}</span>}
                  </div>
                  <div className="dropdown-divider" />
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      navigate('/analytics');
                    }}
                    className="dropdown-item"
                  >
                    <BarChart3 size={14} />
                    <span>Match Telemetry</span>
                  </button>
                  {onOpenSettings && (
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenSettings();
                      }}
                      className="dropdown-item"
                    >
                      <Settings size={14} />
                      <span>Settings</span>
                    </button>
                  )}
                  <div className="dropdown-divider" />
                  <button onClick={handleLogout} className="dropdown-item text-danger">
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="desktop-only whitespace-nowrap px-3.5 py-1.5 rounded-full bg-white text-[#040406] text-xs font-bold hover:bg-[#ff6b1a] hover:text-white transition-all"
            >
              Sign In
            </Link>
          )}

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="action-icon-btn shrink-0"
              title="Settings"
            >
              <Settings size={15} />
            </button>
          )}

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
            {isLoggedIn && displayName && (
              <div className="mobile-operator-info">
                {userAvatar && (
                  <img
                    src={userAvatar}
                    alt={displayName}
                    className="w-8 h-8 rounded-full border border-amber-500/40"
                  />
                )}
                <div>
                  <span className="text-sm text-white font-semibold block">{displayName}</span>
                  {user?.email && <span className="font-mono text-[11px] text-zinc-400">{user.email}</span>}
                </div>
              </div>
            )}

            <div className="mobile-nav-list">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `mobile-nav-item ${isActive ? 'active' : ''}`
                    }
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>

            <div className="mobile-drawer-footer">
              {onOpenSettings && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSettings();
                  }}
                  className="mobile-footer-btn"
                >
                  <Settings size={15} />
                  <span>Settings</span>
                </button>
              )}
              {isLoggedIn ? (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="mobile-footer-btn danger"
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mobile-footer-btn"
                >
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
