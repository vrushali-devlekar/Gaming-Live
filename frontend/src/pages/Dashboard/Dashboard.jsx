import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  Swords,
  DoorOpen,
  Code2,
  Users,
  History,
  Copy,
  Check,
  X,
  ArrowRight,
  Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';

const API_BASE = '';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);

  // Real data states
  const [challenges, setChallenges] = useState([]);
  const [loadingChallenges, setLoadingChallenges] = useState(true);
  const [onlineDevelopers, setOnlineDevelopers] = useState([]);
  const [recentMatches, setRecentMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);

  // Room modal state
  const [joinCode, setJoinCode] = useState('');
  const [createdRoomCode, setCreatedRoomCode] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const currentUsername = user?.username || user?.name || user?.email?.split('@')[0] || '';

  // 1. Fetch real challenges from backend
  useEffect(() => {
    let active = true;
    const fetchChallenges = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/problems/all`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.success && Array.isArray(data.problems)) {
            setChallenges(data.problems);
          }
        }
      } catch (err) {
        // Backend unreachable; keep empty state
      } finally {
        if (active) setLoadingChallenges(false);
      }
    };
    fetchChallenges();
    return () => { active = false; };
  }, []);

  // 2. Fetch real user match history from backend
  useEffect(() => {
    let active = true;
    const fetchMatches = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/user/matches`, {
          credentials: 'include'
        });
        if (res.ok) {
          const data = await res.json();
          if (active && data.success && Array.isArray(data.matches)) {
            setRecentMatches(data.matches);
          }
        }
      } catch (err) {
        // Backend unreachable; keep empty state
      } finally {
        if (active) setLoadingMatches(false);
      }
    };
    fetchMatches();
    return () => { active = false; };
  }, []);

  // 3. Connect to live presence socket
  useEffect(() => {
    if (!currentUsername) return;
    let socket;
    try {
      socket = io(`${API_BASE}/battle`, {
        withCredentials: true,
        transports: ['websocket', 'polling']
      });

      socket.on('connect', () => {
        socket.emit('lobby:presence', {
          userId: user?._id || socket.id,
          username: currentUsername,
          avatar: user?.avatar
        });
      });

      socket.on('lobby:online_users', (payload) => {
        if (payload && Array.isArray(payload.users)) {
          const others = payload.users.filter(
            (u) => u.username !== currentUsername && u.socketId !== socket.id
          );
          setOnlineDevelopers(others);
        }
      });
    } catch (err) {
      // Socket connection failed; keep empty state
    }

    return () => {
      if (socket) socket.disconnect();
    };
  }, [currentUsername, user?._id, user?.avatar]);

  const handleQuickMatch = () => {
    navigate('/arena?mode=quick');
  };

  const handleCreateRoomCode = () => {
    const code = `CB-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    setCreatedRoomCode(code);
  };

  const handleCopyInviteLink = () => {
    if (!createdRoomCode) return;
    const link = `${window.location.origin}/arena?roomId=${createdRoomCode}`;
    navigator.clipboard.writeText(link);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleJoinRoomSubmit = (e) => {
    e.preventDefault();
    const trimmed = joinCode.trim();
    if (!trimmed) return;
    setIsRoomModalOpen(false);
    navigate(`/arena?roomId=${encodeURIComponent(trimmed)}`);
  };

  const getDifficultyBadgeClass = (diff) => {
    const d = (diff || '').toLowerCase();
    if (d === 'easy') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
    if (d === 'hard') return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
    return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
  };

  return (
    <div className="flex-1 bg-[#050507] text-zinc-100 flex flex-col">
      <main className="w-full max-w-6xl mx-auto px-6 py-8 flex flex-col gap-6">
        {/* ================= ZONE 1: PRIMARY ACTION HERO CARD ================= */}
        <section className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 60% 70% at 85% 20%, rgba(245, 158, 11, 0.12), transparent 70%)'
            }}
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-xl">
              <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2">
                Coding Arena
              </h1>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Start an instant 1v1 algorithmic duel or create a private room with a shareable invite link.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                onClick={handleQuickMatch}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all cursor-pointer bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/20 hover:brightness-110"
              >
                <Swords size={16} className="shrink-0" />
                <span>Quick 1v1 Match</span>
              </button>

              <button
                onClick={() => {
                  setCreatedRoomCode('');
                  setJoinCode('');
                  setIsRoomModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition-all cursor-pointer bg-white/[0.04] border border-white/10 text-zinc-100 hover:border-amber-500/40 hover:bg-white/[0.07]"
              >
                <DoorOpen size={16} className="text-amber-400 shrink-0" />
                <span>Create / Join Room</span>
              </button>
            </div>
          </div>
        </section>

        {/* ================= ZONE 2: 2-COLUMN WORKSPACE ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT (7 cols): Select a Challenge */}
          <div className="lg:col-span-7 bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Code2 size={17} className="text-amber-400 shrink-0" />
                <h2 className="text-sm font-semibold text-white tracking-wide uppercase">
                  Select a Challenge
                </h2>
              </div>
              <span className="font-mono text-xs text-zinc-400">
                {challenges.length} available
              </span>
            </div>

            {loadingChallenges ? (
              <div className="py-12 text-center text-xs font-mono text-zinc-500">
                Loading challenges...
              </div>
            ) : challenges.length === 0 ? (
              <div className="py-12 px-4 text-center rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <p className="text-sm text-zinc-300 font-medium mb-1">
                  No challenges available
                </p>
                <p className="text-xs text-zinc-500">
                  Connect the backend database or seed problems to browse challenges here.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {challenges.map((problem) => (
                  <div
                    key={problem._id || problem.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-amber-500/35 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap mb-1">
                        <h3 className="text-sm font-semibold text-white truncate">
                          {problem.title}
                        </h3>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getDifficultyBadgeClass(
                            problem.difficulty
                          )}`}
                        >
                          {problem.difficulty || 'Medium'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {['JS', 'Python', 'C++'].map((lang) => (
                          <span
                            key={lang}
                            className="font-mono text-[10px] text-zinc-400 bg-white/[0.04] border border-white/[0.06] px-1.5 py-0.5 rounded"
                          >
                            {lang}
                          </span>
                        ))}
                        {Array.isArray(problem.tags) && problem.tags.length > 0 && (
                          <span className="text-[11px] text-zinc-500 ml-1 truncate">
                            {problem.tags.slice(0, 2).join(' • ')}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/arena?problemId=${problem._id || problem.id}`)}
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500 hover:text-black text-xs font-semibold transition-all cursor-pointer"
                    >
                      <span>Start</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT (5 cols): Online Developers & Your Recent Matches */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Online Developers */}
            <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Users size={17} className="text-amber-400 shrink-0" />
                  <h2 className="text-sm font-semibold text-white tracking-wide uppercase">
                    Online Developers
                  </h2>
                </div>
                <span className="font-mono text-xs text-zinc-400">
                  {onlineDevelopers.length} online
                </span>
              </div>

              {onlineDevelopers.length === 0 ? (
                <div className="py-6 px-4 text-center rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <p className="text-xs text-zinc-400">
                    No other developers online right now
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto custom-scrollbar">
                  {onlineDevelopers.map((dev) => (
                    <div
                      key={dev.socketId || dev.userId}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <img
                          src={dev.avatar}
                          alt={dev.username}
                          className="w-7 h-7 rounded-full bg-zinc-900 border border-white/10 shrink-0"
                        />
                        <span className="text-xs font-semibold text-white truncate">
                          {dev.username}
                        </span>
                      </div>
                      <button
                        onClick={() =>
                          navigate(`/arena?target=${encodeURIComponent(dev.username)}`)
                        }
                        className="shrink-0 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500 hover:text-black transition-all cursor-pointer"
                      >
                        Challenge
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Your Recent Matches */}
            <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <History size={17} className="text-amber-400 shrink-0" />
                  <h2 className="text-sm font-semibold text-white tracking-wide uppercase">
                    Your Recent Matches
                  </h2>
                </div>
              </div>

              {loadingMatches ? (
                <div className="py-6 text-center text-xs font-mono text-zinc-500">
                  Loading match history...
                </div>
              ) : recentMatches.length === 0 ? (
                <div className="py-6 px-4 text-center rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    No recent matches yet — start a 1v1 duel or create a room to record your first match
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 max-h-64 overflow-y-auto custom-scrollbar">
                  {recentMatches.map((match) => {
                    const isWinner =
                      user?._id &&
                      match.winnerId &&
                      String(match.winnerId) === String(user._id);
                    const problemTitle = match.problemId?.title || 'Algorithmic Duel';
                    return (
                      <div
                        key={match._id}
                        className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.06]"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold text-white truncate">
                            {problemTitle}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                              isWinner
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-zinc-800 text-zinc-300'
                            }`}
                          >
                            {match.status === 'COMPLETED'
                              ? isWinner
                                ? 'WIN'
                                : 'COMPLETED'
                              : match.status || 'RECORDED'}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-zinc-500">
                          {match.mode || '1v1'} •{' '}
                          {match.createdAt
                            ? new Date(match.createdAt).toLocaleDateString()
                            : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ================= CREATE / JOIN ROOM MODAL ================= */}
      {isRoomModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsRoomModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#0B0C10] border border-white/10 rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-white">Create or Join a Room</h3>
              <button
                onClick={() => setIsRoomModalOpen(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Create Private Room */}
            <div className="mb-6 pb-6 border-b border-white/[0.08]">
              <p className="text-xs text-zinc-400 mb-3">
                Generate a private room code and share the invite link with a friend.
              </p>

              {!createdRoomCode ? (
                <button
                  onClick={handleCreateRoomCode}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-xs uppercase tracking-wider cursor-pointer hover:brightness-110 transition-all"
                >
                  <Plus size={15} />
                  <span>Create Private Room</span>
                </button>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={`${window.location.origin}/arena?roomId=${createdRoomCode}`}
                      className="flex-1 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-zinc-200"
                    />
                    <button
                      onClick={handleCopyInviteLink}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                    >
                      {isCopied ? <Check size={14} className="text-amber-400" /> : <Copy size={14} />}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setIsRoomModalOpen(false);
                      navigate(`/arena?roomId=${createdRoomCode}`);
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-500 text-black font-bold text-xs uppercase tracking-wider cursor-pointer hover:brightness-110"
                  >
                    Enter Room ({createdRoomCode})
                  </button>
                </div>
              )}
            </div>

            {/* Join Existing Room */}
            <form onSubmit={handleJoinRoomSubmit}>
              <label className="text-xs font-medium text-zinc-300 block mb-2">
                Have a room code? Paste it below:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. CB-8X92A"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  className="flex-1 bg-black/50 border border-white/10 focus:border-amber-500/50 outline-none rounded-lg px-3 py-2 text-xs font-mono text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-white/[0.06] border border-white/15 hover:border-amber-500/40 text-xs font-semibold text-white cursor-pointer"
                >
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
