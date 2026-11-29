import React from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Terminal,
  Cpu,
  ShieldCheck,
  Github,
  Trophy,
  BarChart2,
  Sparkles,
  ExternalLink,
  Layers,
  Activity,
  Heart,
  BookOpen,
  Zap
} from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#0d1117] text-[#57606a] dark:text-[#8b949e] transition-colors duration-200">
      {/* Upper Footer: Multi-column Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Col 1 & 2: Brand Identity & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-xs">
                <Code2 className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-[#1f2328] dark:text-[#f0f6fc]">
                AI Code Evolution Lab
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                GV2
              </span>
            </div>

            <p className="text-xs text-[#57606a] dark:text-[#8b949e] leading-relaxed max-w-sm">
              Next-generation algorithmic benchmarking, AI-guided asymptotic complexity synthesis, and hardware-isolated Linux execution sandbox.
            </p>

            {/* Live Operational Status Badge */}
            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] text-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="font-semibold text-[#1f2328] dark:text-[#f0f6fc] text-[11px]">
                  All Systems Operational
                </span>
                <span className="text-[#d0d7de] dark:text-[#30363d]">&bull;</span>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                  &lt;8ms Sandbox Latency
                </span>
              </div>
            </div>

            {/* Tech Badges Row */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded-md bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de]/60 dark:border-[#30363d] flex items-center gap-1">
                <Cpu className="w-3 h-3 text-indigo-500" />
                Linux cgroups-v2
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de]/60 dark:border-[#30363d] flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Gemini 2.5 AI
              </span>
            </div>
          </div>

          {/* Col 3: Practice & Learn */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1f2328] dark:text-[#f0f6fc] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#0969da] dark:text-[#58a6ff]" />
              Practice & Arena
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  to="/problems"
                  className="hover:text-[#0969da] dark:hover:text-[#58a6ff] transition flex items-center gap-1.5"
                >
                  <span>Problem Catalog</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                    128+
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="hover:text-[#0969da] dark:hover:text-[#58a6ff] transition flex items-center gap-1.5"
                >
                  <span>Daily AI Boss Fight</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold">
                    HOT
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/algorithms"
                  className="hover:text-[#0969da] dark:hover:text-[#58a6ff] transition flex items-center gap-1.5"
                >
                  <span>Algorithm Visualizer</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/leaderboard"
                  className="hover:text-[#0969da] dark:hover:text-[#58a6ff] transition flex items-center gap-1.5"
                >
                  <span>Competitive Rankings</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/developers"
                  className="hover:text-[#0969da] dark:hover:text-[#58a6ff] transition flex items-center gap-1.5"
                >
                  <span>Developer Directory</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Engine Architecture */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1f2328] dark:text-[#f0f6fc] flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              Engine Architecture
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <span className="text-[#1f2328] dark:text-[#f0f6fc] font-medium block">
                  Hardware Sandbox Isolation
                </span>
                <span className="text-[11px] text-[#57606a] dark:text-[#8b949e]">
                  Seccomp filters & namespace jails
                </span>
              </li>
              <li>
                <span className="text-[#1f2328] dark:text-[#f0f6fc] font-medium block">
                  Deterministic Judge
                </span>
                <span className="text-[11px] text-[#57606a] dark:text-[#8b949e]">
                  Sub-millisecond high-precision timer
                </span>
              </li>
              <li>
                <span className="text-[#1f2328] dark:text-[#f0f6fc] font-medium block">
                  Multi-Language Drivers
                </span>
                <span className="text-[11px] text-[#57606a] dark:text-[#8b949e]">
                  Python, C++20, Java 17, Node.js
                </span>
              </li>
              <li>
                <span className="text-[#1f2328] dark:text-[#f0f6fc] font-medium block">
                  AI Solution Synthesis
                </span>
                <span className="text-[11px] text-[#57606a] dark:text-[#8b949e]">
                  Automatic Big-O AST verification
                </span>
              </li>
            </ul>
          </div>

          {/* Col 5: Community & Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1f2328] dark:text-[#f0f6fc] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Community & Safety
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  to="/profile?tab=activity"
                  className="hover:text-[#0969da] dark:hover:text-[#58a6ff] transition flex items-center gap-1.5"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>Mastery Badges & Trophies</span>
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/mohankunjam25-hue/AiCA"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#0969da] dark:hover:text-[#58a6ff] transition flex items-center gap-1.5"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub Repository</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                </a>
              </li>
              <li>
                <span className="flex items-center gap-1 text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Zero Data Leakage Policy</span>
                </span>
              </li>
              <li>
                <span className="flex items-center gap-1 text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span>Audited Compiler Sandboxes</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Socials */}
      <div className="border-t border-[#d0d7de] dark:border-[#30363d] bg-[#f6f8fa] dark:bg-[#161b22]/70 py-5 pb-20 md:pb-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[#57606a] dark:text-[#8b949e]">
            <span>&copy; {currentYear} AI Code Evolution Lab (AiCA).</span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">&bull;</span>
            <span className="flex items-center gap-1">
              Engineered with <Heart className="w-3 h-3 text-rose-500 fill-rose-500 inline" /> for ambitious developers.
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs font-medium">
            <Link to="/problems" className="hover:text-[#1f2328] dark:hover:text-[#f0f6fc] transition">
              Problems
            </Link>
            <Link to="/algorithms" className="hover:text-[#1f2328] dark:hover:text-[#f0f6fc] transition">
              Visualizer
            </Link>
            <Link to="/leaderboard" className="hover:text-[#1f2328] dark:hover:text-[#f0f6fc] transition">
              Rankings
            </Link>
            <a
              href="https://github.com/mohankunjam25-hue/AiCA"
              target="_blank"
              rel="noreferrer"
              className="text-[#1f2328] dark:text-[#f0f6fc] hover:text-[#0969da] dark:hover:text-[#58a6ff] transition flex items-center gap-1 font-semibold"
            >
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
