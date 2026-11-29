import { useLanguageStore, AppLanguage } from '../store/useLanguageStore';

export const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    // Navigation
    navProblems: 'Problems',
    navAlgorithms: 'Algorithms',
    navLeaderboard: 'Leaderboard',
    navDailyBoss: 'AI Boss Arena',
    navPracticeLab: 'Practice Lab',
    navProfile: 'Profile',
    navDashboard: 'Dashboard',

    // Workspace Actions
    runCode: 'Run Code',
    submit: 'Submit Solution',
    running: 'Running...',
    submitting: 'Submitting...',
    reset: 'Reset',
    formatCode: 'Format Code',
    share: 'Share',
    forkPractice: 'Fork to Practice',
    zenMode: 'Zen Mode',
    copy: 'Copy',
    copied: 'Copied',

    // Workspace Tabs
    tabDescription: 'Description',
    tabEvaluation: 'AI Evaluation',
    tabCompare: 'Compare Solutions',
    tabSubmissions: 'My Submissions',

    // Problem Details & Sections
    problemStatement: 'Problem Statement',
    inputFormat: 'Input Format',
    outputFormat: 'Output Format',
    constraints: 'Constraints',
    examples: 'Examples',
    explanation: 'Explanation',
    executionLimits: 'Execution Limits',
    timeLimit: 'Time Limit',
    memoryLimit: 'Memory Limit',

    // Console & Test Cases
    testCases: 'Test Cases',
    customInput: 'Custom Input',
    executionConsole: 'Execution Console',
    passedTests: 'Passed',
    failedTests: 'Failed',
    testResults: 'Test Results',
    runtime: 'Runtime',
    memory: 'Memory',

    // Difficulties & Badges
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    practiceLabBadge: 'Practice Lab',

    // Language Selector
    language: 'Language',
    selectLanguage: 'Select Language',
    langEn: 'English',
    langHi: 'हिन्दी',
    langHinglish: 'Hinglish',
    translateProblem: 'Translate Problem',

    // Profile & Footer
    editProfile: 'Edit Profile',
    achievements: 'Achievements',
    saveProfile: 'Save Profile',
    cancel: 'Cancel'
  },
  hi: {
    // Navigation
    navProblems: 'समस्याएं (Problems)',
    navAlgorithms: 'एल्गोरिदम',
    navLeaderboard: 'लीडरबोर्ड',
    navDailyBoss: 'एआई बॉस एरीना',
    navPracticeLab: 'अभ्यास लैब',
    navProfile: 'प्रोफ़ाइल',
    navDashboard: 'डैशबोर्ड',

    // Workspace Actions
    runCode: 'कोड रन करें',
    submit: 'सॉल्यूशन सबमिट करें',
    running: 'रन हो रहा है...',
    submitting: 'सबमिट हो रहा है...',
    reset: 'रीसेट करें',
    formatCode: 'कोड फ़ॉर्मेट करें',
    share: 'शेयर करें',
    forkPractice: 'अभ्यास में फ़ोर्क करें',
    zenMode: 'ज़ेन मोड',
    copy: 'कॉपी करें',
    copied: 'कॉपी हो गया',

    // Workspace Tabs
    tabDescription: 'विवरण (Description)',
    tabEvaluation: 'एआई मूल्यांकन (AI Report)',
    tabCompare: 'समाधान तुलना',
    tabSubmissions: 'मेरे सबमिशन',

    // Problem Details & Sections
    problemStatement: 'समस्या का विवरण (Problem Statement)',
    inputFormat: 'इनपुट फ़ॉर्मेट',
    outputFormat: 'आउटपुट फ़ॉर्मेट',
    constraints: 'सीमाएं (Constraints)',
    examples: 'उदाहरण (Examples)',
    explanation: 'स्पष्टीकरण (Explanation)',
    executionLimits: 'निष्पादन सीमाएं',
    timeLimit: 'समय सीमा',
    memoryLimit: 'मेमोरी सीमा',

    // Console & Test Cases
    testCases: 'टेस्ट केसेस',
    customInput: 'कस्टम इनपुट',
    executionConsole: 'एग्जीक्यूशन कंसोल',
    passedTests: 'सफल',
    failedTests: 'विफल',
    testResults: 'टेस्ट परिणाम',
    runtime: 'रनटाइम',
    memory: 'मेमोरी',

    // Difficulties & Badges
    easy: 'सरल (Easy)',
    medium: 'मध्यम (Medium)',
    hard: 'कठिन (Hard)',
    practiceLabBadge: 'अभ्यास लैब',

    // Language Selector
    language: 'भाषा',
    selectLanguage: 'भाषा चुनें',
    langEn: 'English',
    langHi: 'हिन्दी',
    langHinglish: 'Hinglish',
    translateProblem: 'समस्या का अनुवाद करें',

    // Profile & Footer
    editProfile: 'प्रोफ़ाइल संपादित करें',
    achievements: 'उपलब्धियां',
    saveProfile: 'प्रोफ़ाइल सहेजें',
    cancel: 'रद्द करें'
  },
  hinglish: {
    // Navigation
    navProblems: 'Problems',
    navAlgorithms: 'Algorithms',
    navLeaderboard: 'Leaderboard',
    navDailyBoss: 'AI Boss Arena',
    navPracticeLab: 'Practice Lab',
    navProfile: 'Profile',
    navDashboard: 'Dashboard',

    // Workspace Actions
    runCode: 'Code Run Karo',
    submit: 'Solution Submit Karo',
    running: 'Run ho raha hai...',
    submitting: 'Submit ho raha hai...',
    reset: 'Reset Karo',
    formatCode: 'Code Format Karo',
    share: 'Share Karo',
    forkPractice: 'Practice me Fork Karo',
    zenMode: 'Zen Mode',
    copy: 'Copy',
    copied: 'Copied',

    // Workspace Tabs
    tabDescription: 'Problem Samajhiye',
    tabEvaluation: 'AI Feedback & Tips',
    tabCompare: 'Solutions Compare Karo',
    tabSubmissions: 'Mere Submissions',

    // Problem Details & Sections
    problemStatement: 'Problem Statement (Samasya)',
    inputFormat: 'Input Format',
    outputFormat: 'Output Format',
    constraints: 'Constraints (Seemayein)',
    examples: 'Examples',
    explanation: 'Explanation',
    executionLimits: 'Execution Limits',
    timeLimit: 'Time Limit',
    memoryLimit: 'Memory Limit',

    // Console & Test Cases
    testCases: 'Test Cases',
    customInput: 'Custom Input',
    executionConsole: 'Execution Console',
    passedTests: 'Passed',
    failedTests: 'Failed',
    testResults: 'Test Results',
    runtime: 'Runtime',
    memory: 'Memory',

    // Difficulties & Badges
    easy: 'Easy (Aasan)',
    medium: 'Medium',
    hard: 'Hard (Kathin)',
    practiceLabBadge: 'Practice Lab',

    // Language Selector
    language: 'Language (Bhasha)',
    selectLanguage: 'Language Chunein',
    langEn: 'English',
    langHi: 'हिन्दी',
    langHinglish: 'Hinglish',
    translateProblem: 'Problem Translate Karo',

    // Profile & Footer
    editProfile: 'Profile Edit Karo',
    achievements: 'Achievements',
    saveProfile: 'Profile Save Karo',
    cancel: 'Cancel'
  }
};

export function useTranslation() {
  const currentLanguage = useLanguageStore((s) => s.currentLanguage);
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  const t = (key: string): string => {
    return TRANSLATIONS[currentLanguage]?.[key] || TRANSLATIONS['en']?.[key] || key;
  };

  return { t, currentLanguage, setLanguage };
}
