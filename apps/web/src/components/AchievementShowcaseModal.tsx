import React, { useEffect, useState } from 'react';
import {
  X,
  Trophy,
  Award,
  Zap,
  Sparkles,
  CheckCircle2,
  Lock,
  Share2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Flame,
  ArrowRight
} from 'lucide-react';
import { DynamicBadge } from '../utils/badgeCalculator';
import { toast } from '../store/useToastStore';

interface AchievementShowcaseModalProps {
  badge: DynamicBadge | null;
  isOpen: boolean;
  onClose: () => void;
  username?: string;
}

export const AchievementShowcaseModal: React.FC<AchievementShowcaseModalProps> = ({
  badge,
  isOpen,
  onClose,
  username = 'developer'
}) => {
  const [copied, setCopied] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !badge) return null;

  const IconComponent = badge.icon;

  const rarityColorMap: Record<string, { bg: string; text: string; border: string; glow: string }> = {
    Common: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/50',
      text: 'text-emerald-700 dark:text-emerald-300',
      border: 'border-emerald-300 dark:border-emerald-800',
      glow: 'shadow-emerald-500/20'
    },
    Rare: {
      bg: 'bg-blue-50 dark:bg-blue-950/50',
      text: 'text-blue-700 dark:text-blue-300',
      border: 'border-blue-300 dark:border-blue-800',
      glow: 'shadow-blue-500/20'
    },
    Epic: {
      bg: 'bg-purple-50 dark:bg-purple-950/50',
      text: 'text-purple-700 dark:text-purple-300',
      border: 'border-purple-300 dark:border-purple-800',
      glow: 'shadow-purple-500/20'
    },
    Legendary: {
      bg: 'bg-amber-50 dark:bg-amber-950/50',
      text: 'text-amber-700 dark:text-amber-300',
      border: 'border-amber-300 dark:border-amber-800',
      glow: 'shadow-amber-500/30'
    }
  };

  const rarityStyle = rarityColorMap[badge.rarity] || rarityColorMap.Rare;

  const handleCopyLink = () => {
    const shareText = `🏆 Unlocked "${badge.name}" (${badge.rarity} • ${badge.rarityPercentile}) on AiCA Evolution Lab!\n\nVerified Criteria: ${badge.proofCriteria}\nClaimed by @${username}\nhttps://ai-ca-six.vercel.app/profile?tab=activity`;
    
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast.success('Achievement showcase text copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShareTwitter = () => {
    const tweet = `I just unlocked the "${badge.name}" badge (${badge.rarity} • ${badge.rarityPercentile}) on @AiCA_Lab! 🚀\n\nVerified: ${badge.proofCriteria}\n\nLevel up your coding skills: https://ai-ca-six.vercel.app/profile?tab=activity`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xl overflow-hidden transition-all duration-300 animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Top Glow Banner */}
        <div className={`h-24 w-full bg-gradient-to-r ${badge.color} opacity-20 dark:opacity-30 relative`}>
          <div className="absolute inset-0 bg-radial from-transparent to-white dark:to-[#161b22]" />
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-xl bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 text-[#57606a] dark:text-[#8b949e] hover:text-[#1f2328] dark:hover:text-white transition cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Main Body */}
        <div className="px-6 pb-6 pt-0 relative -mt-12 space-y-5">
          {/* Badge Trophy Visual */}
          <div className="flex flex-col items-center text-center">
            <div className="relative group">
              {/* Outer pulsing ring for unlocked */}
              {badge.unlocked && (
                <div
                  className={`absolute -inset-2 rounded-3xl bg-gradient-to-tr ${badge.color} opacity-40 blur-lg animate-pulse`}
                />
              )}
              <div
                className={`relative w-24 h-24 rounded-2xl bg-gradient-to-tr ${badge.color} text-white flex items-center justify-center shadow-xl ${
                  badge.unlocked ? rarityStyle.glow : 'opacity-60 grayscale-[30%]'
                }`}
              >
                <IconComponent className="w-12 h-12 drop-shadow-md" />
                {badge.unlocked ? (
                  <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-[#161b22]">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-slate-600 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-[#161b22]">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            </div>

            {/* Title & Status */}
            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-center gap-2">
                <h3 className="text-xl font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                  {badge.name}
                </h3>
              </div>

              {/* Status Pill */}
              <div className="flex items-center justify-center gap-2 pt-1">
                {badge.unlocked ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Unlocked {badge.earnedAt ? `• ${badge.earnedAt}` : ''}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
                    <Lock className="w-3 h-3 text-slate-400" />
                    In Progress • {badge.percent}%
                  </span>
                )}

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${rarityStyle.bg} ${rarityStyle.text} ${rarityStyle.border}`}
                >
                  <Trophy className="w-3 h-3" />
                  {badge.rarity} • {badge.rarityPercentile}
                </span>
              </div>

              <p className="text-xs text-[#57606a] dark:text-[#8b949e] max-w-sm pt-1 leading-relaxed">
                {badge.description}
              </p>
            </div>
          </div>

          {/* Verification / Proof of Work Box */}
          <div className="p-3.5 rounded-xl bg-[#f6f8fa] dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc]">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Algorithmic Criteria & Verification</span>
            </div>
            <p className="text-xs text-[#57606a] dark:text-[#8b949e] leading-relaxed">
              {badge.proofCriteria}
            </p>
          </div>

          {/* Rewards & Perks Showcase */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 fill-amber-500 text-amber-500" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700 dark:text-amber-400 block">
                  XP Award
                </span>
                <span className="text-sm font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                  +{badge.xpReward} XP
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold tracking-wider text-purple-700 dark:text-purple-400 block">
                  Title Earned
                </span>
                <span className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc] truncate block">
                  {badge.titleReward}
                </span>
              </div>
            </div>
          </div>

          {/* Next Tier Progression Roadmap */}
          {badge.nextTier && (
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#1f2328] dark:text-[#f0f6fc] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-500" />
                  Next Milestone: {badge.nextTier.tierName}
                </span>
                <span className="font-mono text-[#57606a] dark:text-[#8b949e]">
                  {badge.nextTier.targetText}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#eaeef2] dark:bg-[#21262d] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-500"
                  style={{ width: `${badge.nextTier.progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Social Share & Action Buttons */}
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex-1 py-2.5 px-3 rounded-xl border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#21262d] hover:bg-[#f6f8fa] dark:hover:bg-[#30363d] text-xs font-semibold text-[#1f2328] dark:text-[#f0f6fc] transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-600 dark:text-emerald-400">Copied Trophy!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#57606a] dark:text-[#8b949e]" />
                  <span>Copy Trophy Badge</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareTwitter}
              className="py-2.5 px-4 rounded-xl bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
