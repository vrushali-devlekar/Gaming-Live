import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, User, Code2, Bell, Shield, LogOut, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SETTINGS_STORAGE_KEY = 'codebattle_developer_settings';

const DEFAULT_SETTINGS = {
  preferredLanguage: 'JavaScript',
  publicProfile: true,
  editorFontSize: '14px',
  tabSize: '2',
  keybindings: 'Standard',
  autoCloseBrackets: true,
  lineNumbers: true,
  duelInviteNotifications: true,
  soundEffects: true
};

function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    // ignore invalid JSON
  }
  return DEFAULT_SETTINGS;
}

export default function SettingsModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { user, isLoggedIn, updateUserProfile, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('profile');
  const [displayName, setDisplayName] = useState('');
  const [settings, setSettings] = useState(loadSavedSettings);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDisplayName(user?.username || user?.name || '');
      setSettings(loadSavedSettings());
      setSavedFeedback(false);
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveChanges = async () => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      // ignore storage errors
    }

    const trimmedName = displayName.trim();
    if (isLoggedIn && user && trimmedName && trimmedName !== user.username) {
      try {
        const res = await fetch('/api/user/set-username', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ username: trimmedName, userId: user._id })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            updateUserProfile(data.user);
          } else {
            updateUserProfile({ ...user, username: trimmedName });
          }
        } else {
          updateUserProfile({ ...user, username: trimmedName });
        }
      } catch (e) {
        updateUserProfile({ ...user, username: trimmedName });
      }
    }

    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 650);
  };

  const handleSignOut = async () => {
    if (logout) await logout();
    onClose();
    navigate('/login');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'editor', label: 'Code Editor', icon: Code2 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'account', label: 'Account', icon: Shield }
  ];

  const ToggleSwitch = ({ checked, onChange, label }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-[#ff6b1a]' : 'bg-zinc-700'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-black transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-1'
        }`}
      />
    </button>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="max-w-2xl w-full rounded-2xl bg-[#0d0d10] border border-white/10 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer"
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[360px]">
          {/* Left Sidebar */}
          <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-white/[0.08] p-3 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#ff6b1a]/15 text-[#ff6b1a] border border-[#ff6b1a]/35'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Right Content Pane */}
          <div className="md:col-span-8 p-6 space-y-5">
            {activeTab === 'profile' && (
              <>
                <div>
                  <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                    Display Name / Username
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full bg-black/50 border border-white/10 focus:border-[#ff6b1a]/55 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                    Preferred Programming Language
                  </label>
                  <select
                    value={settings.preferredLanguage}
                    onChange={(e) => updateSetting('preferredLanguage', e.target.value)}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#ff6b1a]/55 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white cursor-pointer"
                  >
                    {['JavaScript', 'TypeScript', 'Python', 'C++', 'Go', 'Java'].map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <div>
                    <span className="text-xs font-medium text-white block">
                      Public Profile Visibility
                    </span>
                    <span className="text-[11px] text-zinc-500 block">
                      Appear on Global Leaderboard and Online Developers
                    </span>
                  </div>
                  <ToggleSwitch
                    checked={settings.publicProfile}
                    onChange={(val) => updateSetting('publicProfile', val)}
                    label="Toggle public profile visibility"
                  />
                </div>
              </>
            )}

            {activeTab === 'editor' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                      Editor Font Size
                    </label>
                    <select
                      value={settings.editorFontSize}
                      onChange={(e) => updateSetting('editorFontSize', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 focus:border-[#ff6b1a]/55 outline-none rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                    >
                      {['13px', '14px', '16px', '18px'].map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                      Tab Size
                    </label>
                    <select
                      value={settings.tabSize}
                      onChange={(e) => updateSetting('tabSize', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 focus:border-[#ff6b1a]/55 outline-none rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                    >
                      <option value="2">2 spaces</option>
                      <option value="4">4 spaces</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                    Keybindings
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {['Standard', 'Vim'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateSetting('keybindings', mode)}
                        className={`py-2 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                          settings.keybindings === mode
                            ? 'bg-[#ff6b1a]/15 border-[#ff6b1a]/45 text-[#ff6b1a]'
                            : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <div>
                    <span className="text-xs font-medium text-white block">
                      Auto-Close Brackets
                    </span>
                    <span className="text-[11px] text-zinc-500 block">
                      Automatically insert closing quotes and brackets
                    </span>
                  </div>
                  <ToggleSwitch
                    checked={settings.autoCloseBrackets}
                    onChange={(val) => updateSetting('autoCloseBrackets', val)}
                    label="Toggle auto-close brackets"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-medium text-white block">
                      Line Numbers
                    </span>
                    <span className="text-[11px] text-zinc-500 block">
                      Show line numbers in the Arena code editor
                    </span>
                  </div>
                  <ToggleSwitch
                    checked={settings.lineNumbers}
                    onChange={(val) => updateSetting('lineNumbers', val)}
                    label="Toggle line numbers"
                  />
                </div>
              </>
            )}

            {activeTab === 'notifications' && (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-medium text-white block">
                      Duel Invite Notifications
                    </span>
                    <span className="text-[11px] text-zinc-500 block">
                      Notify when a developer sends a 1v1 duel or room invite
                    </span>
                  </div>
                  <ToggleSwitch
                    checked={settings.duelInviteNotifications}
                    onChange={(val) => updateSetting('duelInviteNotifications', val)}
                    label="Toggle duel invite notifications"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/[0.06]">
                  <div>
                    <span className="text-xs font-medium text-white block">
                      Match Countdown &amp; Submission Sound Effects
                    </span>
                    <span className="text-[11px] text-zinc-500 block">
                      Play subtle audio cues on match start and test submission
                    </span>
                  </div>
                  <ToggleSwitch
                    checked={settings.soundEffects}
                    onChange={(val) => updateSetting('soundEffects', val)}
                    label="Toggle match countdown and submission sound effects"
                  />
                </div>
              </>
            )}

            {activeTab === 'account' && (
              <>
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2.5">
                  <div>
                    <span className="text-[11px] font-mono text-zinc-500 uppercase block">
                      Connected Account
                    </span>
                    <span className="text-xs font-medium text-white block mt-0.5">
                      {user?.email || 'Not connected'}
                    </span>
                  </div>

                  {user?.authProvider && (
                    <div>
                      <span className="text-[11px] font-mono text-zinc-500 uppercase block">
                        Auth Provider
                      </span>
                      <span className="text-xs font-mono text-[#ff6b1a] capitalize block mt-0.5">
                        {user.authProvider}
                      </span>
                    </div>
                  )}
                </div>

                {isLoggedIn && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <div className="text-xs text-emerald-400 flex items-center gap-1.5">
            {savedFeedback && (
              <>
                <Check size={14} />
                <span>Settings saved</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveChanges}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#ff6b1a] hover:bg-[#ff5500] text-white transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
