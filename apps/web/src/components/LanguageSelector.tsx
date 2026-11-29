import React, { useState, useRef, useEffect } from 'react';
import { Languages, ChevronDown, Check } from 'lucide-react';
import { useLanguageStore, AppLanguage } from '../store/useLanguageStore';

const LANGUAGE_OPTIONS: { id: AppLanguage; label: string; nativeName: string; flag: string }[] = [
  { id: 'en', label: 'English', nativeName: 'English', flag: '🇬🇧' },
  { id: 'hi', label: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { id: 'hinglish', label: 'Hinglish', nativeName: 'Hinglish', flag: '🇮🇳' }
];

export function LanguageSelector({ variant = 'dropdown' }: { variant?: 'dropdown' | 'pills' }) {
  const { currentLanguage, setLanguage } = useLanguageStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  if (variant === 'pills') {
    return (
      <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 shadow-xs">
        {LANGUAGE_OPTIONS.map((opt) => {
          const isActive = currentLanguage === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLanguage(opt.id)}
              className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title={opt.label}
            >
              <span className="mr-1 text-[10px]">{opt.flag}</span>
              {opt.nativeName}
            </button>
          );
        })}
      </div>
    );
  }

  const currentOption =
    LANGUAGE_OPTIONS.find((opt) => opt.id === currentLanguage) || LANGUAGE_OPTIONS[0];

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/70 transition-colors cursor-pointer"
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Change Platform Language"
      >
        <Languages className="w-3.5 h-3.5 text-blue-500" />
        <span className="hidden sm:inline-block">{currentOption.nativeName}</span>
        <span className="sm:hidden">{currentOption.flag}</span>
        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-44 rounded-xl bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-700/80 shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Language / भाषा
          </div>
          {LANGUAGE_OPTIONS.map((opt) => {
            const isSelected = currentLanguage === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setLanguage(opt.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{opt.flag}</span>
                  <div>
                    <div className="font-medium">{opt.nativeName}</div>
                    <div className="text-[10px] text-slate-400 font-normal">{opt.label}</div>
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
