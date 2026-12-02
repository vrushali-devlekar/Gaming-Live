import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import {
  Code2,
  Search,
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  Shield,
  Trophy,
  Menu,
  X,
  Zap,
  Check,
  Crosshair,
  ChevronDown,
  Layers,
  Package,
  Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Landing.css';

gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeChallengeFilter, setActiveChallengeFilter] = useState('all');
  const [activeLeaderTab, setActiveLeaderTab] = useState('global');

  const challengesList = [
    {
      id: 'two-sum',
      num: '01',
      title: 'Two Sum Problem',
      category: 'Array • Hashing',
      difficulty: 'Easy',
      diffColor: 'easy',
      xp: '+50 XP',
      languages: ['JS', 'PY', 'C++']
    },
    {
      id: 'valid-parens',
      num: '02',
      title: 'Valid Socket Sequence',
      category: 'Stack • Queue',
      difficulty: 'Medium',
      diffColor: 'medium',
      xp: '+75 XP',
      languages: ['JS', 'PY', 'C++']
    },
    {
      id: 'lru-cache',
      num: '03',
      title: 'LRU Firewall Cache Buffer',
      category: 'String • Buffer',
      difficulty: 'Medium',
      diffColor: 'medium',
      xp: '+75 XP',
      languages: ['JS', 'PY', 'C++']
    },
    {
      id: 'network-delay',
      num: '04',
      title: 'Subnet Delay Time',
      category: 'Graph • Shortest Path',
      difficulty: 'Hard',
      diffColor: 'hard',
      xp: '+120 XP',
      languages: ['JS', 'PY', 'C++']
    },
    {
      id: 'trap-rain',
      num: '05',
      title: 'Trapping Water Grid',
      category: 'Array • Dynamic Programming',
      difficulty: 'Hard',
      diffColor: 'hard',
      xp: '+120 XP',
      languages: ['JS', 'PY', 'C++']
    }
  ];

  const globalLeaderboard = [
    { rank: '01', name: 'Aryan_Dev', tier: 'Diamond III', winRate: '78%', points: '12,450', avatar: 'Aryan' },
    { rank: '02', name: 'CodeNinja', tier: 'Diamond II', winRate: '72%', points: '11,980', avatar: 'Ninja' },
    { rank: '03', name: 'PixelRogue', tier: 'Diamond II', winRate: '69%', points: '10,870', avatar: 'Pixel' },
    { rank: '04', name: 'DevKunal', tier: 'Platinum I', winRate: '64%', points: '9,430', avatar: 'Kunal' },
    { rank: '05', name: 'ByteQueen', tier: 'Platinum I', winRate: '60%', points: '8,920', avatar: 'Queen' }
  ];

  const clanLeaderboard = [
    { rank: '01', name: 'TASK FORCE 141', tier: 'Elite Clan', winRate: '88%', points: '48,250', avatar: 'TF' },
    { rank: '02', name: 'APEX CODERS', tier: 'Grandmaster', winRate: '84%', points: '42,100', avatar: 'AP' },
    { rank: '03', name: 'STACK BREACHERS', tier: 'Dominator', winRate: '81%', points: '39,800', avatar: 'SB' },
    { rank: '04', name: 'NEO MATRIX', tier: 'Master Clan', winRate: '77%', points: '36,450', avatar: 'NM' },
    { rank: '05', name: 'RECOIL SQUAD', tier: 'Challenger', winRate: '73%', points: '32,190', avatar: 'RS' }
  ];

  const friendsLeaderboard = [
    { rank: '01', name: 'Aryan_Dev', tier: 'Diamond III', winRate: '78%', points: '12,450', avatar: 'Aryan' },
    { rank: '02', name: 'GHOST_OPERATOR', tier: 'Diamond I', winRate: '75%', points: '11,200', avatar: 'Ghost' },
    { rank: '03', name: 'NEON_VIPER', tier: 'Platinum II', winRate: '68%', points: '9,850', avatar: 'Viper' },
    { rank: '04', name: 'CYBER_ACE', tier: 'Platinum III', winRate: '62%', points: '8,400', avatar: 'Ace' }
  ];

  const currentLeaderboard = activeLeaderTab === 'clans'
    ? clanLeaderboard
    : activeLeaderTab === 'friends'
      ? friendsLeaderboard
      : globalLeaderboard;

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothTouch: true,
    });

    const updateTicker = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);

    const ctx = gsap.context(() => {
      gsap.from('.ref-hero-anim', {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power4.out',
        clearProps: 'transform,opacity'
      });

      gsap.utils.toArray('.ref-reveal-section').forEach((section) => {
        const items = section.querySelectorAll('.ref-reveal-item');
        if (!items.length) return;
        gsap.from(items, {
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
          y: 26,
          opacity: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power4.out',
          clearProps: 'transform,opacity'
        });
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
    };
  }, []);

  const handleEnterArena = () => {
    if (isLoggedIn) {
      navigate('/arena');
    } else {
      navigate('/login');
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredChallenges = activeChallengeFilter === 'all'
    ? challengesList
    : challengesList.filter(c => c.difficulty.toLowerCase() === activeChallengeFilter);

  return (
    <div className="ref-landing-root">

      {/* ================= NAVBAR ================= */}
      <header className="ref-navbar">
        <div className="ref-nav-container">
          <Link to="/" className="ref-brand">
            <div className="ref-brand-icon">
              <Code2 size={17} />
            </div>
            <span className="ref-brand-text">CodeBattle</span>
          </Link>

          <nav className="ref-nav-links desktop-only">
            <a href="#experience" className="ref-nav-item active">Discover</a>
            <Link to="/arena" className="ref-nav-item">Arena</Link>
            <a href="#challenges" className="ref-nav-item">Challenges</a>
            <a href="#leaderboard" className="ref-nav-item">Leaderboard</a>
            <Link to="/stream" className="ref-nav-item">Live Streams</Link>
          </nav>

          <div className="ref-nav-actions">
            <Link to="/login" className="ref-nav-signin desktop-only">
              Sign In
            </Link>
            <button onClick={handleEnterArena} className="ref-btn-white-pill">
              <span>Enter Arena</span>
              <ArrowUpRight size={14} />
            </button>

            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="ref-mobile-toggle mobile-only"
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="ref-mobile-drawer mobile-only">
            <a href="#experience" onClick={() => setMobileNavOpen(false)} className="ref-mobile-link">Discover</a>
            <Link to="/arena" onClick={() => setMobileNavOpen(false)} className="ref-mobile-link">Arena</Link>
            <a href="#challenges" onClick={() => setMobileNavOpen(false)} className="ref-mobile-link">Challenges</a>
            <a href="#leaderboard" onClick={() => setMobileNavOpen(false)} className="ref-mobile-link">Leaderboard</a>
            <Link to="/stream" onClick={() => setMobileNavOpen(false)} className="ref-mobile-link">Live Streams</Link>
            <div className="ref-mobile-actions">
              <Link to="/login" onClick={() => setMobileNavOpen(false)} className="ref-mobile-signin">Sign In</Link>
              <button onClick={() => { setMobileNavOpen(false); handleEnterArena(); }} className="ref-btn-white-pill w-full justify-center">
                <span>Enter Arena</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ================= SECTION 1 — HERO WITH SWEEPING LIGHT WAVE ================= */}
      <section className="ref-hero-section">
        {/* Sweeping Luminous Orange Light Ribbon */}
        <div className="ref-hero-wave-bg" aria-hidden="true">
          <svg className="ref-wave-svg" viewBox="0 0 1440 760" fill="none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="waveGrad1" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff3b00" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#ff6b1a" stopOpacity="0.65" />
                <stop offset="75%" stopColor="#9a3412" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#040406" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="waveGrad2" x1="15%" y1="100%" x2="85%" y2="10%">
                <stop offset="0%" stopColor="#ff5500" stopOpacity="0.55" />
                <stop offset="50%" stopColor="#fb923c" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#040406" stopOpacity="0" />
              </linearGradient>
              <filter id="waveBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="32" />
              </filter>
            </defs>
            <path
              d="M 180 780 C 260 320, 620 40, 1020 70 C 1280 90, 1400 260, 1480 420 L 1480 780 Z"
              fill="url(#waveGrad1)"
              filter="url(#waveBlur)"
              opacity="0.55"
            />
            <path
              d="M 240 760 C 310 260, 650 30, 1040 85 C 1270 118, 1390 270, 1450 400"
              stroke="url(#waveGrad1)"
              strokeWidth="4"
              fill="none"
            />
            <path
              d="M 280 760 C 360 310, 680 70, 1060 120 C 1260 146, 1380 280, 1450 420"
              stroke="url(#waveGrad2)"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>

        <div className="ref-container ref-hero-inner">
          {/* Top-Left Floating Intro */}
          <div className="ref-hero-top-left ref-hero-anim">
            <p className="ref-hero-mini-desc">
              COMPETITIVE PROGRAMMING / REAL-TIME MULTIPLAYER
            </p>
            <button onClick={() => scrollToSection('challenges')} className="ref-btn-ghost-pill">
              <span>Explore Challenges</span>
              <span className="ref-pill-icon-circle"><ArrowUpRight size={11} /></span>
            </button>
          </div>

          {/* Right Vertical Mini-Cards Strip */}
          <div className="ref-hero-right-rail desktop-only ref-hero-anim">
            <div className="ref-rail-item">
              <span className="ref-rail-num">01</span>
              <div className="ref-rail-thumb">
                <Crosshair size={16} className="text-[#ff6b1a]" />
              </div>
            </div>
            <div className="ref-rail-item">
              <span className="ref-rail-num">02</span>
              <div className="ref-rail-thumb">
                <Code2 size={16} className="text-white" />
              </div>
            </div>
            <div className="ref-rail-item">
              <span className="ref-rail-num">03</span>
              <div className="ref-rail-thumb">
                <Trophy size={16} className="text-[#ff6b1a]" />
              </div>
            </div>
          </div>

          {/* Centered Hero Headline + White Stat Pill */}
          <div className="ref-hero-center ref-hero-anim">
            <h1 className="ref-hero-headline">
              YOUR CODE.<br />
              YOUR COMPETITION.<br />
              <span className="ref-hero-accent">YOUR LEGACY.</span>
            </h1>

            <div className="ref-hero-stat-pill">
              <strong>212 players connected</strong>
              <span>Live Battle</span>
            </div>
          </div>

          {/* Bottom Row: Left Glass Card | Center Scroll Down | Right Blurb & Preview */}
          <div className="ref-hero-bottom-grid ref-hero-anim">
            {/* Bottom Left Card */}
            <div className="ref-hero-glass-card">
              <div className="ref-glass-card-top">
                <span className="ref-glass-sub">Code together, compete live</span>
                <button onClick={handleEnterArena} className="ref-circle-btn-white" aria-label="Enter the Arena">
                  <ArrowRight size={13} />
                </button>
              </div>
              <div className="ref-glass-title">Real-time<br />Battles</div>
              <div className="ref-glass-meta">
                <span>Global Leaderboard</span>
                <span>•</span>
                <span>Build Your Identity</span>
              </div>
            </div>

            {/* Bottom Center Scroll Indicator */}
            <button onClick={() => scrollToSection('experience')} className="ref-scroll-down-btn">
              <span>scroll<br />down</span>
              <div className="ref-scroll-circle">
                <ArrowDown size={13} />
              </div>
            </button>

            {/* Bottom Right Editorial Blurb + Mini Card */}
            <div className="ref-hero-bottom-right">
              <div className="ref-hero-year-pill">— 2026</div>
              <div className="ref-hero-right-content">
                <div>
                  <p className="ref-hero-subtext">
                    Not another coding platform. A live arena where developers solve problems, challenge rivals, and earn their place on the leaderboard.
                  </p>
                  <button onClick={handleEnterArena} className="ref-learn-more-btn">
                    <span>Enter the Arena</span>
                    <span className="ref-orange-dot-arrow"><ArrowRight size={11} /></span>
                  </button>
                </div>
                <div className="ref-hero-mini-preview desktop-only">
                  <div className="ref-mini-code-lines">
                    <span className="text-[#ff6b1a]">fn</span> twoSum()
                  </div>
                  <div className="ref-mini-status">04:12 • Live</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 2 (/02) — THE CODEBATTLE EXPERIENCE (CHARCOAL BAND) ================= */}
      <section className="ref-section ref-band-charcoal ref-reveal-section" id="experience">
        <div className="ref-container">
          {/* Top Header Row */}
          <div className="ref-section-top-bar ref-reveal-item">
            <span className="ref-section-index">/02</span>
            <div className="ref-section-title-block">
              <span className="ref-eyebrow-tag">THE CODEBATTLE EXPERIENCE</span>
              <h2 className="ref-two-tone-heading">
                <span className="ref-muted">ENGINEERED FOR</span><br />
                <span className="ref-bright">SERIOUS CODERS.</span>
              </h2>
            </div>
            <div className="ref-top-icons desktop-only">
              <Link to="/arena" className="ref-round-icon-badge" aria-label="Arena"><Code2 size={14} /></Link>
              <Link to="/clan" className="ref-round-icon-badge" aria-label="Leaderboard"><Trophy size={14} /></Link>
              <Link to="/inventory" className="ref-round-icon-badge" aria-label="Locker Room"><Package size={14} /></Link>
            </div>
          </div>

          {/* 3-Column Reference Showcase Grid */}
          <div className="ref-exp-grid">
            {/* Left Column: Lead text + 2x2 Bento Feature Cards */}
            <div className="ref-exp-left ref-reveal-item">
              <p className="ref-lead-copy">
                More than just code. It's a community, a platform, and a competitive arena built for developers who want more.
              </p>

              <div className="ref-bento-2x2">
                <div className="ref-bento-card">
                  <div className="ref-bento-card-head">
                    <span className="ref-bento-title">Your Identity</span>
                    <span className="ref-plus-badge"><Plus size={11} /></span>
                  </div>
                  <p className="ref-bento-desc">
                    Rank: <strong className="text-white">Diamond III</strong> • Win Rate <strong className="text-[#ff6b1a]">68%</strong>
                  </p>
                </div>

                <div className="ref-bento-card">
                  <div className="ref-bento-card-head">
                    <span className="ref-bento-title">Global Leaderboard</span>
                    <span className="ref-plus-badge"><Plus size={11} /></span>
                  </div>
                  <p className="ref-bento-desc">
                    Aryan_Dev (12,450) • CodeNinja (11,980) • PixelRogue (10,870)
                  </p>
                </div>

                <div className="ref-bento-card">
                  <div className="ref-bento-card-head">
                    <span className="ref-bento-title">Locker Room</span>
                    <span className="ref-plus-badge"><Plus size={11} /></span>
                  </div>
                  <p className="ref-bento-desc">
                    Customise your avatar, themes and show your style.
                  </p>
                </div>

                <div className="ref-bento-card">
                  <div className="ref-bento-card-head">
                    <span className="ref-bento-title">Live Battle Arena</span>
                    <span className="ref-plus-badge"><Plus size={11} /></span>
                  </div>
                  <p className="ref-bento-desc">
                    Code in real-time with your squad and push your limits together.
                  </p>
                </div>
              </div>
            </div>

            {/* Center Column: Tall Device/Showcase Frame for Live Battle Arena */}
            <div className="ref-exp-center ref-reveal-item">
              <div className="ref-device-frame">
                <div className="ref-device-notch"></div>
                <div className="ref-device-hud">
                  <div className="ref-dev-player">
                    <img src="https://api.dicebear.com/7.x/bottts/svg?seed=You" alt="You" />
                    <div className="ref-dev-bar"><div style={{ width: '85%' }}></div></div>
                  </div>
                  <span className="ref-dev-timer">04:12</span>
                  <div className="ref-dev-player">
                    <div className="ref-dev-bar rival"><div style={{ width: '45%' }}></div></div>
                    <img src="https://api.dicebear.com/7.x/bottts/svg?seed=Pixel" alt="Rival" />
                  </div>
                </div>

                <div className="ref-device-problem">
                  <span className="ref-dev-tag">Problem</span>
                  <h4>Two Sum</h4>
                  <p>Given an array of integers, return indices of the two numbers such that they add up to a target.</p>
                </div>

                <div className="ref-device-orange-card">
                  <div className="ref-dev-code-head">
                    <span>main.js</span>
                    <span>Javascript</span>
                  </div>
                  <pre className="ref-dev-code">
                    <code>
                      {`const twoSum = (nums, target) => {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const c = target - nums[i];\n    if (map.has(c)) return [map.get(c), i];\n    map.set(nums[i], i);\n  }\n}`}
                    </code>
                  </pre>
                </div>

                <div className="ref-device-footer">
                  <span className="ref-dev-pass">
                    <Check size={12} /> 4 tests passed <Zap size={11} className="text-[#ff6b1a]" />
                  </span>
                  <button onClick={handleEnterArena} className="ref-dev-submit">Submit</button>
                </div>
              </div>
            </div>

            {/* Right Column: Action Copy + Fiery Orange Pill CTA */}
            <div className="ref-exp-right ref-reveal-item">
              <p className="ref-right-blurb">
                Code in real-time with your squad and push your limits together. Customise your avatar, themes and show your style.
              </p>
              <button onClick={handleEnterArena} className="ref-btn-orange-pill">
                <span>Enter the Arena</span>
                <ChevronDown size={14} />
              </button>
              <div className="ref-dot-pair desktop-only">
                <span className="dot muted"></span>
                <span className="dot active"></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 3 (/01) — HOW IT WORKS (PITCH BLACK + CAPSULE CLUSTER) ================= */}
      <section className="ref-section ref-band-black ref-reveal-section" id="how-it-works">
        <div className="ref-container">
          <div className="ref-section-top-bar ref-reveal-item">
            <span className="ref-section-index">/01</span>
            <div className="ref-section-title-block">
              <span className="ref-eyebrow-tag">HOW IT WORKS</span>
              <h2 className="ref-two-tone-heading">
                <span className="ref-bright">THINK FAST.</span> <span className="ref-muted">CODE CLEAN.</span><br />
                <span className="ref-bright">WIN TOGETHER.</span>
              </h2>
            </div>
            <div className="ref-search-pill-wrap desktop-only">
              <div className="ref-search-pill">
                <Search size={13} className="text-[#71717a]" />
                <span>01 • 02 • 03</span>
              </div>
              <button onClick={() => scrollToSection('challenges')} className="ref-circle-outline-btn" aria-label="Next section">
                <ChevronDown size={14} />
              </button>
            </div>
          </div>

          <div className="ref-how-split">
            <div className="ref-how-left ref-reveal-item">
              <p className="ref-lead-copy">
                Join a battle, create a room, or challenge another developer. Write and test your solution in a synchronized multiplayer coding arena.
              </p>
              <button onClick={handleEnterArena} className="ref-btn-orange-pill">
                <span>Enter the Arena</span>
                <ArrowUpRight size={14} />
              </button>
              <div className="ref-dot-pair mt-12">
                <span className="dot muted"></span>
                <span className="dot active"></span>
              </div>
            </div>

            {/* Right: Overlapping Wireframe Capsule Cluster */}
            <div className="ref-capsule-cluster ref-reveal-item">
              <div className="ref-capsule-badge-arrow top"><ArrowUpRight size={14} className="rotate-90" /></div>
              <div className="ref-capsule-badge-arrow left"><ArrowRight size={14} /></div>

              <div className="ref-capsule cap-1">
                <span className="ref-cap-num">01</span>
                <h3>Find Your Rival</h3>
                <p>Join a battle, create a room, or challenge another developer.</p>
              </div>

              <div className="ref-capsule cap-2">
                <span className="ref-cap-num">02</span>
                <h3>Build Under Pressure</h3>
                <p>Write and test your solution in a synchronized multiplayer coding arena.</p>
              </div>

              <div className="ref-capsule cap-3">
                <span className="ref-cap-num">03</span>
                <h3>Earn Your Rank</h3>
                <p>Track your progress, unlock achievements, and climb the leaderboard.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 4 (/03) — FEATURED CHALLENGES (GLOWING ORANGE SQUIRCLES + LIST) ================= */}
      <section className="ref-section ref-band-black ref-reveal-section" id="challenges">
        <div className="ref-container">
          <div className="ref-section-top-bar ref-reveal-item">
            <span className="ref-section-index">/03</span>
            <div className="ref-section-title-block">
              <span className="ref-eyebrow-tag">FEATURED CHALLENGES</span>
              <h2 className="ref-two-tone-heading">
                <span className="ref-muted">THE NEXT MOVE</span><br />
                <span className="ref-bright">IS YOURS.</span>
              </h2>
            </div>

            {/* Filter Pills styled as sleek reference pill bar */}
            <div className="ref-filter-bar">
              {['all', 'easy', 'medium', 'hard'].map(filter => (
                <button
                  key={filter}
                  onClick={() => setActiveChallengeFilter(filter)}
                  className={`ref-filter-btn ${activeChallengeFilter === filter ? 'active' : ''}`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Glowing Orange Squircle Pillars Row (Reference Section /03 signature visual) */}
          <div className="ref-squircles-layout ref-reveal-item">
            <div className="ref-squircles-left">
              <p className="ref-lead-copy">
                Every challenge is an opportunity to prove what you're made of.
              </p>
              <button onClick={handleEnterArena} className="ref-btn-orange-pill">
                <span>Enter the Arena</span>
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="ref-squircles-row">
              <div className="ref-squircle-col">
                <div className="ref-squircle-meta">
                  <span className="ref-squircle-val">+50 XP</span>
                  <span className="ref-squircle-sub">Easy • Array</span>
                </div>
                <div className="ref-squircle-box sm">
                  <div className="ref-squircle-inner-arch"></div>
                </div>
              </div>

              <div className="ref-squircle-col">
                <div className="ref-squircle-meta">
                  <span className="ref-squircle-val">+75 XP</span>
                  <span className="ref-squircle-sub">Medium • Stack</span>
                </div>
                <div className="ref-squircle-box md">
                  <div className="ref-squircle-inner-arch"></div>
                </div>
              </div>

              <div className="ref-squircle-col">
                <div className="ref-squircle-meta">
                  <span className="ref-squircle-val">+120 XP</span>
                  <span className="ref-squircle-sub">Hard • Graph / DP</span>
                </div>
                <div className="ref-squircle-box lg">
                  <div className="ref-squircle-inner-arch"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Challenge Rows */}
          <div className="ref-challenges-list ref-reveal-item">
            {filteredChallenges.map((item) => (
              <div key={item.id} className="ref-challenge-row">
                <span className="ref-ch-num">{item.num}</span>

                <div className="ref-ch-info">
                  <h4 className="ref-ch-title">{item.title}</h4>
                  <span className="ref-ch-category">{item.category}</span>
                </div>

                <div>
                  <span className={`ref-diff-badge ${item.diffColor}`}>
                    {item.difficulty}
                  </span>
                </div>

                <div className="ref-ch-langs">
                  {item.languages.map((lang, idx) => (
                    <span key={idx} className="ref-lang-chip">{lang}</span>
                  ))}
                </div>

                <span className="ref-xp-val">{item.xp}</span>

                <button
                  onClick={() => navigate(`/arena?problemId=${item.id}`)}
                  className="ref-btn-solve"
                >
                  <span>Solve Challenge</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SECTION 5 (/04) — LEADERBOARD (CHARCOAL BAND + ORANGE RING CHART) ================= */}
      <section className="ref-section ref-band-charcoal ref-reveal-section" id="leaderboard">
        <div className="ref-container">
          <div className="ref-section-top-bar ref-reveal-item">
            <span className="ref-section-index">/04</span>
            <div className="ref-section-title-block">
              <span className="ref-eyebrow-tag">LEADERBOARD</span>
              <h2 className="ref-two-tone-heading">
                <span className="ref-muted">REPUTATION</span><br />
                <span className="ref-bright">IS EARNED.</span>
              </h2>
            </div>

            <div className="ref-leader-tabs">
              {['global', 'clans', 'friends'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveLeaderTab(tab)}
                  className={`ref-leader-tab ${activeLeaderTab === tab ? 'active' : ''}`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="ref-leader-grid">
            {/* Left: Lead Copy + CTA */}
            <div className="ref-leader-left ref-reveal-item">
              <p className="ref-lead-copy">
                Every solution counts. Every victory moves you forward.
              </p>
              <Link to="/clan" className="ref-btn-orange-pill">
                <span>View All Rankings</span>
                <ArrowUpRight size={14} />
              </Link>

              <div className="ref-quote-mini-card">
                <h4>
                  Higher rank.<br />
                  Bigger challenges.<br />
                  Greater rewards.
                </h4>
                <div className="ref-quote-bar"></div>
              </div>
            </div>

            {/* Center: Glowing Orange Segmented Ring Card (matching reference +60% ring) */}
            <div className="ref-ring-card ref-reveal-item">
              <div className="ref-ring-visual">
                <svg viewBox="0 0 160 160" className="ref-ring-svg">
                  <circle cx="80" cy="80" r="62" className="ref-ring-track" />
                  <circle cx="80" cy="80" r="62" className="ref-ring-progress" />
                </svg>
                <div className="ref-ring-center">
                  <span className="ref-ring-pct">68%</span>
                  <span className="ref-ring-label">Win Rate<br />Diamond III</span>
                </div>
              </div>
              <p className="ref-ring-caption">
                Track your progress, unlock achievements, and climb the leaderboard.
              </p>
            </div>

            {/* Right: Leaderboard Table */}
            <div className="ref-leader-table-box ref-reveal-item">
              <div className="ref-leader-th">
                <span>#</span>
                <span>PLAYER</span>
                <span>RANK</span>
                <span>WIN RATE</span>
                <span>POINTS</span>
              </div>
              <div className="ref-leader-rows">
                {currentLeaderboard.map((row, idx) => (
                  <div key={idx} className="ref-leader-row">
                    <span className={`ref-td-rank ${idx === 0 ? 'top' : ''}`}>{row.rank}</span>
                    <div className="ref-td-player">
                      <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${row.avatar}`} alt={row.name} />
                      <span>{row.name}</span>
                    </div>
                    <span className="ref-td-tier">
                      <Shield size={11} className="text-[#ff6b1a]" />
                      {row.tier}
                    </span>
                    <span className="ref-td-win">{row.winRate}</span>
                    <span className="ref-td-pts">{row.points}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="ref-section ref-band-black ref-reveal-section">
        <div className="ref-container">
          <div className="ref-final-cta ref-reveal-item">
            <span className="ref-eyebrow-tag text-[#ff6b1a]">JOIN THE ARENA</span>
            <h2 className="ref-cta-heading">
              READY TO MAKE<br />YOUR NEXT MOVE?
            </h2>
            <p className="ref-cta-sub">
              Step into the arena. Challenge your limits. Let your code speak.
            </p>
            <div className="ref-cta-actions">
              <button onClick={handleEnterArena} className="ref-btn-orange-pill">
                <span>Enter the Arena</span>
                <ArrowUpRight size={15} />
              </button>
              <button onClick={() => scrollToSection('challenges')} className="ref-btn-ghost-pill">
                <span>Explore Challenges</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="ref-footer">
        <div className="ref-container">
          <div className="ref-footer-grid">
            <div className="ref-footer-brand">
              <div className="ref-brand mb-3">
                <div className="ref-brand-icon">
                  <Code2 size={17} />
                </div>
                <span className="ref-brand-text">CodeBattle</span>
              </div>
              <p className="ref-footer-tagline">Where code meets competition.</p>
              <div className="ref-social-row">
                <a href="https://discord.com" target="_blank" rel="noreferrer" className="ref-social-btn" aria-label="Discord">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z"/></svg>
                </a>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="ref-social-btn" aria-label="GitHub">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
                </a>
                <a href="https://youtube.com" target="_blank" rel="noreferrer" className="ref-social-btn" aria-label="YouTube">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="ref-social-btn" aria-label="X">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
              </div>
            </div>

            <div className="ref-footer-col">
              <span className="ref-footer-col-title">Platform</span>
              <a href="#experience" className="ref-footer-link">Discover</a>
              <Link to="/arena" className="ref-footer-link">Arena</Link>
              <a href="#challenges" className="ref-footer-link">Challenges</a>
              <a href="#leaderboard" className="ref-footer-link">Leaderboard</a>
            </div>

            <div className="ref-footer-col">
              <span className="ref-footer-col-title">Community</span>
              <Link to="/stream" className="ref-footer-link">Live Streams</Link>
              <Link to="/clan" className="ref-footer-link">Clans</Link>
              <Link to="/analytics" className="ref-footer-link">Players</Link>
              <Link to="/theme" className="ref-footer-link">Events</Link>
            </div>

            <div className="ref-footer-col">
              <span className="ref-footer-col-title">Account</span>
              <Link to="/login" className="ref-footer-link">Sign In</Link>
              <Link to="/login" className="ref-footer-link">Sign Up</Link>
              <a href="#" className="ref-footer-link">Privacy Policy</a>
              <a href="#" className="ref-footer-link">Terms of Service</a>
            </div>
          </div>

          <div className="ref-footer-bottom">
            <span>© {new Date().getFullYear()} CodeBattle. Built by developers, for developers.</span>
            <span className="ref-footer-ping">Ping: 12ms (Optimal)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
