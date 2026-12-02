import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Settings, 
  Crosshair, 
  Swords, 
  Activity, 
  Clock, 
  ShieldCheck, 
  Terminal, 
  ChevronDown, 
  LogOut, 
  BarChart2, 
  UserPlus,
  Copy, 
  Check, 
  X, 
  Flame,
  Trophy,
  Zap,
  Target,
  Code2,
  ChevronRight,
  TrendingUp,
  Award,
  Users,
  Radio,
  DoorOpen
} from 'lucide-react';
import CommandHeader from '../../components/CommandHeader/CommandHeader';
import SettingsModal from '../../components/SettingsModal/SettingsModal';
import JoinMatchModal from '../../components/JoinMatchModal/JoinMatchModal';
import { themeService } from '../../services/themeService';
import { audioService } from '../../services/audioService';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  // Invite modal states
  const [isCopied, setIsCopied] = useState(false);
  const [inviteTarget, setInviteTarget] = useState('');
  const [inviteSent, setInviteSent] = useState(false);

  const currentTrack = {
    title: "CYBER ARENA TELEMETRY // CYBER SYNTH (PORT 3001)",
    duration: "2:45"
  };

  // Recommended Challenges list
  const recommendedChallenges = [
    { id: 'firewall-bypass', title: 'Perimeter Firewall Traversal', diff: 'Medium', reward: '+85 MMR', cat: 'Graph BFS' },
    { id: 'quantum-lru', title: 'Quantum LRU Cache Buffer', diff: 'Hard', reward: '+140 MMR', cat: 'Data Structure' },
    { id: 'subnet-sync', title: 'Subnet Packet Delay Time', diff: 'Medium', reward: '+90 MMR', cat: 'Dijkstra' }
  ];

  // Recent Match History
  const recentMatches = [
    { id: 1, vs: 'NEO_GHOST', result: 'VICTORY', mmr: '+45', problem: 'Two Sum Perimeter', time: '12m ago', speed: '0.04ms' },
    { id: 2, vs: 'VEX_HUNTER', result: 'VICTORY', mmr: '+40', problem: 'Valid Sockets Sequence', time: '1h ago', speed: '0.08ms' },
    { id: 3, vs: 'CYBER_REAPER', result: 'DEFEAT', mmr: '-20', problem: 'Subnet Delay Time', time: '4h ago', speed: '1.42ms' },
    { id: 4, vs: 'BYTE_MUMMY', result: 'VICTORY', mmr: '+50', problem: 'Trapping Water Grid', time: '1d ago', speed: '0.06ms' }
  ];

  // Active Challengers Board
  const challengersList = [
    { name: "NEO_GHOST", rank: "ACE 5★", mmr: "3,920", winRate: "78%", avatar: "NG" },
    { name: "VEX_HUNTER", rank: "CONQUEROR", mmr: "4,150", winRate: "84%", avatar: "VH" },
    { name: "CYBER_REAPER", rank: "ACE", mmr: "3,680", winRate: "71%", avatar: "CR" },
    { name: "BYTE_MUMMY", rank: "CROWN I", mmr: "3,410", winRate: "65%", avatar: "BM" },
    { name: "KODER_SAGE", rank: "CONQUEROR", mmr: "4,020", winRate: "82%", avatar: "KS" }
  ];

  const handleChallengePlayer = (playerName) => {
    try { audioService.playBeep(950, 0.06, 'triangle'); } catch (e) {}
    navigate(`/arena?target=${encodeURIComponent(playerName)}`);
  };

  const handleCopyRoomLink = () => {
    try { audioService.playBeep(900, 0.04, 'sine'); } catch (e) {}
    const link = `https://codebattle.io/room/ROOM-8921`;
    navigator.clipboard.writeText(link);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleSendDispatch = (e) => {
    e.preventDefault();
    if (!inviteTarget.trim()) return;
    try { audioService.playBeep(950, 0.06, 'triangle'); } catch (e) {}
    setInviteSent(true);
    setTimeout(() => {
      setInviteSent(false);
      setInviteTarget('');
      setIsInviteModalOpen(false);
    }, 1800);
  };

  const username = user?.username || 'GHOST_OPERATOR';
  const rank = user?.rank || 'CONQUEROR TIER';
  const mmr = user?.stats?.mmr || '3,850';
  const winRate = user?.stats?.winRate || '82%';
  const streak = user?.stats?.streak || '7 WIN STREAK';

  return (
    <div className="cyber-dashboard-viewport">
      {/* Shared Command Header Navigation */}
      <CommandHeader onOpenSettings={() => setIsSettingsOpen(true)} />

      {/* Main Dashboard Layout Grid */}
      <main className="w-full max-w-[1440px] mx-auto px-6 py-6 flex flex-col gap-6">
        
        {/* ================= TOP STATS OVERVIEW CARDS ================= */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Rank & Division */}
          <div className="bg-[#0B0C10] border border-white/[0.08] hover:border-amber-500/35 rounded-2xl p-5 flex items-center gap-4 transition-colors">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
              <Trophy size={18} />
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase block">SEASON TIER</span>
              <span className="font-display text-lg font-extrabold text-amber-400 leading-tight block truncate">{rank}</span>
              <span className="text-xs text-zinc-400 block">Top 1.2% Globally</span>
            </div>
          </div>

          {/* Card 2: Rating MMR */}
          <div className="bg-[#0B0C10] border border-white/[0.08] hover:border-amber-500/35 rounded-2xl p-5 flex items-center gap-4 transition-colors">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
              <Zap size={18} />
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase block">RATING TELEMETRY</span>
              <span className="font-display text-lg font-extrabold text-white leading-tight block truncate">{mmr} MMR</span>
              <span className="text-xs text-zinc-400 block">+120 MMR This Week</span>
            </div>
          </div>

          {/* Card 3: Win Rate & Streak */}
          <div className="bg-[#0B0C10] border border-white/[0.08] hover:border-amber-500/35 rounded-2xl p-5 flex items-center gap-4 transition-colors">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
              <TrendingUp size={18} />
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase block">WIN RATE &amp; STREAK</span>
              <span className="font-display text-lg font-extrabold text-amber-400 leading-tight block truncate">{winRate} <span className="font-sans text-xs font-semibold text-zinc-300">({streak})</span></span>
              <span className="text-xs text-zinc-400 block">48 Battles Completed</span>
            </div>
          </div>

          {/* Card 4: Clan Affiliation */}
          <div className="bg-[#0B0C10] border border-white/[0.08] hover:border-amber-500/35 rounded-2xl p-5 flex items-center gap-4 transition-colors">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
              <Users size={18} />
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase block">TACTICAL SQUAD</span>
              <span className="font-display text-lg font-extrabold text-white leading-tight block truncate">TASK FORCE 141</span>
              <span className="text-xs text-zinc-400 block">Rank #01 Asia-South</span>
            </div>
          </div>
        </section>

        {/* ================= 3-COLUMN WORKSPACE ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT 3 COLS: Quick Match Launch & Active Challengers */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            
            {/* Quick Match Launch Panel */}
            <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Swords size={16} className="text-amber-400 shrink-0" />
                  <h3 className="text-sm font-semibold tracking-wide text-white uppercase truncate">DUEL DEPLOYMENT</h3>
                </div>
                <span className="shrink-0 font-mono text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-md">QUEUES OPEN</span>
              </div>

              <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
                Launch an instant 1v1 algorithmic duel or dispatch custom room invites to rival coders.
              </p>

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => navigate('/arena')}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all cursor-pointer bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/20 hover:brightness-110"
                >
                  <Swords size={15} className="shrink-0" />
                  <span>START 1V1 DUEL ARENA</span>
                </button>

                <button
                  onClick={() => navigate('/rooms')}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition-all cursor-pointer bg-white/[0.04] border border-white/10 text-zinc-100 hover:border-amber-500/40 hover:bg-white/[0.07]"
                >
                  <DoorOpen size={15} className="text-amber-400 shrink-0" />
                  <span>CUSTOM ROOM LOBBY</span>
                </button>

                <button
                  onClick={() => setIsInviteModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition-all cursor-pointer bg-transparent border border-white/10 text-zinc-300 hover:text-white hover:border-white/25"
                >
                  <UserPlus size={15} className="shrink-0" />
                  <span>Dispatch Target Invite</span>
                </button>
              </div>
            </div>

            {/* Active Challengers Roster */}
            <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <Crosshair size={16} className="text-amber-400 shrink-0" />
                  <h3 className="text-sm font-semibold tracking-wide text-white uppercase truncate">ACTIVE CHALLENGERS</h3>
                </div>
                <span className="text-[11px] font-mono text-zinc-400 shrink-0">5 ONLINE</span>
              </div>

              <div className="flex flex-col gap-2.5 overflow-y-auto custom-scrollbar flex-1">
                {challengersList.map((coder, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] hover:border-amber-500/35 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">
                        {coder.avatar}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-semibold text-white block truncate">{coder.name}</span>
                        <span className="truncate text-xs text-zinc-400 block">{coder.rank} • {coder.mmr} MMR ({coder.winRate} WR)</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleChallengePlayer(coder.name)}
                      className="shrink-0 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500 hover:text-black transition-all cursor-pointer"
                    >
                      ENGAGE
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* CENTER 6 COLS: Tactical Operations Dossier & Recommended Battles */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            
            {/* Operational Briefing Hero Banner */}
            <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5 operational-hero-banner relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono text-xs text-amber-400 font-semibold tracking-widest flex items-center gap-1.5">
                  <Activity size={14} className="animate-pulse shrink-0" />
                  SECTOR PROTOCOL // KRONOS 04
                </span>
                <span className="text-[11px] font-mono text-zinc-400 shrink-0">SEASON 4 ACTIVE</span>
              </div>

              <h2 className="font-display text-2xl font-extrabold text-white uppercase tracking-tight mb-2.5">
                HIGH-IMPACT ALGORITHMIC COMPETITION
              </h2>

              <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl mb-5">
                Compete against rival engineers in sandboxed runtime challenges. Secure test cases with linear O(N) complexity to deal critical zone recoil damage.
              </p>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="info-chip">
                  <Clock size={13} className="text-amber-400" />
                  <span>15:00 MAX RUNTIME</span>
                </div>
                <div className="info-chip">
                  <ShieldCheck size={13} className="text-amber-400" />
                  <span>AES-256 SECURED</span>
                </div>
                <div className="info-chip">
                  <Code2 size={13} className="text-amber-400" />
                  <span>JS / PY / C++</span>
                </div>
              </div>
            </div>

            {/* Recommended Battle Missions */}
            <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <Target size={16} className="text-amber-400 shrink-0" />
                  <h3 className="text-sm font-semibold tracking-wide text-white uppercase truncate">RECOMMENDED BATTLE MISSIONS</h3>
                </div>
                <button onClick={() => navigate('/theme')} className="text-xs text-amber-400 font-medium hover:underline flex items-center gap-1 shrink-0 cursor-pointer">
                  <span>Explore Sectors</span>
                  <ChevronRight size={13} />
                </button>
              </div>

              <div className="flex flex-col gap-3 flex-1 justify-between">
                {recommendedChallenges.map((mission) => (
                  <div key={mission.id} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-amber-500/35 transition-colors flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-white truncate">{mission.title}</h4>
                      <span className="font-mono text-xs text-zinc-400">{mission.cat} • {mission.diff}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs font-semibold text-amber-400">{mission.reward}</span>
                      <button
                        onClick={() => navigate(`/arena?problemId=${mission.id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500 hover:text-black text-xs font-semibold transition-all cursor-pointer"
                      >
                        <Swords size={13} />
                        <span>Battle</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT 3 COLS: Recent Match History & Ambient Audio */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            
            {/* Recent Match History */}
            <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <BarChart2 size={16} className="text-amber-400 shrink-0" />
                  <h3 className="text-sm font-semibold tracking-wide text-white uppercase truncate">RECENT MATCH HISTORY</h3>
                </div>
                <button onClick={() => navigate('/analytics')} className="text-xs text-zinc-400 hover:text-white shrink-0 cursor-pointer">
                  View All
                </button>
              </div>

              <div className="flex flex-col gap-2.5 overflow-y-auto custom-scrollbar flex-1">
                {recentMatches.map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.06]">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-white truncate">vs @{m.vs}</span>
                      <span className={`match-result-pill shrink-0 ${m.result.toLowerCase()}`}>
                        {m.result} ({m.mmr})
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-400">
                      <span className="truncate">{m.problem}</span>
                      <span className="shrink-0">{m.speed} • {m.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ambient War-Room Audio Strip */}
            <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="equalizer-indicator shrink-0">
                    <span className={`eq-bar ${isPlayingMusic && !isMuted ? 'active' : ''}`} />
                    <span className={`eq-bar ${isPlayingMusic && !isMuted ? 'active' : ''}`} style={{ animationDelay: '0.2s' }} />
                    <span className={`eq-bar ${isPlayingMusic && !isMuted ? 'active' : ''}`} style={{ animationDelay: '0.4s' }} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-white block truncate">
                      {currentTrack.title}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400 block">TACTICAL AUDIO STREAM</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button 
                    onClick={() => setIsMuted(!isMuted)} 
                    className="audio-action-btn"
                    title={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  </button>
                  
                  <button 
                    onClick={() => setIsPlayingMusic(!isPlayingMusic)} 
                    className="audio-action-btn"
                    title={isPlayingMusic ? "Pause" : "Play"}
                  >
                    {isPlayingMusic ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                </div>
              </div>
            </div>

          </div>

        </section>

      </main>

      {/* TACTICAL MATCH DISPATCH MODAL */}
      {isInviteModalOpen && (
        <div className="modal-backdrop-overlay" onClick={() => setIsInviteModalOpen(false)}>
          <div className="tactical-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div className="flex items-center gap-2">
                <UserPlus size={18} className="text-lime" />
                <h3 className="modal-title">DISPATCH MATCH CHALLENGE</h3>
              </div>
              <button onClick={() => setIsInviteModalOpen(false)} className="modal-close-btn">
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col gap-4 mt-3">
              <div>
                <label className="text-xs font-mono text-muted uppercase block mb-1.5">Direct Arena Room Link:</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value="https://codebattle.io/room/ROOM-8921" 
                    className="input-cyber-search flex-1"
                  />
                  <button 
                    onClick={handleCopyRoomLink}
                    className="btn-cyber-primary"
                  >
                    {isCopied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{isCopied ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSendDispatch}>
                <label className="text-xs font-mono text-muted uppercase block mb-1.5">Target GitHub Handle / Callsign:</label>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="e.g. @octocat or NEO_GHOST"
                    value={inviteTarget}
                    onChange={(e) => setInviteTarget(e.target.value)}
                    className="input-cyber-search flex-1"
                  />
                  <button 
                    type="submit"
                    className="btn-cyber-primary"
                  >
                    <span>{inviteSent ? 'SENT!' : 'DISPATCH'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />

      <JoinMatchModal 
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />
    </div>
  );
}
