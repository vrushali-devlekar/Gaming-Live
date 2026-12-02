import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  Plus,
  DoorOpen,
  Copy,
  Check,
  ArrowRight,
  Users,
  Code2,
  Lock,
  Globe,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function RoomLobby() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const socketRef = useRef(null);

  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [challenges, setChallenges] = useState([]);

  // Join by code inline input
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedRoomId, setCopiedRoomId] = useState(null);

  // Create Room Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('Any');
  const [isPrivate, setIsPrivate] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const currentUsername = user?.username || user?.name || user?.email?.split('@')[0] || 'Developer';

  // Fetch initial rooms + challenges, and subscribe to live Socket.IO room updates
  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      try {
        const [roomsRes, problemsRes] = await Promise.all([
          fetch('/api/rooms').catch(() => null),
          fetch('/api/problems/all').catch(() => null)
        ]);

        if (active && roomsRes && roomsRes.ok) {
          const rData = await roomsRes.json();
          if (rData.success && Array.isArray(rData.rooms)) {
            setRooms(rData.rooms);
          }
        }

        if (active && problemsRes && problemsRes.ok) {
          const pData = await problemsRes.json();
          if (pData.success && Array.isArray(pData.problems)) {
            setChallenges(pData.problems);
            if (pData.problems.length > 0) {
              setSelectedProblemId(String(pData.problems[0]._id || pData.problems[0].id));
            }
          }
        }
      } finally {
        if (active) setLoadingRooms(false);
      }
    };

    loadInitial();

    const socket = io('/battle', {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('rooms:get');
    });

    socket.on('rooms:list', (payload) => {
      if (active && payload && Array.isArray(payload.rooms)) {
        setRooms(payload.rooms);
      }
    });

    socket.on('room:created', (payload) => {
      if (!active || !payload?.room) return;
      setRooms((prev) => {
        if (prev.some((r) => r.roomId === payload.room.roomId)) return prev;
        return [payload.room, ...prev];
      });
    });

    socket.on('room:updated', (payload) => {
      if (!active || !payload?.room) return;
      setRooms((prev) =>
        prev.map((r) => (r.roomId === payload.room.roomId ? payload.room : r))
      );
    });

    socket.on('room:closed', (payload) => {
      if (!active || !payload?.roomId) return;
      setRooms((prev) => prev.filter((r) => r.roomId !== payload.roomId));
    });

    socket.on('rooms:created_ack', (payload) => {
      if (active && payload?.room) {
        setCreatedRoom(payload.room);
      }
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const handleJoinByCode = (e) => {
    e.preventDefault();
    const code = joinCodeInput.trim();
    if (!code) return;
    navigate(`/arena/${encodeURIComponent(code)}`);
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedRoomId(code);
    setTimeout(() => setCopiedRoomId(null), 1800);
  };

  const handleCreateRoomSubmit = (e) => {
    e.preventDefault();
    const chosenProblem = challenges.find(
      (c) => String(c._id || c.id) === String(selectedProblemId)
    );
    const roomId = `CB-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const payload = {
      roomId,
      name: roomName.trim() || `${chosenProblem?.title || '1v1 Coding'} Room`,
      problemId: chosenProblem?._id || chosenProblem?.id || null,
      challengeTitle: chosenProblem?.title || 'Algorithmic Duel',
      difficulty: chosenProblem?.difficulty || 'Medium',
      language: selectedLanguage,
      isPrivate,
      hostUsername: currentUsername,
      hostUserId: user?._id || null
    };

    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('rooms:create', payload);
    }

    // Also set created room immediately so user gets shareable code/link even if socket ack is slow
    setCreatedRoom({
      roomId,
      code: roomId,
      name: payload.name,
      challengeTitle: payload.challengeTitle,
      difficulty: payload.difficulty,
      language: payload.language,
      isPrivate: payload.isPrivate,
      hostUsername: currentUsername,
      playerCount: 1,
      maxPlayers: 2
    });
  };

  const handleCopyInviteLink = () => {
    if (!createdRoom) return;
    const link = `${window.location.origin}/arena/${createdRoom.code}`;
    navigator.clipboard.writeText(link);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const getDifficultyBadgeClass = (diff) => {
    const d = (diff || '').toLowerCase();
    if (d === 'easy') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
    if (d === 'hard') return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
    return 'bg-[#ff6b1a]/10 text-[#ff6b1a] border-[#ff6b1a]/30';
  };

  return (
    <main className="w-full max-w-6xl mx-auto px-6 py-8 flex flex-col gap-6">
      {/* Top Action Header */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 flex-wrap">
          <h1 className="font-sans text-3xl font-extrabold text-white tracking-tight">
            Live Coding Rooms
          </h1>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0d0d10] border border-white/[0.08] text-xs font-mono text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{rooms.length} Active Rooms</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Join by Code Input + Button */}
          <form onSubmit={handleJoinByCode} className="flex items-center gap-2">
            <input
              type="text"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value)}
              placeholder="Enter room code..."
              className="bg-[#0d0d10] border border-white/[0.08] focus:border-[#ff6b1a]/50 outline-none rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder:text-zinc-500 w-44"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#ff6b1a]/45 text-xs font-semibold text-white transition-all cursor-pointer"
            >
              Join
            </button>
          </form>

          {/* Create Room Button */}
          <button
            onClick={() => {
              setCreatedRoom(null);
              setRoomName('');
              setIsCreateModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ff7a29] to-[#ff5500] hover:brightness-110 text-white font-semibold text-sm transition-all cursor-pointer"
          >
            <Plus size={16} />
            <span>Create Room</span>
          </button>
        </div>
      </section>

      {/* Live Rooms List / Empty State */}
      <section className="flex flex-col gap-3">
        {loadingRooms ? (
          <div className="bg-[#0d0d10] border border-white/[0.08] rounded-2xl p-6 flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-white/[0.03] animate-pulse" />
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="bg-[#0d0d10] border border-white/[0.08] rounded-2xl py-16 px-6 text-center">
            <DoorOpen size={30} className="mx-auto text-zinc-600 mb-3" />
            <p className="text-sm text-zinc-300 max-w-md mx-auto mb-5 leading-relaxed">
              No active coding rooms right now — create a room or invite a friend with a room code to start a live 1v1 session.
            </p>
            <button
              onClick={() => {
                setCreatedRoom(null);
                setRoomName('');
                setIsCreateModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ff7a29] to-[#ff5500] hover:brightness-110 text-white font-semibold text-sm transition-all cursor-pointer"
            >
              <Plus size={16} />
              <span>Create Room</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {rooms.map((room) => {
              const isFull = room.playerCount >= (room.maxPlayers || 2);
              return (
                <div
                  key={room.roomId}
                  className="bg-[#0d0d10] border border-white/[0.08] hover:border-[#ff6b1a]/40 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex flex-col gap-2 min-w-0 flex-1">
                    {/* Room Name + Code */}
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base font-semibold text-white truncate">
                        {room.name}
                      </h3>
                      <button
                        onClick={() => handleCopyCode(room.code)}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] hover:border-[#ff6b1a]/45 text-[11px] font-mono text-zinc-300 cursor-pointer"
                        title="Copy room code"
                      >
                        <span>{room.code}</span>
                        {copiedRoomId === room.code ? (
                          <Check size={11} className="text-[#ff6b1a]" />
                        ) : (
                          <Copy size={11} className="text-zinc-400" />
                        )}
                      </button>
                    </div>

                    {/* Challenge, Difficulty, Language, Host */}
                    <div className="flex items-center gap-3 flex-wrap text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1.5 text-zinc-200 font-medium">
                        <Code2 size={13} className="text-[#ff6b1a]" />
                        {room.challengeTitle}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getDifficultyBadgeClass(
                          room.difficulty
                        )}`}
                      >
                        {room.difficulty}
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-zinc-300">
                        {room.language}
                      </span>
                      <span className="text-zinc-500">
                        Host: <strong className="text-zinc-300 font-medium">@{room.hostUsername}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Player Slots & Join Action */}
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-zinc-400" />
                      <span className="text-xs font-mono text-zinc-200">
                        {room.playerCount} / {room.maxPlayers || 2} Players
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          isFull
                            ? 'bg-zinc-800 text-zinc-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                        }`}
                      >
                        {isFull ? 'Full' : 'Open'}
                      </span>
                    </div>

                    {isFull ? (
                      <button
                        disabled
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800/80 text-zinc-500 text-xs font-semibold cursor-not-allowed"
                      >
                        <span>Full</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate(`/arena/${encodeURIComponent(room.code)}`)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff7a29] to-[#ff5500] hover:brightness-110 text-white text-xs font-bold transition-all cursor-pointer"
                      >
                        <span>Join Room</span>
                        <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Create Room Modal */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#0d0d10] border border-white/10 rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-white">Create Coding Room</h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {!createdRoom ? (
              <form onSubmit={handleCreateRoomSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                    Room Name (optional)
                  </label>
                  <input
                    type="text"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="e.g. Evening DP Practice"
                    className="w-full bg-black/50 border border-white/10 focus:border-[#ff6b1a]/50 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                    Challenge
                  </label>
                  <select
                    value={selectedProblemId}
                    onChange={(e) => setSelectedProblemId(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#ff6b1a]/50 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white cursor-pointer"
                  >
                    {challenges.length === 0 ? (
                      <option value="">Algorithmic Duel</option>
                    ) : (
                      challenges.map((c) => (
                        <option key={c._id || c.id} value={c._id || c.id}>
                          {c.title} ({c.difficulty})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                    Allowed Language
                  </label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 focus:border-[#ff6b1a]/50 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white cursor-pointer"
                  >
                    <option value="Any">Any (JS / Python / C++)</option>
                    <option value="JS">JavaScript</option>
                    <option value="Python">Python</option>
                    <option value="C++">C++</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                    Visibility
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsPrivate(false)}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                        !isPrivate
                          ? 'bg-[#ff6b1a]/15 border-[#ff6b1a]/45 text-[#ff6b1a]'
                          : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Globe size={14} />
                      <span>Public</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPrivate(true)}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                        isPrivate
                          ? 'bg-[#ff6b1a]/15 border-[#ff6b1a]/45 text-[#ff6b1a]'
                          : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Lock size={14} />
                      <span>Private</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#ff7a29] to-[#ff5500] hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider cursor-pointer transition-all"
                >
                  <Plus size={15} />
                  <span>Create Room</span>
                </button>
              </form>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300">
                  Room <strong>{createdRoom.code}</strong> is ready! Share the invite link below.
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`${window.location.origin}/arena/${createdRoom.code}`}
                    className="flex-1 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-zinc-200"
                  />
                  <button
                    onClick={handleCopyInviteLink}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                  >
                    {copiedInvite ? <Check size={14} className="text-[#ff6b1a]" /> : <Copy size={14} />}
                    <span>{copiedInvite ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    navigate(`/arena/${encodeURIComponent(createdRoom.code)}`);
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff7a29] to-[#ff5500] hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider cursor-pointer transition-all"
                >
                  Enter Room ({createdRoom.code})
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
