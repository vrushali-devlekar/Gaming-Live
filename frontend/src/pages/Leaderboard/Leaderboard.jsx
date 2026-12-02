import React, { useState, useEffect, useMemo } from 'react';
import { Search, Trophy, Award, CheckCircle2, Swords } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Leaderboard() {
  const { user } = useAuth();

  const [timeframe, setTimeframe] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const loadLeaderboard = async () => {
      try {
        const res = await fetch(`/api/leaderboard?timeframe=${timeframe}`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.success && Array.isArray(data.leaderboard)) {
            setEntries(data.leaderboard);
          }
        }
      } catch (err) {
        if (active) setEntries([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadLeaderboard();
    return () => {
      active = false;
    };
  }, [timeframe]);

  const currentUsername = (user?.username || '').toLowerCase();
  const currentUserId = user?._id ? String(user._id) : null;

  const isCurrentUser = (entry) => {
    if (currentUserId && entry.userId === currentUserId) return true;
    if (currentUsername && entry.username?.toLowerCase() === currentUsername) return true;
    return false;
  };

  const currentUserEntry = useMemo(() => {
    return entries.find((e) => isCurrentUser(e)) || null;
  }, [entries, currentUsername, currentUserId]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        (e.username || '').toLowerCase().includes(q) ||
        (e.handle || '').toLowerCase().includes(q)
    );
  }, [entries, searchQuery]);

  const getRankBadgeStyle = (rank) => {
    if (rank === 1) {
      return 'bg-amber-500/20 text-amber-300 border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.25)]';
    }
    if (rank === 2) {
      return 'bg-zinc-300/15 text-zinc-200 border-zinc-300/40';
    }
    if (rank === 3) {
      return 'bg-orange-700/20 text-orange-300 border-orange-500/40';
    }
    return 'bg-white/[0.04] text-zinc-400 border-white/[0.08]';
  };

  const userXp = currentUserEntry?.xp ?? user?.stats?.exp ?? 0;
  const userSolves = currentUserEntry?.totalSolves ?? user?.stats?.totalSolves ?? 0;
  const userMatches = user?.stats?.matchesPlayed ?? 0;
  const userWins = currentUserEntry?.wins ?? user?.stats?.wins ?? 0;
  const userWinRate =
    currentUserEntry?.winRate ??
    (userMatches > 0 ? Math.round((userWins / userMatches) * 100) : 0);

  return (
    <main className="w-full max-w-6xl mx-auto px-6 py-8 flex flex-col gap-6">
      {/* Header & Filter Controls */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white tracking-tight mb-1.5">
            Global Leaderboard
          </h1>
          <p className="text-sm text-zinc-400">
            Live developer rankings based on verified challenge completions and 1v1 duel results.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Timeframe Tabs */}
          <div className="inline-flex items-center bg-[#0B0C10] border border-white/[0.08] rounded-xl p-1 gap-1">
            {[
              { id: 'all', label: 'All Time' },
              { id: 'weekly', label: 'Weekly' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTimeframe(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  timeframe === tab.id
                    ? 'bg-amber-500 text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[210px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find developer..."
              className="w-full bg-[#0B0C10] border border-white/[0.08] focus:border-amber-500/50 outline-none rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder:text-zinc-500"
            />
          </div>
        </div>
      </section>

      {/* Your Current Standing Summary Strip */}
      <section className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-amber-400 font-semibold">
            Your Current Standing
          </span>
          {user?.username && (
            <span className="text-xs text-zinc-400 font-mono">@{user.username}</span>
          )}
        </div>

        {!currentUserEntry && userXp === 0 ? (
          <p className="text-sm text-zinc-400">
            Unranked — solve your first challenge to enter the leaderboard
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <span className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                Global Rank
              </span>
              <span className="font-display text-xl font-extrabold text-white tabular-nums">
                {currentUserEntry ? `#${currentUserEntry.rank}` : 'Unranked'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <span className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                Total XP
              </span>
              <span className="font-display text-xl font-extrabold text-amber-400 tabular-nums">
                {userXp.toLocaleString()} XP
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <span className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                Challenges Solved
              </span>
              <span className="font-display text-xl font-extrabold text-white tabular-nums">
                {userSolves}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <span className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                1v1 Win Rate
              </span>
              <span className="font-display text-xl font-extrabold text-white tabular-nums">
                {userWinRate}%
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Main Rankings Table */}
      <section className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 flex flex-col gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-14 rounded-xl bg-white/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <Trophy size={28} className="mx-auto text-zinc-600 mb-3" />
            <p className="text-sm font-medium text-zinc-300 mb-1">
              No ranked developers yet — complete a challenge or 1v1 duel to claim #1
            </p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-medium text-zinc-300 mb-1">
              No developers matching "{searchQuery}"
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-5 w-20">Rank</th>
                  <th className="py-3.5 px-4">Developer</th>
                  <th className="py-3.5 px-4">Challenges Solved</th>
                  <th className="py-3.5 px-4">1v1 Record</th>
                  <th className="py-3.5 px-4">Win Rate</th>
                  <th className="py-3.5 px-5 text-right">Total XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredEntries.map((entry) => {
                  const isMe = isCurrentUser(entry);
                  return (
                    <tr
                      key={entry.userId}
                      className={`transition-colors ${
                        isMe
                          ? 'bg-amber-500/[0.05] outline outline-1 -outline-offset-1 outline-amber-500/35'
                          : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      <td className="py-4 px-5">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border font-mono text-xs font-bold tabular-nums ${getRankBadgeStyle(
                            entry.rank
                          )}`}
                        >
                          #{entry.rank}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={entry.avatar}
                            alt={entry.username}
                            className="w-8 h-8 rounded-full bg-zinc-900 border border-white/10 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-white truncate">
                                {entry.username}
                              </span>
                              {isMe && (
                                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                                  YOU
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-mono text-zinc-500 block truncate">
                              {entry.handle}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-200 tabular-nums">
                          <CheckCircle2 size={13} className="text-zinc-500" />
                          <span>{entry.totalSolves}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-300 tabular-nums">
                          <Swords size={13} className="text-zinc-500" />
                          <span>
                            {entry.wins}W / {entry.losses}L
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="text-xs font-mono text-zinc-200 tabular-nums">
                          {entry.winRate}%
                        </span>
                      </td>

                      <td className="py-4 px-5 text-right">
                        <span className="font-mono text-sm font-bold text-[#F59E0B] tabular-nums">
                          {entry.xp.toLocaleString()} XP
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
