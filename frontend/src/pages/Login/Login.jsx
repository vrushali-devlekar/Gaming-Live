import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Terminal,
  Code2,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LEFT_SNIPPETS = [
  {
    filename: 'two-sum.ts',
    badge: '✓ 48/48 test cases passed (0.04ms)',
    code: `// Two Sum — O(n) Hash Map
function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (seen.has(diff)) {
      return [seen.get(diff)!, i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`
  },
  {
    filename: 'valid-parentheses.py',
    badge: '✓ 92/92 test cases passed (0.03ms)',
    code: `# Valid Parentheses — Stack
def is_valid(s: str) -> bool:
    pairs = {")": "(", "}": "{", "]": "["}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0`
  }
];

const RIGHT_SNIPPET = {
  filename: 'trapping-rain-water.cpp',
  badge: '✓ 320/320 test cases passed (0.08ms)',
  code: `// Trapping Rain Water — Two Pointers
int trap(vector<int>& height) {
  int l = 0, r = (int)height.size() - 1;
  int leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = max(leftMax, height[l]);
      water += leftMax - height[l++];
    } else {
      rightMax = max(rightMax, height[r]);
      water += rightMax - height[r--];
    }
  }
  return water;
}`
};

function highlightCodeLine(line) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
    return <span className="text-[#71717A] italic">{line}</span>;
  }

  const tokens = line.split(
    /(\b(?:function|const|let|return|if|else|for|while|def|in|not|or|int|new|Map|number|bool|str|vector)\b|"[^"]*"|'[^']*'|\b\d+\b|===|!==|\+=|-=|\+\+|--)/g
  );
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (/^(function|const|let|return|if|else|for|while|def|in|not|or|int|new)$/.test(tok)) {
      return (
        <span key={i} className="text-[#ff8533] font-semibold">
          {tok}
        </span>
      );
    }
    if (/^(Map|number|bool|str|vector)$/.test(tok)) {
      return (
        <span key={i} className="text-[#60A5FA]">
          {tok}
        </span>
      );
    }
    if (
      tok.startsWith('"') ||
      tok.startsWith("'") ||
      /^\d+$/.test(tok) ||
      /^(===|!==|\+=|-=|\+\+|--)$/.test(tok)
    ) {
      return (
        <span key={i} className="text-[#34D399]">
          {tok}
        </span>
      );
    }
    return (
      <span key={i} className="text-[#F4F4F5]">
        {tok}
      </span>
    );
  });
}

function AmbientTypingEditor({ snippets, speedMs = 28, startDelayMs = 0 }) {
  const [snippetIdx, setSnippetIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const activeSnippet = snippets[snippetIdx];

  useEffect(() => {
    let timeoutId;
    let intervalId;

    const startTyping = () => {
      intervalId = setInterval(() => {
        setCharCount((prev) => {
          if (prev >= activeSnippet.code.length) {
            clearInterval(intervalId);
            setCompleted(true);
            timeoutId = setTimeout(() => {
              setCompleted(false);
              setCharCount(0);
              setSnippetIdx((idx) => (idx + 1) % snippets.length);
            }, 2400);
            return prev;
          }
          return prev + 1;
        });
      }, speedMs);
    };

    const delayId = setTimeout(startTyping, startDelayMs);

    return () => {
      clearTimeout(delayId);
      clearTimeout(timeoutId);
      clearInterval(intervalId);
    };
  }, [snippetIdx, activeSnippet.code.length, snippets.length, speedMs, startDelayMs]);

  const visibleText = activeSnippet.code.slice(0, charCount);
  const lines = visibleText.split('\n');

  return (
    <div className="w-full rounded-2xl bg-[#0d0d10]/90 border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.85),0_0_50px_rgba(255,107,26,0.08)] overflow-hidden backdrop-blur-md">
      {/* Editor Top Bar */}
      <div className="px-4 py-2.5 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff6b1a]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
          <span className="ml-2 font-mono text-xs text-zinc-200 font-medium">
            {activeSnippet.filename}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 font-mono text-[10px] font-semibold text-emerald-400 uppercase tracking-wider shadow-[0_0_12px_rgba(16,185,129,0.25)]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          LIVE DUEL
        </span>
      </div>

      {/* Code Body */}
      <div className="p-4 font-mono text-[11.5px] leading-relaxed min-h-[230px]">
        {lines.map((line, idx) => {
          const isCurrentLine = idx === lines.length - 1;
          return (
            <div
              key={idx}
              className={`flex px-1 -mx-1 rounded ${isCurrentLine ? 'bg-[#ff6b1a]/10' : ''}`}
            >
              <span className="w-6 text-zinc-600 select-none shrink-0 text-right pr-3">
                {idx + 1}
              </span>
              <span className="whitespace-pre-wrap break-all">
                {highlightCodeLine(line)}
                {isCurrentLine && (
                  <span className="inline-block w-2 h-4 bg-amber-400 shadow-[0_0_8px_#ff6b1a] ml-0.5 align-middle animate-pulse" />
                )}
              </span>
            </div>
          );
        })}
      </div>

      {/* Status Footer */}
      {completed ? (
        <div className="px-4 py-2 border-t border-emerald-500/20 bg-emerald-500/10 flex items-center justify-between min-h-[36px]">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-emerald-400">
            <CheckCircle2 size={13} />
            <span>{activeSnippet.badge}</span>
          </span>
        </div>
      ) : (
        <div className="px-4 py-2 border-t border-white/[0.06] bg-black/40 flex items-center justify-between min-h-[36px]">
          <span className="font-mono text-[10px] text-zinc-400">
            Running test suite...
          </span>
        </div>
      )}
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const { loginAsGuest, loginWithGoogle, loginWithGithub } = useAuth();

  const [username, setUsername] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleGuestSubmit = (e) => {
    e.preventDefault();
    if (isAuthenticating) return;

    setIsAuthenticating(true);
    setTimeout(() => {
      loginAsGuest(username.trim() || 'alex_dev');
      setIsAuthenticating(false);
      navigate('/lobby');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#040406] text-zinc-100 relative flex flex-col overflow-hidden">
      {/* Live Animated Background: Real-Time Coding Challenge Typing */}
      <div
        className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0"
        aria-hidden="true"
      >
        {/* Top-Left / Left Ambient IDE Window */}
        <div className="hidden md:block absolute top-20 left-6 lg:left-12 w-[420px] xl:w-[460px] opacity-85 -rotate-1">
          <AmbientTypingEditor snippets={LEFT_SNIPPETS} speedMs={26} startDelayMs={0} />
        </div>

        {/* Bottom-Right / Right Ambient IDE Window */}
        <div className="hidden md:block absolute bottom-12 right-6 lg:right-12 w-[420px] xl:w-[460px] opacity-85 rotate-1">
          <AmbientTypingEditor snippets={[RIGHT_SNIPPET]} speedMs={34} startDelayMs={450} />
        </div>

        {/* Center Vignette Protection */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 460px 560px at center, rgba(4,4,6,0.92) 0%, rgba(4,4,6,0.25) 70%, rgba(4,4,6,0.15) 100%)'
          }}
        />
      </div>

      {/* Top Header Bar */}
      <header className="relative z-10 w-full">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 text-decoration-none">
            <div className="w-8 h-8 rounded-full bg-[#ff6b1a] text-[#040406] flex items-center justify-center shadow-[0_0_18px_rgba(255,107,26,0.45)]">
              <Code2 size={17} />
            </div>
            <span className="font-sans text-base font-bold text-white tracking-tight">
              CodeBattle
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Center Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-md w-full mx-auto relative bg-[#0d0d10]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
          {/* Subtle Warm Amber Top Hairline Glow */}
          <div
            className="absolute top-0 left-0 right-0 h-[1px] pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255, 107, 26, 0.6) 50%, transparent 100%)'
            }}
          />

          {/* Card Header */}
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-11 h-11 rounded-xl bg-[#ff6b1a]/10 border border-[#ff6b1a]/30 text-[#ff6b1a] flex items-center justify-center mb-4">
              <Terminal size={20} />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight mb-1.5">
              Sign in to CodeBattle
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Enter the arena to solve algorithmic challenges and compete in live 1v1 duels.
            </p>
          </div>

          {/* OAuth Buttons */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={loginWithGithub}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#ff6b1a]/45 text-sm font-medium text-white transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                <span>Continue with GitHub</span>
              </div>
              <ChevronRight size={16} className="text-zinc-500" />
            </button>

            <button
              type="button"
              onClick={loginWithGoogle}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#ff6b1a]/45 text-sm font-medium text-white transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.9 0 3.6.65 4.94 1.92l3.7-3.7C18.4 1.19 15.47 0 12 0 7.31 0 3.25 2.69 1.28 6.61l4.31 3.34C6.62 6.86 9.09 5.04 12 5.04z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.45c-.28 1.48-1.12 2.74-2.38 3.58l3.69 2.86c2.16-1.99 3.73-4.92 3.73-8.68z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.59 14.05A7.19 7.19 0 0 1 5.21 12c0-.71.13-1.4.38-2.05L1.28 6.61A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.31-3.34z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.69-2.86c-1.07.72-2.44 1.15-4.26 1.15-2.91 0-5.38-1.82-6.41-4.38l-4.31 3.34C3.25 21.31 7.31 24 12 24z"
                  />
                </svg>
                <span>Continue with Google</span>
              </div>
              <ChevronRight size={16} className="text-zinc-500" />
            </button>
          </div>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-[1px] flex-1 bg-white/[0.08]" />
            <span className="text-xs text-zinc-500">or continue as guest</span>
            <div className="h-[1px] flex-1 bg-white/[0.08]" />
          </div>

          {/* Guest Access Form */}
          <form onSubmit={handleGuestSubmit}>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username (e.g. alex_dev)"
              className="w-full px-4 py-3 rounded-xl bg-[#040406] border border-white/10 focus:border-[#ff6b1a] focus:outline-none text-sm text-white placeholder:text-zinc-500"
            />
            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full mt-3 py-3 px-4 rounded-xl bg-gradient-to-r from-[#ff7a29] to-[#ff5500] hover:brightness-110 text-white font-semibold text-sm transition-all shadow-lg shadow-[#ff5500]/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {isAuthenticating ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Continue as Guest</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
