import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Circle,
  Code2,
  Swords,
  Filter
} from 'lucide-react';

const API_BASE = '';

export default function Challenges() {
  const navigate = useNavigate();

  const [challenges, setChallenges] = useState([]);
  const [solvedIds, setSolvedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const [problemsRes, solvedRes] = await Promise.all([
          fetch(`${API_BASE}/api/problems/all`).catch(() => null),
          fetch(`${API_BASE}/api/user/solved`, { credentials: 'include' }).catch(() => null)
        ]);

        if (active && problemsRes && problemsRes.ok) {
          const pData = await problemsRes.json();
          if (pData.success && Array.isArray(pData.problems)) {
            setChallenges(pData.problems);
          }
        }

        if (active && solvedRes && solvedRes.ok) {
          const sData = await solvedRes.json();
          if (sData.success && Array.isArray(sData.solvedIds)) {
            setSolvedIds(sData.solvedIds);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const solvedSet = useMemo(() => new Set(solvedIds.map(String)), [solvedIds]);

  const availableTopics = useMemo(() => {
    const tagSet = new Set();
    challenges.forEach((c) => {
      if (Array.isArray(c.tags)) {
        c.tags.forEach((t) => {
          if (t && typeof t === 'string') tagSet.add(t.trim());
        });
      }
    });
    return Array.from(tagSet).sort();
  }, [challenges]);

  const solvedCount = useMemo(() => {
    return challenges.filter((c) => solvedSet.has(String(c._id || c.id))).length;
  }, [challenges, solvedSet]);

  const filteredChallenges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return challenges.filter((c) => {
      const id = String(c._id || c.id);
      const isSolved = solvedSet.has(id);
      const diff = (c.difficulty || '').toLowerCase();
      const tags = Array.isArray(c.tags) ? c.tags : [];

      if (difficultyFilter !== 'all' && diff !== difficultyFilter) return false;
      if (statusFilter === 'solved' && !isSolved) return false;
      if (statusFilter === 'unsolved' && isSolved) return false;
      if (topicFilter !== 'all' && !tags.includes(topicFilter)) return false;

      if (q) {
        const titleMatch = (c.title || '').toLowerCase().includes(q);
        const tagMatch = tags.some((t) => t.toLowerCase().includes(q));
        if (!titleMatch && !tagMatch) return false;
      }

      return true;
    });
  }, [challenges, solvedSet, searchQuery, difficultyFilter, statusFilter, topicFilter]);

  const getDifficultyBadgeClass = (diff) => {
    const d = (diff || '').toLowerCase();
    if (d === 'easy') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
    if (d === 'hard') return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
    return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
  };

  return (
    <main className="w-full max-w-6xl mx-auto px-6 py-8 flex flex-col gap-6">
      {/* Header & Real Summary Strip */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white tracking-tight mb-1.5">
            Coding Challenges
          </h1>
          <p className="text-sm text-zinc-400">
            Practice algorithmic problems solo or launch a 1v1 duel on any challenge.
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#0B0C10] border border-white/[0.08] shrink-0">
          <CheckCircle2 size={15} className="text-amber-400" />
          <span className="text-xs font-mono text-zinc-300">
            Solved: <strong className="text-white">{solvedCount}</strong> / {challenges.length}
          </span>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or tag..."
            className="w-full bg-black/50 border border-white/10 focus:border-amber-500/50 outline-none rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder:text-zinc-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Difficulty Pills */}
          <div className="inline-flex items-center bg-black/40 border border-white/[0.08] rounded-xl p-1 gap-1">
            {['all', 'easy', 'medium', 'hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficultyFilter(diff)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all cursor-pointer ${
                  difficultyFilter === diff
                    ? 'bg-amber-500 text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="inline-flex items-center bg-black/40 border border-white/[0.08] rounded-xl p-1 gap-1">
            {['all', 'solved', 'unsolved'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Dynamic Topic Filter */}
          <div className="relative inline-flex items-center">
            <Filter size={13} className="absolute left-3 text-zinc-400 pointer-events-none" />
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="bg-black/40 border border-white/[0.08] focus:border-amber-500/40 outline-none rounded-xl pl-8 pr-4 py-2 text-xs text-zinc-200 cursor-pointer"
              aria-label="Filter by topic"
            >
              <option value="all">All Topics</option>
              {availableTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Problem Table / List */}
      <section className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-xs font-mono text-zinc-500">
            Loading challenges...
          </div>
        ) : challenges.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <Code2 size={28} className="mx-auto text-zinc-600 mb-3" />
            <p className="text-sm font-medium text-zinc-300 mb-1">
              No challenges available yet
            </p>
            <p className="text-xs text-zinc-500">
              Seed problems in your backend database to populate the challenge bank.
            </p>
          </div>
        ) : filteredChallenges.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-medium text-zinc-300 mb-1">
              No matching challenges
            </p>
            <p className="text-xs text-zinc-500 mb-4">
              Try adjusting your search query or filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setDifficultyFilter('all');
                setStatusFilter('all');
                setTopicFilter('all');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-xs font-medium text-zinc-200 hover:border-amber-500/40 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-5 w-16">Status</th>
                  <th className="py-3.5 px-4">Title</th>
                  <th className="py-3.5 px-4">Topic Tags</th>
                  <th className="py-3.5 px-4">Difficulty</th>
                  <th className="py-3.5 px-4">XP / Points</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredChallenges.map((problem) => {
                  const id = String(problem._id || problem.id);
                  const isSolved = solvedSet.has(id);
                  const tags = Array.isArray(problem.tags) ? problem.tags : [];

                  return (
                    <tr
                      key={id}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-4 px-5">
                        {isSolved ? (
                          <CheckCircle2 size={17} className="text-emerald-400" title="Solved" />
                        ) : (
                          <Circle size={17} className="text-zinc-600" title="Unsolved" />
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <span className="text-sm font-semibold text-white">
                          {problem.title}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {tags.length > 0 ? (
                            tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="font-mono text-[11px] text-zinc-300 bg-white/[0.04] border border-white/[0.07] px-2 py-0.5 rounded-md"
                              >
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-zinc-600">—</span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getDifficultyBadgeClass(
                            problem.difficulty
                          )}`}
                        >
                          {problem.difficulty || 'Medium'}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="font-mono text-xs font-semibold text-amber-400">
                          {problem.points ? `+${problem.points} XP` : '—'}
                        </span>
                      </td>

                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              navigate(`/arena?mode=solo&problemId=${encodeURIComponent(id)}`)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-black text-xs font-bold hover:brightness-110 transition-all cursor-pointer"
                          >
                            <Code2 size={13} />
                            <span>Solve Solo</span>
                          </button>

                          <button
                            onClick={() =>
                              navigate(`/arena?mode=1v1&problemId=${encodeURIComponent(id)}`)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-zinc-200 hover:border-amber-500/40 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                          >
                            <Swords size={13} className="text-amber-400" />
                            <span>1v1 Duel</span>
                          </button>
                        </div>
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
