import React, { useState, useEffect, useRef, Suspense } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  Send,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Terminal,
  Cpu,
  AlertTriangle,
  Trash2,
  Loader2,
  ChevronUp,
  ChevronDown,
  Settings2,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Eye,
  AlignLeft
} from 'lucide-react';
import {
  Problem,
  SupportedLanguage,
  LANGUAGE_CONFIGS,
  SubmissionStatusStreamEvent,
  CustomRunResult,
  DataStructureClassifier,
  NormalizedTraceFrame
} from '@aica/shared';
import { api } from '../services/api';
import { useSubmissionSSE, useLocalStorage, useKeyboardShortcuts, isMacOS, useOnlineStatus } from '../hooks';
import { useThemeStore } from '../store/useThemeStore';
import { useEditorPreferencesStore } from '../store/useEditorPreferencesStore';
import { toast } from '../store/useToastStore';
import { getErrorMessage } from '../utils/errorUtils';
import { formatPipelineStage } from '../utils/statusPresentation';
import { formatSourceCode, normalizeSourceCode } from '../utils/codeFormatter';
import { useTranslation } from '../i18n/translations';

const CodeExecutionVisualizerModal = React.lazy(() =>
  import('./visualizer/CodeExecutionVisualizerModal').then((m) => ({
    default: m.CodeExecutionVisualizerModal
  }))
);

interface MonacoWorkspaceProps {
  problem: Problem;
  onEvaluationComplete?: (reportId: string, submissionId: string) => void;
  loadedCode?: { code: string; language: SupportedLanguage } | null;
  isZenMode?: boolean;
  onToggleZenMode?: () => void;
  isPanelCollapsed?: boolean;
  onTogglePanelCollapse?: () => void;
}

export function MonacoWorkspace({
  problem,
  onEvaluationComplete,
  loadedCode,
  isZenMode = false,
  onToggleZenMode,
  isPanelCollapsed = false,
  onTogglePanelCollapse
}: MonacoWorkspaceProps) {
  const { t } = useTranslation();
  const isDark = useThemeStore((s) => s.isDark);
  const editorPrefs = useEditorPreferencesStore();
  const { isOnline } = useOnlineStatus();

  const [language, setLanguage] = useState<SupportedLanguage>('python');
  const [code, setCode] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'tests' | 'custom' | 'console'>('tests');
  const [lastInputTab, setLastInputTab] = useState<'tests' | 'custom'>('tests');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunningCustom, setIsRunningCustom] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string | null>(null);
  const [customRunResult, setCustomRunResult] = useState<CustomRunResult | null>(null);
  const [activeTestIndex, setActiveTestIndex] = useState(0);
  const [customStdin, setCustomStdin] = useState<string>('');

  // Visualizer Execution Modal State (100% Deterministic Tracer, Zero AI)
  const [isVisualizing, setIsVisualizing] = useState<boolean>(false);
  const [visualizerFrames, setVisualizerFrames] = useState<NormalizedTraceFrame[] | null>(null);
  const [isVisualizerModalOpen, setIsVisualizerModalOpen] = useState<boolean>(false);

  // Collapsible & Resizable Bottom Console State (Default: Collapsed for maximum vertical coding space)
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState<boolean>(true);
  const [consoleHeight, setConsoleHeight] = useState<number>(240);
  const [isConsoleDragging, setIsConsoleDragging] = useState<boolean>(false);
  const consoleDragStartY = useRef<number>(0);
  const consoleStartHeight = useRef<number>(240);

  // Monaco Editor instance reference
  const editorRef = useRef<any>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const draftTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Unmount cleanup guard for intervals and editor instance
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      if (draftTimeoutRef.current) {
        clearTimeout(draftTimeoutRef.current);
        draftTimeoutRef.current = null;
      }
      if (editorRef.current) {
        editorRef.current.dispose();
        editorRef.current = null;
      }
    };
  }, []);

  // ResizeObserver to detect layout/container width changes and re-layout Monaco seamlessly
  useEffect(() => {
    if (!editorContainerRef.current) return;
    const ro = new ResizeObserver(() => {
      if (editorRef.current) {
        editorRef.current.layout();
      }
    });
    ro.observe(editorContainerRef.current);
    return () => ro.disconnect();
  }, []);

  // Re-layout Monaco whenever console is toggled or resized
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.layout();
    }
  }, [isConsoleCollapsed, consoleHeight, isZenMode, isPanelCollapsed]);

  // Quick Preferences Popover State
  const [showPreferences, setShowPreferences] = useState<boolean>(false);
  const prefsRef = useRef<HTMLDivElement>(null);

  const { currentEvent, isStreaming, startStream } = useSubmissionSSE(null);
  const publicTestCases = problem.testCases || [];

  // Close preferences popover when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        setShowPreferences(false);
      }
    }
    if (showPreferences) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPreferences]);

  // Initialize customStdin with first testcase input
  useEffect(() => {
    if (publicTestCases.length > 0 && !customStdin) {
      setCustomStdin(publicTestCases[0].input);
    }
  }, [publicTestCases]);

  // Load starter code or saved draft
  useEffect(() => {
    const draftKey = `draft_${problem.id}_${language}`;
    const savedDraft = localStorage.getItem(draftKey);

    if (savedDraft) {
      setCode(normalizeSourceCode(savedDraft));
    } else {
      const defaultCode =
        problem.starterCode?.[language] || LANGUAGE_CONFIGS[language].defaultBoilerplate;
      setCode(normalizeSourceCode(defaultCode));
    }
  }, [problem, language]);

  // Handle externally loaded submission code
  useEffect(() => {
    if (loadedCode) {
      setLanguage(loadedCode.language);
      const cleanCode = normalizeSourceCode(loadedCode.code);
      setCode(cleanCode);
      localStorage.setItem(`draft_${problem.id}_${loadedCode.language}`, cleanCode);
    }
  }, [loadedCode, problem.id]);

  // Handle Code Change & Draft Saving with 400ms debounce to prevent main-thread I/O jank
  const handleCodeChange = (value?: string) => {
    const newCode = value || '';
    setCode(newCode);

    if (draftTimeoutRef.current) {
      clearTimeout(draftTimeoutRef.current);
    }
    draftTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem(`draft_${problem.id}_${language}`, newCode);
      } catch (err) {
        console.warn('Failed to save code draft to localStorage:', err);
      }
    }, 400);
  };

  const handleReset = () => {
    if (draftTimeoutRef.current) {
      clearTimeout(draftTimeoutRef.current);
    }
    const defaultCode =
      problem.starterCode?.[language] || LANGUAGE_CONFIGS[language].defaultBoilerplate;
    setCode(normalizeSourceCode(defaultCode));
    try {
      localStorage.removeItem(`draft_${problem.id}_${language}`);
    } catch {}
  };

  // Code Formatting Handler (Monaco Document Formatter with Multi-Language Smart Fallback)
  const handleFormatCode = async () => {
    const editor = editorRef.current;
    if (!editor) return;

    const model = editor.getModel();
    if (!model) return;

    const prevText = model.getValue();
    let formatted = false;

    // 1. Try Monaco native document formatter (native for JS/TS)
    try {
      const formatAction = editor.getAction('editor.action.formatDocument');
      if (formatAction && formatAction.isSupported()) {
        await formatAction.run();
        const currentText = model.getValue();
        if (currentText !== prevText) {
          formatted = true;
        }
      }
    } catch {
      // Native formatter not supported or failed
    }

    // 2. Fallback / Universal smart formatter (especially for Python, C++, Java)
    if (!formatted) {
      const currentText = model.getValue();
      const cleaned = formatSourceCode(currentText, language, editorPrefs.tabSize || 4);
      if (cleaned !== currentText) {
        const fullRange = model.getFullModelRange();
        editor.pushUndoStop();
        editor.executeEdits('code-formatter', [
          {
            range: fullRange,
            text: cleaned,
            forceMoveMarkers: true
          }
        ]);
        editor.pushUndoStop();
        formatted = true;
      }
    }

    if (formatted) {
      toast.success('Code formatted');
    } else {
      toast.info('Code is already formatted');
    }
  };

  const handleFormatCodeRef = useRef(handleFormatCode);
  handleFormatCodeRef.current = handleFormatCode;

  // Ephemeral Custom Run
  const handleRunCustom = async () => {
    setIsRunningCustom(true);
    setConsoleOutput(null);
    setCustomRunResult(null);

    // Expand console and focus execution tab
    setIsConsoleCollapsed(false);
    setActiveTab('console');

    const effectiveInputTab = activeTab === 'console' ? lastInputTab : activeTab;
    const stdinToUse =
      effectiveInputTab === 'custom'
        ? customStdin
        : (publicTestCases[activeTestIndex]?.input ?? '');

    try {
      const res = await api.post('/submissions/run-custom', {
        language,
        code,
        stdin: stdinToUse
      });

      const data: CustomRunResult = res.data.data;
      setCustomRunResult(data);
      if (data.verdict === 'EXECUTED') {
        setConsoleOutput(data.stdout || '(Program exited cleanly with empty output)');
      } else if (data.verdict === 'COMPILATION_ERROR') {
        setConsoleOutput(`Compilation Error:\n${data.compileOutput}`);
      } else if (data.verdict === 'TIME_LIMIT_EXCEEDED') {
        setConsoleOutput(`Time Limit Exceeded (${data.executionTimeMs}ms)\n${data.stderr || ''}`);
      } else {
        setConsoleOutput(data.stderr || data.stdout || `Execution failed with status: ${data.verdict}`);
      }
    } catch (err: any) {
      setConsoleOutput(`Custom run error: ${getErrorMessage(err, 'Custom execution failed')}`);
    } finally {
      setIsRunningCustom(false);
    }
  };

  // Full Verification Submission
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setConsoleOutput(null);
    setCustomRunResult(null);

    // Expand console and focus execution tab
    setIsConsoleCollapsed(false);
    setActiveTab('console');

    try {
      const res = await api.post('/submissions', {
        problemId: problem.id,
        language,
        code,
        isTestRun: false
      });

      const submissionId = res.data.data.submissionId;
      setConsoleOutput('Solution queued for evaluation...\nRunning test cases...');

      // Start SSE stream for real-time stage updates
      startStream(submissionId);

      // Poll fallback for final evaluation report (tracked in ref with 45s safety timeout)
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }

      let pollCount = 0;
      pollIntervalRef.current = setInterval(async () => {
        pollCount++;
        if (pollCount > 45) {
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
          }
          setIsSubmitting(false);
          setConsoleOutput((prev) => `${prev}\n[Notice] Polling reached timeout threshold. Check the Submissions tab for final report.`);
          return;
        }

        try {
          const pollRes = await api.get(`/submissions/${submissionId}`);
          const subData = pollRes.data.data;

          if (subData.pipelineStatus === 'COMPLETED' || subData.pipelineStatus === 'FAILED') {
            if (pollIntervalRef.current) {
              clearInterval(pollIntervalRef.current);
              pollIntervalRef.current = null;
            }
            setIsSubmitting(false);

            if (subData.verdict === 'ACCEPTED') {
              setConsoleOutput(`🎉 VERDICT: ACCEPTED!\nAll ${subData.testCasesPassed}/${subData.testCasesTotal} test cases passed.\nExecution Time: ${subData.executionTimeMs}ms | Memory: ${Math.round(subData.memoryUsedKb / 1024)}MB\nComposite Score: ${subData.compositeScore} pts\nDetailed code quality and performance insights are ready in the Report tab!`);
            } else {
              setConsoleOutput(`Verdict: ${subData.verdict}\nPassed: ${subData.testCasesPassed}/${subData.testCasesTotal}\n${subData.compileOutput || 'Failed test verification.'}`);
            }

            if (onEvaluationComplete && subData.evaluationReportId) {
              onEvaluationComplete(subData.evaluationReportId, submissionId);
            }
          }
        } catch {
          // keep polling until complete or timeout
        }
      }, 1000);
    } catch (err: any) {
      setIsSubmitting(false);
      setConsoleOutput(`Submission error: ${getErrorMessage(err, 'Submission failed')}`);
    }
  };

  // Step-by-Step Execution Visualizer (100% Deterministic Tracer, Zero AI)
  const handleVisualizeCode = async () => {
    if (isVisualizing) return;
    setIsVisualizing(true);
    try {
      const sampleInput =
        customStdin.trim() ||
        problem.testCases?.[0]?.input ||
        (problem as any).examples?.[0]?.input ||
        '';

      const res = await api.post('/tracer/trace', {
        code,
        language,
        stdin: sampleInput
      });

      const steps = res.data?.data?.steps || [];
      if (!steps || steps.length === 0) {
        toast.error('Tracer could not detect execution steps. Verify your code syntax.');
        return;
      }

      const normalized = DataStructureClassifier.normalizeTrace(steps, language);
      setVisualizerFrames(normalized);
      setIsVisualizerModalOpen(true);
    } catch (err: any) {
      console.error('[MonacoWorkspace] Visualization failed:', err);
      const msg = getErrorMessage(err, 'Visualization tracer failed. Ensure code has valid syntax.');
      toast.error(msg);
    } finally {
      setIsVisualizing(false);
    }
  };

  // Reusable Keyboard Shortcuts (Ctrl+Enter to Run, Ctrl+Shift+Enter to Submit, Ctrl+` to toggle console, Shift+Alt+F to format)
  useKeyboardShortcuts([
    {
      key: 'Enter',
      ctrlOrMeta: true,
      shift: true,
      description: 'Submit Solution',
      allowInInputs: true,
      disabled: isSubmitting || isRunningCustom || isStreaming || !isOnline,
      action: () => handleSubmit()
    },
    {
      key: 'Enter',
      ctrlOrMeta: true,
      shift: false,
      description: 'Run Test Cases',
      allowInInputs: true,
      disabled: isSubmitting || isRunningCustom || isStreaming || !isOnline,
      action: () => handleRunCustom()
    },
    {
      key: '`',
      ctrlOrMeta: true,
      description: 'Toggle Test Console',
      allowInInputs: true,
      action: () => setIsConsoleCollapsed((prev) => !prev)
    },
    {
      key: 'f',
      alt: true,
      shift: true,
      description: 'Format Code',
      allowInInputs: true,
      action: () => handleFormatCode()
    }
  ]);

  // Console Resizing Drag Handlers
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isConsoleDragging) return;
      const deltaY = consoleDragStartY.current - e.clientY;
      const newHeight = Math.min(500, Math.max(140, consoleStartHeight.current + deltaY));
      setConsoleHeight(newHeight);
    };

    const handleMouseUp = () => {
      setIsConsoleDragging(false);
    };

    if (isConsoleDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isConsoleDragging]);

  const handleConsoleDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsConsoleDragging(true);
    consoleDragStartY.current = e.clientY;
    consoleStartHeight.current = consoleHeight;
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 w-full bg-white dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] rounded-2xl overflow-hidden shadow-xs transition-colors duration-200">
      {/* Editor Toolbar (GitHub IDE Style) */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#f6f8fa] dark:bg-[#161b22] border-b border-[#d0d7de] dark:border-[#30363d] transition-colors shrink-0">
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
            className="bg-white dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] text-xs text-[#1f2328] dark:text-[#e6edf3] font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8250df] font-mono shadow-2xs cursor-pointer"
          >
            <option value="python">Python (3.10)</option>
            <option value="javascript">JavaScript (Node 18)</option>
            <option value="cpp">C++ (GCC 12)</option>
            <option value="java">Java (OpenJDK 17)</option>
          </select>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg text-xs text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3] bg-white dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs transition cursor-pointer"
            title="Reset code to default template"
            aria-label="Reset Code"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Format Code Button */}
          <button
            onClick={handleFormatCode}
            className="p-1.5 rounded-lg text-xs text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3] bg-white dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] shadow-2xs transition cursor-pointer flex items-center justify-center group"
            title={`Format Code (${isMacOS() ? '⌥+⇧+F' : 'Shift+Alt+F'})`}
            aria-label="Format Code"
          >
            <AlignLeft className="w-3.5 h-3.5 group-hover:text-[#8250df] transition-colors" />
          </button>

          {/* Quick Preferences Popover Trigger */}
          <div className="relative" ref={prefsRef}>
            <button
              type="button"
              onClick={() => setShowPreferences((prev) => !prev)}
              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                showPreferences
                  ? 'bg-[#8250df]/15 text-[#8250df] border-[#8250df]/40'
                  : 'bg-white dark:bg-[#21262d] border-[#d0d7de] dark:border-[#30363d] text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3]'
              }`}
              title="Editor Preferences (Font size, Word wrap, Minimap)"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>

            {/* Preferences Dropdown Panel */}
            {showPreferences && (
              <div className="absolute left-0 mt-2 w-64 rounded-xl border border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#161b22] p-3 shadow-xl z-50 text-xs space-y-3 font-sans animate-in fade-in">
                <div className="flex items-center justify-between pb-1.5 border-b border-[#d0d7de]/60 dark:border-[#30363d]/60 font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                  <span>Editor Preferences</span>
                  <span className="text-[10px] text-[#8c959f] font-mono">Real-time</span>
                </div>

                {/* Font Size Stepper */}
                <div className="flex items-center justify-between">
                  <span className="text-[#656d76] dark:text-[#848d97]">Font Size</span>
                  <div className="flex items-center gap-1.5 bg-[#f6f8fa] dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => editorPrefs.setFontSize(Math.max(11, editorPrefs.fontSize - 1))}
                      className="p-1 rounded hover:bg-[#eaeef2] dark:hover:bg-[#21262d] text-[#656d76] dark:text-[#848d97] cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2 font-mono font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                      {editorPrefs.fontSize}px
                    </span>
                    <button
                      type="button"
                      onClick={() => editorPrefs.setFontSize(Math.min(22, editorPrefs.fontSize + 1))}
                      className="p-1 rounded hover:bg-[#eaeef2] dark:hover:bg-[#21262d] text-[#656d76] dark:text-[#848d97] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Word Wrap Toggle */}
                <div className="flex items-center justify-between">
                  <span className="text-[#656d76] dark:text-[#848d97]">Word Wrap</span>
                  <button
                    type="button"
                    onClick={() => editorPrefs.setWordWrap(editorPrefs.wordWrap === 'on' ? 'off' : 'on')}
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold transition cursor-pointer ${
                      editorPrefs.wordWrap === 'on'
                        ? 'bg-[#8250df] text-white'
                        : 'bg-[#eaeef2] dark:bg-[#21262d] text-[#656d76] dark:text-[#848d97]'
                    }`}
                  >
                    {editorPrefs.wordWrap === 'on' ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Minimap Toggle */}
                <div className="flex items-center justify-between">
                  <span className="text-[#656d76] dark:text-[#848d97]">Minimap</span>
                  <button
                    type="button"
                    onClick={() => editorPrefs.setMinimap(!editorPrefs.minimap)}
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold transition cursor-pointer ${
                      editorPrefs.minimap
                        ? 'bg-[#8250df] text-white'
                        : 'bg-[#eaeef2] dark:bg-[#21262d] text-[#656d76] dark:text-[#848d97]'
                    }`}
                  >
                    {editorPrefs.minimap ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Tab Size */}
                <div className="flex items-center justify-between">
                  <span className="text-[#656d76] dark:text-[#848d97]">Tab Spacing</span>
                  <div className="flex items-center gap-1">
                    {[2, 4].map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => editorPrefs.setTabSize(size)}
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition cursor-pointer ${
                          editorPrefs.tabSize === size
                            ? 'bg-[#8250df] text-white'
                            : 'bg-[#eaeef2] dark:bg-[#21262d] text-[#656d76] dark:text-[#848d97]'
                        }`}
                      >
                        {size} spaces
                      </button>
                    ))}
                  </div>
                </div>

                {/* Format Document Quick Action */}
                <div className="pt-2 border-t border-[#d0d7de]/60 dark:border-[#30363d]/60">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPreferences(false);
                      handleFormatCode();
                    }}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg bg-[#f6f8fa] hover:bg-[#eaeef2] dark:bg-[#21262d] dark:hover:bg-[#30363d] text-[#1f2328] dark:text-[#f0f6fc] text-xs font-semibold transition cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <AlignLeft className="w-3.5 h-3.5 text-[#8250df]" />
                      Format Document
                    </span>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] rounded text-[#656d76] dark:text-[#848d97]">
                      {isMacOS() ? '⌥⇧F' : 'Shift+Alt+F'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Zen / Focus Mode Toggle Button */}
          {onToggleZenMode && (
            <button
              type="button"
              onClick={onToggleZenMode}
              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                isZenMode
                  ? 'bg-[#8250df] text-white border-[#8250df] ring-2 ring-purple-400/40 shadow-xs'
                  : 'bg-white dark:bg-[#21262d] border-[#d0d7de] dark:border-[#30363d] text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3]'
              }`}
              title={isZenMode ? 'Exit Zen Focus Mode (Esc)' : 'Zen Focus Mode (Fullscreen Code Editor)'}
            >
              {isZenMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Quick Problem Panel Toggle (Expand/Contract Editor) */}
          {onTogglePanelCollapse && (
            <button
              type="button"
              onClick={onTogglePanelCollapse}
              className={`hidden md:flex items-center gap-1.5 p-1.5 rounded-lg border transition cursor-pointer ${
                isPanelCollapsed
                  ? 'bg-[#0969da] text-white border-[#0969da]'
                  : 'bg-white dark:bg-[#21262d] border-[#d0d7de] dark:border-[#30363d] text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3]'
              }`}
              title={
                isZenMode
                  ? 'Exit Zen Focus & Show Problem'
                  : isPanelCollapsed
                  ? 'Show Problem Description'
                  : 'Full Editor Width (Collapse Problem)'
              }
            >
              {isPanelCollapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Execution Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Visualize Code Execution (Zero AI, Pure Debugger) */}
          <button
            onClick={handleVisualizeCode}
            disabled={isSubmitting || isRunningCustom || isVisualizing || !isOnline}
            className="flex items-center justify-center p-1.5 sm:px-2 rounded-lg bg-[#8250df1a] hover:bg-[#8250df26] dark:bg-[#8250df26] dark:hover:bg-[#8250df33] text-[#8250df] dark:text-[#a371f7] border border-[#8250df40] text-xs font-semibold shadow-2xs disabled:opacity-50 transition cursor-pointer"
            title={
              !isOnline
                ? "Network is offline (visualizer disabled)"
                : isVisualizing
                ? "Tracing code execution..."
                : "Visualize step-by-step code execution (Zero AI, Pure Debugger)"
            }
            aria-label="Visualize Code Execution"
          >
            {isVisualizing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#8250df] dark:text-[#a371f7]" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-[#8250df] dark:text-[#a371f7]" />
            )}
          </button>

          {/* Run Code */}
          <button
            onClick={handleRunCustom}
            disabled={isSubmitting || isRunningCustom || isStreaming || !isOnline}
            className="flex items-center justify-center p-1.5 sm:px-2.5 rounded-lg bg-[#f6f8fa] hover:bg-[#eaeef2] dark:bg-[#21262d] dark:hover:bg-[#30363d] text-[#1f2328] dark:text-[#e6edf3] border border-[#d0d7de] dark:border-[#30363d] text-xs font-semibold shadow-2xs disabled:opacity-50 transition cursor-pointer"
            title={
              !isOnline
                ? "Network is offline (execution disabled)"
                : isRunningCustom
                ? "Running tests..."
                : `Run against test inputs (${isMacOS() ? '⌘+Enter' : 'Ctrl+Enter'})`
            }
            aria-label={t('runCode')}
          >
            {isRunningCustom ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1a7f37] dark:text-[#3fb950]" />
            ) : (
              <Play className="w-3.5 h-3.5 text-[#1a7f37] dark:text-[#3fb950] fill-[#1a7f37] dark:fill-[#3fb950]" />
            )}
          </button>

          {/* Submit Solution */}
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || isRunningCustom || isStreaming || !isOnline}
            className="flex items-center justify-center p-1.5 sm:px-3 rounded-lg bg-gradient-to-r from-[#1f883d] to-[#1a7f37] hover:from-[#1a7f37] hover:to-[#16682c] dark:from-[#238636] dark:to-[#2ea043] text-white text-xs font-bold shadow-xs border border-[rgba(27,31,36,0.15)] dark:border-[#2ea04366] disabled:opacity-50 transition cursor-pointer"
            title={
              !isOnline
                ? "Network is offline (submission disabled)"
                : isSubmitting
                ? "Evaluating submission..."
                : `${t('submit')} (${isMacOS() ? '⌘+Shift+Enter' : 'Ctrl+Shift+Enter'})`
            }
            aria-label={t('submit')}
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Real-time SSE Progress Ribbon */}
      {(isSubmitting || isStreaming || currentEvent) && (
        <div className="bg-[#ddf4ff40] dark:bg-[#388bfd1a] border-b border-[#54aeff66] dark:border-[#388bfd40] px-4 py-1.5 flex items-center justify-between text-xs font-mono shrink-0">
          <div className="flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#58a6ff] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0969da]"></span>
            </span>
            <span className="text-[#0969da] dark:text-[#58a6ff] font-semibold text-[11px]">
              Status: {formatPipelineStage(currentEvent?.pipelineStatus).label}
            </span>
            {currentEvent?.verdict && currentEvent.verdict !== 'PENDING' && (
              <span className="text-[#57606a] dark:text-[#8b949e] text-[11px]">Verdict: {currentEvent.verdict}</span>
            )}
          </div>
          <span className="text-[#57606a] dark:text-[#8b949e] text-[11px]">
            Step {currentEvent?.step || 1} of {currentEvent?.totalSteps || 4}
          </span>
        </div>
      )}

      {/* Monaco Code Editor Canvas (Takes 100% of available vertical height with robust absolute inset layout) */}
      <div ref={editorContainerRef} className="flex-1 min-h-[140px] w-full relative overflow-hidden">
        <div className="absolute inset-0">
          <Editor
            height="100%"
            width="100%"
            language={LANGUAGE_CONFIGS[language].monacoLanguage}
            theme={isDark ? "vs-dark" : "light"}
            value={code}
            onChange={handleCodeChange}
            onMount={(editor, monaco) => {
              editorRef.current = editor;
              editor.layout();
              setTimeout(() => editor.layout(), 50);

              // Register Format Document command directly in Monaco editor instance
              editor.addCommand(
                monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF,
                () => {
                  handleFormatCodeRef.current?.();
                }
              );
            }}
            options={{
              fontSize: editorPrefs.fontSize,
              minimap: { enabled: editorPrefs.minimap },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: editorPrefs.tabSize,
              bracketPairColorization: { enabled: editorPrefs.bracketPairColorization },
              wordWrap: editorPrefs.wordWrap,
              fontFamily: editorPrefs.fontFamily,
              padding: { top: 12, bottom: 12 }
            }}
          />
        </div>
      </div>

      {/* Mobile Coding Accessory Quick-Symbols Toolbar (Keeps soft keyboard focused) */}
      <div className="md:hidden flex items-center gap-1.5 px-2.5 py-1.5 bg-[#f6f8fa] dark:bg-[#161b22] border-t border-[#d0d7de] dark:border-[#30363d] overflow-x-auto no-scrollbar shrink-0">
        {['Tab', '{', '}', '(', ')', '[', ']', ':', ';', '=', '"', '->', '_'].map((sym) => (
          <button
            key={sym}
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              const editor = editorRef.current;
              if (!editor) return;
              editor.focus();
              const text = sym === 'Tab' ? ' '.repeat(editorPrefs.tabSize || 4) : sym;
              editor.trigger('mobile-accessory', 'type', { text });
            }}
            className="h-8 min-w-[34px] px-2 rounded-lg bg-white dark:bg-[#21262d] border border-[#d0d7de] dark:border-[#30363d] font-mono text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc] active:bg-[#0969da] active:text-white active:scale-95 transition shrink-0"
          >
            {sym}
          </button>
        ))}
      </div>

      {/* Horizontal Drag Handle (Visible only when console is expanded) */}
      {!isConsoleCollapsed && (
        <div
          onMouseDown={handleConsoleDragStart}
          className="h-1.5 bg-[#d0d7de]/50 dark:bg-[#30363d]/50 hover:bg-[#8250df] transition cursor-row-resize shrink-0"
          title="Drag up or down to resize console height"
        />
      )}

      {/* Collapsible & Draggable Bottom Test Case & Console Panel (Always anchored to bottom) */}
      <div
        style={{ height: isConsoleCollapsed ? '38px' : `${consoleHeight}px` }}
        className="mt-auto border-t border-[#d0d7de] dark:border-[#30363d] bg-white dark:bg-[#0d1117] flex flex-col transition-[height] duration-200 shrink-0 overflow-hidden"
      >
        {/* Console Header Bar */}
        <div className="flex items-center justify-between px-3 h-[37px] border-b border-[#d0d7de] dark:border-[#30363d] bg-[#f6f8fa] dark:bg-[#161b22] text-xs font-medium shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto scrollbar-none py-0.5">
            <button
              onClick={() => {
                setActiveTab('tests');
                setLastInputTab('tests');
                setIsConsoleCollapsed(false);
              }}
              className={`flex items-center gap-1.5 py-1 px-1.5 rounded-md cursor-pointer transition ${
                activeTab === 'tests' && !isConsoleCollapsed
                  ? 'text-[#8250df] dark:text-[#bc8cff] font-bold bg-[#8250df]/10'
                  : 'text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#1a7f37] dark:text-[#3fb950]" />
              <span>{t('testCases')} ({publicTestCases.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('custom');
                setLastInputTab('custom');
                setIsConsoleCollapsed(false);
              }}
              className={`flex items-center gap-1.5 py-1 px-1.5 rounded-md cursor-pointer transition ${
                activeTab === 'custom' && !isConsoleCollapsed
                  ? 'text-[#8250df] dark:text-[#bc8cff] font-bold bg-[#8250df]/10'
                  : 'text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3]'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-blue-500" />
              <span>{t('customInput')}</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('console');
                setIsConsoleCollapsed(false);
              }}
              className={`flex items-center gap-1.5 py-1 px-1.5 rounded-md cursor-pointer transition ${
                activeTab === 'console' && !isConsoleCollapsed
                  ? 'text-[#8250df] dark:text-[#bc8cff] font-bold bg-[#8250df]/10'
                  : 'text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-purple-500" />
              <span>{t('executionConsole')}</span>
            </button>
          </div>

          {/* Right Chevron Toggle Button */}
          <button
            type="button"
            onClick={() => setIsConsoleCollapsed((prev) => !prev)}
            className="flex items-center gap-1 text-[11px] text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#e6edf3] px-2 py-1 rounded-md hover:bg-[#eaeef2] dark:hover:bg-[#21262d] transition cursor-pointer"
            title={isConsoleCollapsed ? 'Expand Test Console (Ctrl+`)' : 'Collapse Console (Ctrl+`)'}
          >
            <span className="hidden sm:inline font-mono">
              {isConsoleCollapsed ? 'Expand' : 'Collapse'}
            </span>
            {isConsoleCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Console Content Body (Shown only when expanded) */}
        {!isConsoleCollapsed && (
          <div className="flex-1 p-4 overflow-y-auto overscroll-contain text-xs font-mono min-h-0">
            {activeTab === 'tests' ? (
              <div className="space-y-3">
                <div className="flex gap-2">
                  {publicTestCases.map((tc, idx) => (
                    <button
                      key={tc.id || idx}
                      onClick={() => setActiveTestIndex(idx)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                        activeTestIndex === idx
                          ? 'bg-[#8250df] text-white shadow-2xs'
                          : 'bg-[#f6f8fa] dark:bg-[#21262d] text-[#656d76] dark:text-[#848d97] hover:text-[#1f2328] dark:hover:text-[#f0f6fc]'
                      }`}
                    >
                      Case {idx + 1}
                    </button>
                  ))}
                </div>

                {publicTestCases[activeTestIndex] && (
                  <div className="space-y-2">
                    <div>
                      <span className="text-[#656d76] dark:text-[#848d97] font-semibold text-[11px] block mb-1">
                        Input:
                      </span>
                      <pre className="p-2.5 rounded-lg bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] text-[#1f2328] dark:text-[#e6edf3] overflow-x-auto">
                        {publicTestCases[activeTestIndex].input}
                      </pre>
                    </div>
                    <div>
                      <span className="text-[#656d76] dark:text-[#848d97] font-semibold text-[11px] block mb-1">
                        Expected Output:
                      </span>
                      <pre className="p-2.5 rounded-lg bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] text-[#1a7f37] dark:text-[#3fb950] font-bold overflow-x-auto">
                        {publicTestCases[activeTestIndex].expectedOutput}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ) : activeTab === 'custom' ? (
              <div className="h-full flex flex-col space-y-2">
                <div className="flex items-center justify-between text-xs text-[#656d76] dark:text-[#848d97]">
                  <span className="font-semibold text-[11px]">Standard Input (stdin):</span>
                  <button
                    onClick={() => setCustomStdin('')}
                    className="flex items-center gap-1 text-[11px] hover:text-rose-500 transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                </div>
                <textarea
                  value={customStdin}
                  onChange={(e) => setCustomStdin(e.target.value)}
                  placeholder="Paste custom input lines here..."
                  className="flex-1 w-full p-2.5 bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] rounded-lg text-xs font-mono text-[#1f2328] dark:text-[#e6edf3] focus:outline-none focus:border-[#8250df] resize-none"
                />
              </div>
            ) : (
              <div className="space-y-3">
                {customRunResult && (
                  <div className="flex items-center gap-4 p-2 rounded-lg bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] text-xs font-mono">
                    <span
                      className={`font-bold flex items-center gap-1.5 ${
                        customRunResult.verdict === 'EXECUTED'
                          ? 'text-[#1a7f37] dark:text-[#3fb950]'
                          : 'text-[#cf222e] dark:text-[#f85149]'
                      }`}
                    >
                      {customRunResult.verdict === 'EXECUTED' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <AlertTriangle className="w-4 h-4" />
                      )}
                      {customRunResult.verdict}
                    </span>
                    <span className="text-[#656d76] dark:text-[#848d97] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {customRunResult.executionTimeMs}ms
                    </span>
                    <span className="text-[#656d76] dark:text-[#848d97] flex items-center gap-1">
                      <Cpu className="w-3 h-3" /> {Math.round(customRunResult.memoryUsedKb / 1024)}MB
                    </span>
                  </div>
                )}

                <pre className="p-3 rounded-lg bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] text-xs font-mono text-[#1f2328] dark:text-[#e6edf3] whitespace-pre-wrap overflow-x-auto min-h-[80px]">
                  {consoleOutput || 'Click "Run" or "Submit" to see execution outputs here.'}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 100% Deterministic Code Execution Visualizer Modal (Zero AI, Lazy-Loaded On Demand) */}
      {isVisualizerModalOpen && visualizerFrames && visualizerFrames.length > 0 && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs">
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] shadow-lg text-xs font-medium text-[#1f2328] dark:text-[#f0f6fc]">
                <Loader2 className="w-4 h-4 animate-spin text-purple-600 dark:text-purple-400" />
                <span>Loading Execution Visualizer...</span>
              </div>
            </div>
          }
        >
          <CodeExecutionVisualizerModal
            isOpen={isVisualizerModalOpen}
            onClose={() => setIsVisualizerModalOpen(false)}
            frames={visualizerFrames}
            code={code}
            language={language as any}
            problemTitle={problem.title}
            problem={problem}
            sampleInput={
              customStdin.trim() ||
              problem.testCases?.[0]?.input ||
              (problem as any).examples?.[0]?.input ||
              ''
            }
          />
        </Suspense>
      )}
    </div>
  );
}
