import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Flame,
  Code2,
  Trophy,
  ArrowRight,
  User as UserIcon,
  Sparkles,
  Layers,
  History,
  TrendingUp,
  GitCommit,
  ExternalLink,
  Loader2,
  Compass,
  ArrowUpRight,
  Swords,
  Skull,
  Zap,
  RefreshCw,
  Clock
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useDataCacheStore } from '../store/useDataCacheStore';
import { toast } from '../store/useToastStore';
import { getErrorMessage } from '../utils/errorUtils';
import { DataFetchErrorCard } from '../components/ui/DataFetchErrorCard';
import { api } from '../services/api';

interface SubmissionItem {
  id: string;
  problemId: string;
  problemTitle: string;
  language: string;
  verdict: string;
  executionTimeMs?: number;
  memoryUsedKb?: number;
  compositeScore?: number;
  createdAt: string;
}

interface CatalogProblem {
  id: string;
  title: string;
  slug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
  totalSubmissions?: number;
  acceptanceRate?: number;
}

interface DailyBossData {
  boss: {
    id: string;
    title: string;
    slug: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    tags: string[];
    description: string;
    constraints: string[];
    examples: Array<{ input: string; output: string; explanation?: string }>;
    timeLimitMs: number;
    memoryLimitKb: number;
    totalTestCases: number;
  };
  isDefeated: boolean;
  userSubmission?: {
    executionTimeMs?: number;
    memoryUsedKb?: number;
    compositeScore?: number;
    language?: string;
    submittedAt?: string;
  };
  resetCountdown: {
    hours: number;
    minutes: number;
    formatted: string;
  };
  reward: {
    xp: number;
    ratingGain: string;
    badge: string;
  };
}

interface DashboardCacheData {
  submissions: SubmissionItem[];
  catalogProblems: CatalogProblem[];
  activityMap: Record<string, number>;
  dailyBoss?: DailyBossData | null;
  stats: {
    solved: number;
    total: number;
    streak: number;
    longestStreak: number;
  };
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const cacheKey = `dashboard_data_${user?.id || 'anon'}`;
  const initialCache = useDataCacheStore.getState().get<DashboardCacheData>(cacheKey);

  const [submissions, setSubmissions] = useState<SubmissionItem[]>(initialCache?.submissions || []);
  const [catalogProblems, setCatalogProblems] = useState<CatalogProblem[]>(initialCache?.catalogProblems || []);
  const [activityMap, setActivityMap] = useState<Record<string, number>>(initialCache?.activityMap || {});
  const [dailyBoss, setDailyBoss] = useState<DailyBossData | null>(initialCache?.dailyBoss || null);
  const [isSummoningBoss, setIsSummoningBoss] = useState<boolean>(false);
  const [stats, setStats] = useState(
    initialCache?.stats || {
      solved: profile?.problemsSolved || 0,
      total: profile?.totalSubmissions || 0,
      streak: profile?.currentStreak || 0,
      longestStreak: 0
    }
  );
  // Instant render without loader if cache exists
  const [loading, setLoading] = useState(!initialCache);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    // If we already have fresh cached data, avoid redundant network requests
    const freshCache = useDataCacheStore.getState().get<DashboardCacheData>(cacheKey, 60 * 1000);
    if (freshCache && submissions.length > 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setFetchError(null);
    try {
      const [subRes, heatRes, probRes, bossRes] = await Promise.allSettled([
        api.get('/submissions/my?limit=8'),
        api.get('/submissions/activity-heatmap'),
        api.get('/problems?page=1&limit=15&sortBy=latest'),
        api.get('/daily-boss')
      ]);

      const allRejected =
        subRes.status === 'rejected' &&
        probRes.status === 'rejected' &&
        heatRes.status === 'rejected';

      if (allRejected) {
        setFetchError('Unable to synchronize your dashboard data. Please verify your connection.');
      }

      let updatedSubs = submissions;
      let updatedProblems = catalogProblems;
      let updatedMap = activityMap;
      let updatedStats = stats;
      let updatedBoss = dailyBoss;

      if (subRes.status === 'fulfilled' && subRes.value.data?.data?.submissions) {
        updatedSubs = subRes.value.data.data.submissions;
        setSubmissions(updatedSubs);
      }
      if (heatRes.status === 'fulfilled' && heatRes.value.data?.data) {
        const h = heatRes.value.data.data;
        updatedStats = {
          solved: h.problemsSolved ?? profile?.problemsSolved ?? 0,
          total: h.totalSubmissions ?? profile?.totalSubmissions ?? 0,
          streak: h.currentStreak ?? profile?.currentStreak ?? 0,
          longestStreak: h.longestStreak ?? 0
        };
        setStats(updatedStats);
        if (h.activityByDate) {
          updatedMap = h.activityByDate;
          setActivityMap(updatedMap);
        }
      }
      if (probRes.status === 'fulfilled' && probRes.value.data?.data?.problems) {
        updatedProblems = probRes.value.data.data.problems;
        setCatalogProblems(updatedProblems);
      }
      if (bossRes.status === 'fulfilled' && bossRes.value.data?.data) {
        updatedBoss = bossRes.value.data.data;
        setDailyBoss(updatedBoss);
      }

      // Save fresh snapshot to in-memory cache
      useDataCacheStore.getState().set<DashboardCacheData>(cacheKey, {
        submissions: updatedSubs,
        catalogProblems: updatedProblems,
        activityMap: updatedMap,
        dailyBoss: updatedBoss,
        stats: updatedStats
      });
    } catch (err) {
      console.warn('[Dashboard] Could not load live metrics:', err);
      setFetchError('Unable to synchronize live dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  const handleSummonBoss = async () => {
    setIsSummoningBoss(true);
    try {
      const res = await api.post('/daily-boss/summon', {});
      toast.success(res.data?.message || 'A ferocious new AI Boss has entered the Arena!');
      const refreshed = await api.get('/daily-boss');
      if (refreshed.data?.data) {
        setDailyBoss(refreshed.data.data);
      }
    } catch (err: any) {
      toast.error(getErrorMessage(err, 'Failed to summon AI Boss'));
    } finally {
      setIsSummoningBoss(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [cacheKey, profile]);

  // Generate 15-week (105 days) GitHub style contribution punchcard
  const { contributionDays, totalPeriodActivity } = useMemo(() => {
    const days: { date: string; count: number; dayOfWeek: number }[] = [];
    const today = new Date();
    const currentDayOfWeek = today.getDay();
    const daysToAdd = 6 - currentDayOfWeek;
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + daysToAdd);

    const totalDays = 15 * 7; // 15 columns of 7 days
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - (totalDays - 1));

    let totalCount = 0;
    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const count = activityMap[dateStr] || 0;
      totalCount += count;
      days.push({
        date: dateStr,
        count,
        dayOfWeek: d.getDay()
      });
    }

    return { contributionDays: days, totalPeriodActivity: totalCount };
  }, [activityMap]);

  // GitHub contribution square color generator
  const getCellColor = (count: number) => {
    if (count === 0) {
      return 'bg-[#ebedf0] dark:bg-[#161b22] border border-[#d0d7de]/40 dark:border-[#30363d]/60';
    }
    if (count <= 2) {
      return 'bg-[#9be9a8] dark:bg-[#0e4429] border border-[#4ac26b]/40 dark:border-[#006d32]/40';
    }
    if (count <= 4) {
      return 'bg-[#40c463] dark:bg-[#006d32] border border-[#2ea043]/40 dark:border-[#26a641]/40';
    }
    if (count <= 6) {
      return 'bg-[#30a14e] dark:bg-[#26a641] border border-[#238636]/40 dark:border-[#39d353]/40';
    }
    return 'bg-[#216e39] dark:bg-[#39d353] border border-[#1a7f37]/40 dark:border-[#56d364]/40';
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'EASY':
        return 'text-[#1a7f37] dark:text-[#3fb950] bg-[#dafbe1] dark:bg-[#2ea04326] border-[#4ac26b66] dark:border-[#2ea0434d]';
      case 'MEDIUM':
        return 'text-[#9a6700] dark:text-[#d29922] bg-[#fff8c5] dark:bg-[#bb800926] border-[#d4a72c66] dark:border-[#bb80094d]';
      case 'HARD':
        return 'text-[#cf222e] dark:text-[#f85149] bg-[#ffebe9] dark:bg-[#f8514926] border-[#ff818266] dark:border-[#f851494d]';
      default:
        return 'text-[#57606a] dark:text-[#8b949e] bg-[#f6f8fa] dark:bg-[#21262d] border-[#d0d7de] dark:border-[#30363d]';
    }
  };

  const getDifficultyDot = (diff: string) => {
    switch (diff) {
      case 'EASY':
        return 'bg-[#2ea043]';
      case 'MEDIUM':
        return 'bg-[#bb8009]';
      case 'HARD':
        return 'bg-[#f85149]';
      default:
        return 'bg-[#8b949e]';
    }
  };

  // Identify recommended challenges: catalog problems not yet accepted
  const acceptedProblemTitles = new Set(
    submissions.filter((s) => s.verdict === 'ACCEPTED').map((s) => s.problemTitle)
  );

  const recommendedChallenges = catalogProblems
    .filter((p) => !acceptedProblemTitles.has(p.title))
    .slice(0, 3);

  // Compute accuracy rate
  const acceptedCount = submissions.filter((s) => s.verdict === 'ACCEPTED').length;
  const accuracyRate = stats.total > 0 ? Math.round((acceptedCount / stats.total) * 100) : 0;
  const catalogTotal = catalogProblems.length || 8;
  const completionPercentage = Math.round((stats.solved / catalogTotal) * 100);
  const isAllCompleted = catalogTotal > 0 && stats.solved >= catalogTotal;

  // Dynamically compute topic mastery from catalog problems and solved set
  const topicMasteryList = useMemo(() => {
    const topicMap: Record<string, { total: number; solved: number }> = {};
    for (const p of catalogProblems) {
      const isSolved = acceptedProblemTitles.has(p.title);
      const tags = p.tags && p.tags.length > 0 ? p.tags : ['Algorithms'];
      for (const t of tags) {
        if (!topicMap[t]) topicMap[t] = { total: 0, solved: 0 };
        topicMap[t].total += 1;
        if (isSolved) topicMap[t].solved += 1;
      }
    }

    const items = Object.entries(topicMap)
      .map(([name, data]) => ({
        name,
        total: data.total,
        solved: data.solved,
        percent: isAllCompleted
          ? 100
          : data.total > 0
          ? Math.round((data.solved / data.total) * 100)
          : 0
      }))
      .filter((i) => i.total >= 1)
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);

    if (items.length >= 2) return items;

    return [
      { name: 'Arrays & Two Pointers', percent: isAllCompleted ? 100 : Math.min(100, Math.round(completionPercentage * 1.1)) },
      { name: 'Strings & Hashing', percent: isAllCompleted ? 100 : Math.min(100, Math.round(completionPercentage * 0.95)) },
      { name: 'Control Flow & Logic', percent: isAllCompleted ? 100 : Math.min(100, Math.round(completionPercentage * 1.05)) },
      { name: 'Asymptotic Optimization', percent: isAllCompleted ? 100 : Math.min(100, Math.round(completionPercentage * 0.8)) }
    ];
  }, [catalogProblems, acceptedProblemTitles, isAllCompleted, completionPercentage]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Network / Synchronization Alert */}
      {fetchError && (
        <DataFetchErrorCard
          compact
          message={fetchError}
          onRetry={fetchDashboardData}
          isRetrying={loading}
        />
      )}

      {/* 1. Header Strip: Clean Profile Bar (Zero Black Gimmick Banner) */}
      <div className="p-4 sm:p-5 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* User Identity */}
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={user?.username}
                className="w-12 h-12 rounded-full object-cover border border-[#d0d7de] dark:border-[#30363d]"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#f6f8fa] dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-[#0969da] dark:text-[#58a6ff]" />
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#2ea043] ring-2 ring-white dark:ring-[#161b22]" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-[#1f2328] dark:text-[#f0f6fc] tracking-tight">
                {profile?.fullName || user?.username || 'Developer'}
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#dafbe1] dark:bg-[#2ea04326] text-[#1a7f37] dark:text-[#3fb950] border border-[#4ac26b66] dark:border-[#2ea0434d] font-semibold">
                GV2 {user?.role || 'STUDENT'}
              </span>
            </div>
            <p className="text-xs text-[#57606a] dark:text-[#8b949e] font-mono mt-0.5">
              @{user?.username || 'student'} &bull; Real-time algorithmic performance & code evaluation workspace
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/profile"
            className="px-3 py-1.5 rounded-md text-xs font-semibold border border-[#d0d7de] dark:border-[#30363d] bg-[#f6f8fa] dark:bg-[#21262d] text-[#1f2328] dark:text-[#f0f6fc] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] transition"
          >
            Profile Settings
          </Link>
          {isAllCompleted ? (
            <Link
              to={dailyBoss?.boss?.slug ? `/workspace/${dailyBoss.boss.slug}` : '/problems'}
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white shadow-xs transition flex items-center gap-1.5"
            >
              <Swords className="w-3.5 h-3.5 text-white" />
              Slay Daily Boss
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <Link
              to="/problems"
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-[#1f883d] dark:bg-[#238636] hover:bg-[#1a7f37] dark:hover:bg-[#2ea043] text-white shadow-xs transition flex items-center gap-1.5"
            >
              Solve Next Problem
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* 1.5 Active Daily AI Boss Fight Arena Banner */}
      {dailyBoss && (
        <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-r from-red-500/10 via-amber-500/10 to-purple-500/10 border-2 border-red-500/30 dark:border-red-500/40 shadow-sm relative overflow-hidden flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Swords className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold bg-red-600 text-white tracking-wider flex items-center gap-1 shadow-2xs">
                  <Skull className="w-3 h-3" />
                  DAILY AI BOSS FIGHT
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                  L6 HARD &bull; DUAL-ORACLE
                </span>
                <span className="text-[10px] font-mono text-[#57606a] dark:text-[#8b949e] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Resets in {dailyBoss.resetCountdown?.formatted || '24h'}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-[#1f2328] dark:text-[#f0f6fc] tracking-tight">
                {dailyBoss.boss.title}
              </h2>
              <p className="text-xs text-[#57606a] dark:text-[#8b949e] max-w-2xl leading-relaxed line-clamp-2">
                {dailyBoss.boss.description.split('\n')[0]}
              </p>
              {dailyBoss.isDefeated && dailyBoss.userSubmission && (
                <div className="flex items-center gap-3 text-xs font-mono text-[#1a7f37] dark:text-[#3fb950] font-semibold pt-0.5">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    BOSS DEFEATED TODAY!
                  </span>
                  <span className="text-[#57606a] dark:text-[#8b949e]">
                    Runtime: {dailyBoss.userSubmission.executionTimeMs}ms
                  </span>
                  <span className="text-[#57606a] dark:text-[#8b949e]">
                    Score: {dailyBoss.userSubmission.compositeScore} pts
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={handleSummonBoss}
              disabled={isSummoningBoss}
              className="px-3 py-2 rounded-md text-xs font-semibold bg-white dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] text-[#1f2328] dark:text-[#f0f6fc] hover:border-[#8250df] hover:text-[#8250df] transition flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
              title="Summon a fresh AI Boss problem with dual-oracle validation"
            >
              {isSummoningBoss ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5 text-[#8250df]" />
              )}
              Summon New Duel
            </button>

            <Link
              to={`/workspace/${dailyBoss.boss.slug}`}
              className={`px-4 py-2 rounded-md text-xs font-bold text-white shadow-xs transition flex items-center gap-1.5 ${
                dailyBoss.isDefeated
                  ? 'bg-[#1f883d] dark:bg-[#238636] hover:bg-[#1a7f37] dark:hover:bg-[#2ea043]'
                  : 'bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              {dailyBoss.isDefeated ? 'Replay Boss Duel' : 'Enter Boss Arena & Slay'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* 2. Key Metrics Row: 4 Compact GitHub Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Tile 1: Solved */}
        <div className="p-4 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#57606a] dark:text-[#8b949e]">
            <span className="text-xs font-bold uppercase tracking-wider">Problems Solved</span>
            <CheckCircle2 className="w-4 h-4 text-[#1a7f37] dark:text-[#3fb950]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#1f2328] dark:text-[#f0f6fc]">
              {stats.solved}
            </span>
            <span className="text-xs text-[#57606a] dark:text-[#8b949e] font-mono">
              / {catalogTotal} {isAllCompleted ? 'Mastered' : 'challenges'}
            </span>
            {isAllCompleted && (
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800 ml-auto flex items-center gap-1 animate-pulse">
                <Swords className="w-3 h-3" />
                BOSS ARENA
              </span>
            )}
          </div>
          <div className="w-full bg-[#eaeef2] dark:bg-[#21262d] h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isAllCompleted
                  ? 'bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500'
                  : 'bg-[#2ea043]'
              }`}
              style={{ width: `${Math.min(100, Math.max(5, completionPercentage))}%` }}
            />
          </div>
          {isAllCompleted && (
            <p className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Prestige Tier: Un-Googleable AI Boss Fights
            </p>
          )}
        </div>

        {/* Tile 2: Executions */}
        <div className="p-4 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#57606a] dark:text-[#8b949e]">
            <span className="text-xs font-bold uppercase tracking-wider">Sandbox Runs</span>
            <Code2 className="w-4 h-4 text-[#0969da] dark:text-[#58a6ff]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#1f2328] dark:text-[#f0f6fc]">
              {stats.total}
            </span>
            <span className="text-xs text-[#57606a] dark:text-[#8b949e] font-mono">
              evaluations
            </span>
          </div>
          <p className="text-[11px] text-[#57606a] dark:text-[#8b949e] truncate font-mono">
            Linux Kernel Ephemeral Sandbox
          </p>
        </div>

        {/* Tile 3: Streak */}
        <div className="p-4 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#57606a] dark:text-[#8b949e]">
            <span className="text-xs font-bold uppercase tracking-wider">Active Streak</span>
            <Flame className="w-4 h-4 text-[#d29922]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#1f2328] dark:text-[#f0f6fc]">
              {stats.streak}
            </span>
            <span className="text-xs text-[#57606a] dark:text-[#8b949e] font-mono">
              Days active
            </span>
          </div>
          <p className="text-[11px] text-[#57606a] dark:text-[#8b949e] font-mono">
            Best Record: {stats.longestStreak} Days
          </p>
        </div>

        {/* Tile 4: Accuracy */}
        <div className="p-4 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[#57606a] dark:text-[#8b949e]">
            <span className="text-xs font-bold uppercase tracking-wider">Acceptance Rate</span>
            <Trophy className="w-4 h-4 text-[#9a6700] dark:text-[#d29922]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#1f2328] dark:text-[#f0f6fc]">
              {accuracyRate}%
            </span>
            <span className="text-xs text-[#57606a] dark:text-[#8b949e] font-mono">
              {acceptedCount} accepted
            </span>
          </div>
          <p className="text-[11px] text-[#57606a] dark:text-[#8b949e] font-mono">
            Deterministic AST Validated
          </p>
        </div>
      </div>

      {/* 3. Main Two-Column Layout (Left 65% / Right 35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* A. GitHub Style Contribution Heatmap Card */}
          <div className="p-4 sm:p-5 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitCommit className="w-4 h-4 text-[#0969da] dark:text-[#58a6ff]" />
                <h2 className="text-sm font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                  Code Activity & Submission Punchcard
                </h2>
              </div>
              <span className="text-xs font-mono text-[#57606a] dark:text-[#8b949e]">
                {totalPeriodActivity} runs in last 15 weeks
              </span>
            </div>

            {/* Contribution Squares Grid */}
            <div className="overflow-x-auto pb-1 pt-2">
              <div className="inline-grid grid-rows-7 grid-flow-col gap-1 min-w-[500px]">
                {contributionDays.map((d) => (
                  <div
                    key={d.date}
                    className={`w-3.5 h-3.5 rounded-xs transition-colors cursor-pointer ${getCellColor(
                      d.count
                    )}`}
                    title={`${d.count} submission${d.count === 1 ? '' : 's'} on ${new Date(
                      d.date
                    ).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}`}
                  />
                ))}
              </div>
            </div>

            {/* Heatmap Legend */}
            <div className="flex items-center justify-between pt-2 border-t border-[#d0d7de]/60 dark:border-[#30363d]/60 text-[11px] text-[#57606a] dark:text-[#8b949e]">
              <span>Daily execution density</span>
              <div className="flex items-center gap-1.5">
                <span>Less</span>
                <span className="w-3 h-3 rounded-xs bg-[#ebedf0] dark:bg-[#161b22] border border-[#d0d7de]/40 dark:border-[#30363d]/60" />
                <span className="w-3 h-3 rounded-xs bg-[#9be9a8] dark:bg-[#0e4429]" />
                <span className="w-3 h-3 rounded-xs bg-[#40c463] dark:bg-[#006d32]" />
                <span className="w-3 h-3 rounded-xs bg-[#30a14e] dark:bg-[#26a641]" />
                <span className="w-3 h-3 rounded-xs bg-[#216e39] dark:bg-[#39d353]" />
                <span>More</span>
              </div>
            </div>
          </div>

          {/* B. Recent Submissions: Flush GitHub Commit-List Style */}
          <div className="rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs overflow-hidden">
            <div className="p-3.5 sm:p-4 border-b border-[#d0d7de] dark:border-[#30363d] flex items-center justify-between bg-[#f6f8fa] dark:bg-[#161b22]">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#57606a] dark:text-[#8b949e]" />
                <h3 className="text-sm font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                  Recent Submission History
                </h3>
              </div>
              <Link
                to="/profile"
                className="text-xs font-semibold text-[#0969da] dark:text-[#58a6ff] hover:underline flex items-center gap-1"
              >
                Complete History
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-[#57606a] dark:text-[#8b949e]">
                <Loader2 className="w-6 h-6 animate-spin mb-2" />
                <p className="text-xs font-mono">Syncing submissions...</p>
              </div>
            ) : submissions.length === 0 ? (
              <div className="py-12 px-4 text-center space-y-2">
                <Code2 className="w-8 h-8 text-[#8c959f] mx-auto" />
                <h4 className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                  No Submissions Recorded Yet
                </h4>
                <p className="text-xs text-[#57606a] dark:text-[#8b949e] max-w-sm mx-auto">
                  Pick a problem from the catalog to run your first benchmark.
                </p>
                <div className="pt-2">
                  <Link
                    to="/problems"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1f883d] dark:bg-[#238636] text-white text-xs font-semibold hover:bg-[#1a7f37] dark:hover:bg-[#2ea043] transition"
                  >
                    Browse Catalog
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[#d0d7de] dark:divide-[#30363d]">
                {submissions.map((sub) => {
                  const isAccepted = sub.verdict === 'ACCEPTED';
                  const formattedDate = new Date(sub.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  });

                  return (
                    <div
                      key={sub.id}
                      className="p-3 sm:px-4 sm:py-3 flex items-center justify-between text-xs hover:bg-[#f6f8fa] dark:hover:bg-[#21262d]/50 transition group"
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-3">
                        {isAccepted ? (
                          <CheckCircle2 className="w-4 h-4 text-[#1a7f37] dark:text-[#3fb950] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#cf222e] dark:text-[#f85149] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <Link
                            to={`/workspace/${sub.problemId}`}
                            className="font-semibold text-xs text-[#1f2328] dark:text-[#f0f6fc] hover:text-[#0969da] dark:hover:text-[#58a6ff] transition truncate block"
                          >
                            {sub.problemTitle}
                          </Link>
                          <div className="flex items-center gap-2 text-[#57606a] dark:text-[#8b949e] font-mono text-[10px] mt-0.5">
                            <span className="px-1.5 py-0.2 rounded bg-[#f6f8fa] dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] font-semibold">
                              {sub.language}
                            </span>
                            <span>&bull;</span>
                            <span>{formattedDate}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-right shrink-0 font-mono">
                        <div className="hidden sm:block">
                          <span className="text-[#1f2328] dark:text-[#e6edf3] font-bold block text-xs">
                            {sub.executionTimeMs != null ? `${sub.executionTimeMs}ms` : '--'}
                          </span>
                          <span className="text-[#57606a] dark:text-[#8b949e] text-[10px]">
                            {sub.memoryUsedKb != null
                              ? `${Math.round(sub.memoryUsedKb / 1024)}MB`
                              : '--'}
                          </span>
                        </div>
                        <span
                          className={`font-semibold px-2 py-0.5 rounded-full text-[10px] border ${
                            isAccepted
                              ? 'text-[#1a7f37] dark:text-[#3fb950] bg-[#dafbe1] dark:bg-[#2ea04326] border-[#4ac26b66] dark:border-[#2ea0434d]'
                              : 'text-[#cf222e] dark:text-[#f85149] bg-[#ffebe9] dark:bg-[#f8514926] border-[#ff818266] dark:border-[#f851494d]'
                          }`}
                        >
                          {sub.verdict}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Span 1) */}
        <div className="space-y-6">
          {/* C. Recommended Challenges / Mastery Quests */}
          <div className="rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs overflow-hidden">
            <div className="p-3.5 border-b border-[#d0d7de] dark:border-[#30363d] flex items-center justify-between bg-[#f6f8fa] dark:bg-[#161b22]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#9a6700] dark:text-[#d29922]" />
                <h3 className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc] uppercase tracking-wider">
                  {isAllCompleted ? 'Mastery Quests' : 'Recommended Challenges'}
                </h3>
              </div>
              {isAllCompleted && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-bold">
                  LEVEL 2
                </span>
              )}
            </div>

            <div className="p-3 space-y-2.5">
              {recommendedChallenges.length === 0 ? (
                <div className="space-y-2.5">
                  {/* Quest 1: Daily AI Boss Duel */}
                  <div className="p-3 rounded-md bg-[#fff8f7] dark:bg-[#1a0c0c] border border-red-200 dark:border-red-900/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <Swords className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                        <span className="font-bold text-xs text-[#1f2328] dark:text-[#f0f6fc] truncate">
                          {dailyBoss?.boss?.title || 'Daily AI Boss Duel'}
                        </span>
                      </div>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-950/60 border-red-300 dark:border-red-800">
                        BOSS HARD
                      </span>
                    </div>
                    <p className="text-[11px] text-[#57606a] dark:text-[#8b949e] leading-relaxed line-clamp-2">
                      {dailyBoss?.boss?.description
                        ? dailyBoss.boss.description.split('\n')[0]
                        : 'Conquer today’s un-Googleable AI synthesized algorithmic duel with dual-oracle validation.'}
                    </p>
                    <Link
                      to={dailyBoss?.boss?.slug ? `/workspace/${dailyBoss.boss.slug}` : '/problems'}
                      className="w-full flex items-center justify-center gap-1.5 py-1 text-center rounded-md bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white text-xs font-semibold shadow-2xs transition cursor-pointer"
                    >
                      <Swords className="w-3 h-3" />
                      {dailyBoss?.isDefeated ? 'Replay Boss Duel' : 'Slay Daily Boss'}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  {/* Quest 2: Asymptotic Refactoring */}
                  <div className="p-3 rounded-md bg-[#f6f8fa] dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <TrendingUp className="w-4 h-4 text-[#1a7f37] dark:text-[#3fb950] shrink-0" />
                        <span className="font-bold text-xs text-[#1f2328] dark:text-[#f0f6fc] truncate">
                          Asymptotic Refactoring Quest
                        </span>
                      </div>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border text-[#1a7f37] dark:text-[#3fb950] bg-[#dafbe1] dark:bg-[#2ea04326] border-[#4ac26b66] dark:border-[#2ea0434d]">
                        GRADE A+
                      </span>
                    </div>
                    <p className="text-[11px] text-[#57606a] dark:text-[#8b949e] leading-relaxed">
                      Revisit earlier solutions to optimize complexity from O(N²) to O(N) or O(1) space with AI Code Evolution feedback.
                    </p>
                    <Link
                      to={catalogProblems[0]?.slug ? `/workspace/${catalogProblems[0].slug}` : '/problems'}
                      className="w-full flex items-center justify-center gap-1.5 py-1 text-center rounded-md border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#21262d] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] text-[#1f2328] dark:text-[#f0f6fc] text-xs font-semibold transition cursor-pointer"
                    >
                      Refactor for Grade A+
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  {/* Quest 2: Visualizer */}
                  <div className="p-3 rounded-md bg-[#f6f8fa] dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <Compass className="w-4 h-4 text-[#0969da] dark:text-[#58a6ff] shrink-0" />
                        <span className="font-bold text-xs text-[#1f2328] dark:text-[#f0f6fc] truncate">
                          Interactive Algorithm Visualizer
                        </span>
                      </div>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border text-[#0969da] dark:text-[#58a6ff] bg-[#ddf4ff] dark:bg-[#0969da26] border-[#54aeff66] dark:border-[#0969da4d]">
                        ANIMATED
                      </span>
                    </div>
                    <p className="text-[11px] text-[#57606a] dark:text-[#8b949e] leading-relaxed">
                      Watch variable mutations, memory pointers, and recursion call-stacks frame-by-frame in real time.
                    </p>
                    <Link
                      to="/algorithms"
                      className="w-full flex items-center justify-center gap-1.5 py-1 text-center rounded-md border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#21262d] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] text-[#1f2328] dark:text-[#f0f6fc] text-xs font-semibold transition cursor-pointer"
                    >
                      Launch Visualizer
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  {/* Quest 3: Custom Practice Lab */}
                  <div className="p-3 rounded-md bg-[#f6f8fa] dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <Code2 className="w-4 h-4 text-[#8250df] dark:text-[#a371f7] shrink-0" />
                        <span className="font-bold text-xs text-[#1f2328] dark:text-[#f0f6fc] truncate">
                          Fork to Practice Lab
                        </span>
                      </div>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border text-[#8250df] dark:text-[#a371f7] bg-[#fbefff] dark:bg-[#8250df26] border-[#d2a8ff66] dark:border-[#8250df4d]">
                        SANDBOX
                      </span>
                    </div>
                    <p className="text-[11px] text-[#57606a] dark:text-[#8b949e] leading-relaxed">
                      Test custom edge-cases, edit test suites, and benchmark corner conditions in ephemeral sandboxes.
                    </p>
                    <Link
                      to="/problems"
                      className="w-full flex items-center justify-center gap-1.5 py-1 text-center rounded-md border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#21262d] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] text-[#1f2328] dark:text-[#f0f6fc] text-xs font-semibold transition cursor-pointer"
                    >
                      Browse Problems to Fork
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ) : (
                recommendedChallenges.map((prob) => (
                  <div
                    key={prob.id || prob.slug}
                    className="p-3 rounded-md bg-[#f6f8fa] dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${getDifficultyDot(
                            prob.difficulty
                          )}`}
                        />
                        <span className="font-bold text-xs text-[#1f2328] dark:text-[#f0f6fc] truncate">
                          {prob.title}
                        </span>
                      </div>
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border shrink-0 ${getDifficultyColor(
                          prob.difficulty
                        )}`}
                      >
                        {prob.difficulty}
                      </span>
                    </div>

                    {prob.tags && prob.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {prob.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] text-[#57606a] dark:text-[#8b949e]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <Link
                      to={`/workspace/${prob.slug}`}
                      className="w-full flex items-center justify-center gap-1.5 py-1 text-center rounded-md border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#21262d] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] text-[#1f2328] dark:text-[#f0f6fc] text-xs font-semibold transition"
                    >
                      Solve Challenge
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* D. Topic Mastery Breakdown */}
          <div className="p-4 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0969da] dark:text-[#58a6ff]" />
                <h3 className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc] uppercase tracking-wider">
                  Topic Mastery
                </h3>
              </div>
              {isAllCompleted && (
                <span className="text-[10px] font-mono font-bold text-[#1a7f37] dark:text-[#3fb950] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  100% MASTERED
                </span>
              )}
            </div>

            <div className="space-y-3 text-xs">
              {topicMasteryList.map((topic) => (
                <div key={topic.name}>
                  <div className="flex items-center justify-between text-[#57606a] dark:text-[#8b949e] font-mono mb-1">
                    <span className="truncate pr-2">{topic.name}</span>
                    <span className="font-semibold text-[#1f2328] dark:text-[#f0f6fc]">
                      {topic.percent}%
                    </span>
                  </div>
                  <div className="w-full bg-[#eaeef2] dark:bg-[#21262d] h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        topic.percent === 100
                          ? 'bg-[#2ea043]'
                          : topic.percent >= 50
                          ? 'bg-[#0969da]'
                          : 'bg-[#bb8009]'
                      }`}
                      style={{ width: `${Math.max(5, topic.percent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* E. Quick Platform Jump */}
          <div className="p-3.5 rounded-md bg-[#f6f8fa] dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] space-y-2 text-xs">
            <span className="font-bold text-[#57606a] dark:text-[#8b949e] text-[10px] uppercase tracking-wider">
              Quick Shortcuts
            </span>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/algorithms"
                className="p-2 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] hover:border-[#0969da] dark:hover:border-[#58a6ff] transition font-semibold text-[#1f2328] dark:text-[#f0f6fc] flex items-center justify-between"
              >
                <span>Visualizer</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#57606a] dark:text-[#8b949e]" />
              </Link>
              <Link
                to="/leaderboard"
                className="p-2 rounded-md bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] hover:border-[#0969da] dark:hover:border-[#58a6ff] transition font-semibold text-[#1f2328] dark:text-[#f0f6fc] flex items-center justify-between"
              >
                <span>Rankings</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#57606a] dark:text-[#8b949e]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default DashboardPage;
