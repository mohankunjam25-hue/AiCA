import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  User as UserIcon,
  Github,
  AlignLeft,
  Sparkles,
  Dices,
  Link2,
  Check,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Loader2,
  Eye,
  Camera
} from 'lucide-react';
import { api } from '../services/api';
import { toast } from '../store/useToastStore';
import { getErrorMessage } from '../utils/errorUtils';

export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFullName?: string;
  initialBio?: string;
  initialGithubHandle?: string;
  initialAvatarUrl?: string;
  username?: string;
  onProfileUpdated: (updatedProfile: any) => void;
}

const AVATAR_STYLES = [
  { id: 'identicon', label: 'Geometric', path: 'identicon' },
  { id: 'bottts', label: 'AI Robot', path: 'bottts' },
  { id: 'pixel-art', label: 'Pixel Retro', path: 'pixel-art' },
  { id: 'avataaars', label: 'Illustrated', path: 'avataaars' }
];

const BIO_SUGGESTIONS = [
  'Competitive programmer & algorithmic problem solver',
  'Passionate about low-latency systems and data structures',
  'Full-stack engineer building scalable distributed architectures',
  'Daily algorithm evolutions & performance optimizer'
];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  initialFullName = '',
  initialBio = '',
  initialGithubHandle = '',
  initialAvatarUrl = '',
  username = 'developer',
  onProfileUpdated
}) => {
  const [fullName, setFullName] = useState(initialFullName);
  const [bio, setBio] = useState(initialBio);
  const [githubHandle, setGithubHandle] = useState(initialGithubHandle);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  
  const [activeStyle, setActiveStyle] = useState('identicon');
  const [showCustomUrlInput, setShowCustomUrlInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  // Sync state whenever modal opens or props change
  useEffect(() => {
    if (isOpen) {
      setFullName(initialFullName || '');
      setBio(initialBio || '');
      setGithubHandle(initialGithubHandle || '');
      setAvatarUrl(initialAvatarUrl || '');
      setErrorMsg(null);
      setImgError(false);
      setShowCustomUrlInput(false);
    }
  }, [isOpen, initialFullName, initialBio, initialGithubHandle, initialAvatarUrl]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, saving, onClose]);

  // Randomize Avatar with chosen style
  const handleRandomize = useCallback((styleId = activeStyle) => {
    const seed = Math.random().toString(36).substring(2, 9);
    const newUrl = `https://api.dicebear.com/7.x/${styleId}/svg?seed=${seed}`;
    setAvatarUrl(newUrl);
    setImgError(false);
  }, [activeStyle]);

  // Sync from GitHub
  const handleSyncGithub = useCallback(() => {
    const cleanHandle = githubHandle.trim().replace(/^@/, '');
    if (!cleanHandle) {
      toast.info('Please enter your GitHub username first.');
      return;
    }
    const ghAvatar = `https://github.com/${cleanHandle}.png`;
    setAvatarUrl(ghAvatar);
    setImgError(false);
    toast.success(`Synced avatar with @${cleanHandle}`);
  }, [githubHandle]);

  // Handle Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    const cleanHandle = githubHandle.trim().replace(/^@/, '');

    try {
      const res = await api.patch('/auth/profile', {
        fullName: fullName.trim(),
        bio: bio.trim(),
        githubHandle: cleanHandle,
        avatarUrl: avatarUrl.trim()
      });

      const updated = res.data?.data?.profile;
      if (updated) {
        onProfileUpdated(updated);
      }
      toast.success('Developer profile updated successfully!');
      onClose();
    } catch (err: any) {
      setErrorMsg(getErrorMessage(err, 'Failed to update developer profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const bioLength = bio.length;
  const maxBioLength = 160;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xl overflow-hidden transition-all duration-300 animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#d0d7de] dark:border-[#30363d] flex items-center justify-between bg-[#f6f8fa] dark:bg-[#0d1117]">
          <div>
            <h2 className="text-base font-bold text-[#1f2328] dark:text-[#f0f6fc] flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-[#0969da] dark:text-[#58a6ff]" />
              Edit Developer Profile
            </h2>
            <p className="text-xs text-[#57606a] dark:text-[#8b949e]">
              Customize your public identity, avatar, and social connections.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-[#57606a] dark:text-[#8b949e] hover:text-[#1f2328] dark:hover:text-[#f0f6fc] hover:bg-slate-200/60 dark:hover:bg-[#21262d] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ============================================================ */}
          {/* 1. VISUAL AVATAR STUDIO                                      */}
          {/* ============================================================ */}
          <div className="p-4 rounded-xl bg-[#f6f8fa] dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#57606a] dark:text-[#8b949e] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Avatar Studio
              </span>
              <span className="text-[11px] text-[#57606a] dark:text-[#8b949e]">
                Live Preview
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Live Avatar Preview */}
              <div className="relative group shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-500/50 p-1 shadow-md overflow-hidden flex items-center justify-center">
                  {avatarUrl && !imgError ? (
                    <img
                      src={avatarUrl}
                      alt={fullName || username}
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center text-2xl font-black text-white">
                      {(fullName || username || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs border border-white dark:border-[#161b22]">
                  <Camera className="w-3 h-3" />
                </div>
              </div>

              {/* Avatar Quick Action Controls */}
              <div className="space-y-2 flex-1 w-full text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={() => handleRandomize()}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] text-xs font-semibold text-[#1f2328] dark:text-[#f0f6fc] transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Dices className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Roll Random</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSyncGithub}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] text-xs font-semibold text-[#1f2328] dark:text-[#f0f6fc] transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Github className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                    <span>Use GitHub Photo</span>
                  </button>
                </div>

                {/* Style Presets */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-1">
                  <span className="text-[11px] font-medium text-[#57606a] dark:text-[#8b949e] mr-1">
                    Presets:
                  </span>
                  {AVATAR_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => {
                        setActiveStyle(style.path);
                        handleRandomize(style.path);
                      }}
                      className={`text-[10px] px-2 py-0.5 rounded-md border font-medium transition cursor-pointer ${
                        activeStyle === style.path
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold'
                          : 'bg-white dark:bg-[#161b22] border-[#d0d7de] dark:border-[#30363d] text-[#57606a] dark:text-[#8b949e] hover:border-slate-400'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Collapsible Custom URL Drawer */}
            <div className="pt-2 border-t border-[#d0d7de]/70 dark:border-[#30363d]/70">
              <button
                type="button"
                onClick={() => setShowCustomUrlInput(!showCustomUrlInput)}
                className="text-[11px] text-[#0969da] dark:text-[#58a6ff] hover:underline flex items-center gap-1 cursor-pointer font-medium"
              >
                <Link2 className="w-3 h-3" />
                <span>{showCustomUrlInput ? 'Hide custom image URL' : 'Paste custom image URL instead'}</span>
                {showCustomUrlInput ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>

              {showCustomUrlInput && (
                <div className="mt-2 animate-in fade-in duration-150">
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => {
                      setAvatarUrl(e.target.value);
                      setImgError(false);
                    }}
                    placeholder="https://example.com/avatar.png"
                    className="w-full px-3 py-2 rounded-lg border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#161b22] text-[#1f2328] dark:text-[#f0f6fc] text-xs font-mono outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                  />
                  <p className="text-[10px] text-[#57606a] dark:text-[#8b949e] mt-1">
                    Direct image links (PNG, JPG, SVG) supported.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ============================================================ */}
          {/* 2. FORM FIELDS                                               */}
          {/* ============================================================ */}
          <form id="edit-profile-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute left-3 top-2.5 text-[#57606a] dark:text-[#8b949e] pointer-events-none">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Mohan Kunjam"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#161b22] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-[#1f2328] dark:text-[#f0f6fc] text-xs font-medium transition"
                />
              </div>
            </div>

            {/* Bio / Focus */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc] flex items-center gap-1.5">
                  <AlignLeft className="w-3.5 h-3.5 text-[#57606a] dark:text-[#8b949e]" />
                  <span>Developer Bio / Focus</span>
                </label>
                <span
                  className={`text-[11px] font-mono ${
                    bioLength > maxBioLength
                      ? 'text-rose-500 font-bold'
                      : bioLength > 140
                      ? 'text-amber-500 font-medium'
                      : 'text-[#57606a] dark:text-[#8b949e]'
                  }`}
                >
                  {bioLength}/{maxBioLength}
                </span>
              </div>
              <textarea
                rows={3}
                value={bio}
                maxLength={maxBioLength}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief summary of your algorithmic focus, systems expertise, or engineering passions..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#161b22] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-[#1f2328] dark:text-[#f0f6fc] text-xs leading-relaxed resize-none transition"
              />

              {/* Bio Inspiration Chips */}
              <div className="mt-1.5 flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] text-[#57606a] dark:text-[#8b949e]">Ideas:</span>
                {BIO_SUGGESTIONS.map((suggestion, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setBio(suggestion)}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-[#f6f8fa] dark:bg-[#21262d] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] border border-[#d0d7de]/60 dark:border-[#30363d] text-[#57606a] dark:text-[#8b949e] transition cursor-pointer truncate max-w-[200px]"
                    title={suggestion}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* GitHub Handle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc] flex items-center gap-1.5">
                  <Github className="w-3.5 h-3.5 text-[#57606a] dark:text-[#8b949e]" />
                  <span>GitHub Username</span>
                </label>
                {githubHandle && (
                  <a
                    href={`https://github.com/${githubHandle.trim().replace(/^@/, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#0969da] dark:text-[#58a6ff] hover:underline flex items-center gap-1"
                  >
                    <span>View GitHub Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-mono text-[#57606a] dark:text-[#8b949e] select-none pointer-events-none">
                  github.com/
                </span>
                <input
                  type="text"
                  value={githubHandle.replace(/^@/, '')}
                  onChange={(e) => setGithubHandle(e.target.value.replace(/^https?:\/\/github\.com\//, '').replace(/^@/, ''))}
                  placeholder="username"
                  className="w-full pl-[92px] pr-3.5 py-2.5 rounded-xl border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#161b22] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-[#1f2328] dark:text-[#f0f6fc] text-xs font-mono transition"
                />
              </div>
            </div>

            {/* Live Mini Preview Card */}
            <div className="pt-2">
              <div className="p-3 rounded-xl bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#57606a] dark:text-[#8b949e]">
                  <Eye className="w-3 h-3" />
                  <span>Public Directory Badge Preview</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-emerald-500/40 p-0.5 overflow-hidden shrink-0">
                    {avatarUrl && !imgError ? (
                      <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <div className="w-full h-full bg-emerald-700 flex items-center justify-center text-sm font-bold text-white">
                        {(fullName || username || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc] truncate">
                        {fullName || username}
                      </span>
                      <span className="text-[10px] font-mono text-[#57606a] dark:text-[#8b949e]">
                        @{username}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#57606a] dark:text-[#8b949e] truncate">
                      {bio || 'No bio specified yet.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#d0d7de] dark:border-[#30363d] bg-[#f6f8fa] dark:bg-[#0d1117] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-xl border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#21262d] hover:bg-[#eaeef2] dark:hover:bg-[#30363d] text-xs font-semibold text-[#1f2328] dark:text-[#f0f6fc] transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-profile-form"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-60 cursor-pointer shadow-xs"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
