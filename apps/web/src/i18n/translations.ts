import { useLanguageStore, AppLanguage } from '../store/useLanguageStore';

export const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    // Navigation & Page Titles
    navProblems: 'Problems',
    navAlgorithms: 'Algorithms',
    navLeaderboard: 'Leaderboard',
    navDailyBoss: 'AI Boss Arena',
    navPracticeLab: 'Practice Lab',
    navProfile: 'Profile',
    navDashboard: 'Dashboard',
    navDevelopers: 'Developers',
    navAdmin: 'Admin Ops',
    navCreateProblem: 'Create Problem',
    navHomeHub: 'Home (Daily Hub)',
    searchQuickProblems: 'Search problems, tags...',
    viewAsStudent: 'View as Student',
    exitStudentPreview: 'Exit Student View',
    signOut: 'Sign Out',
    signIn: 'Sign In',
    potd: 'POTD',

    // Top Header Breadcrumb Titles
    pageTitleHome: 'Daily Coding Hub',
    pageTitleProblems: 'Problem Catalog',
    pageTitleAlgorithms: 'Algorithm Visualizer',
    pageTitleWorkspace: 'Interactive Code Lab',
    pageTitleLeaderboard: 'Global Leaderboards',
    pageTitleDevelopers: 'Developer Community',
    pageTitleDashboard: 'Developer Dashboard',
    pageTitleProfile: 'Developer Profile',
    pageTitleAdmin: 'Admin Mission Control',
    pageTitleAuthoring: 'Problem Authoring Studio',
    pageTitleManagement: 'Problem Management',
    pageTitleProposals: 'Proposal Reviews',
    pageTitleStudio: 'Problem Studio',
    pageTitleDefault: 'AI Code Evolution Lab',

    // Admin Dashboard - Header & Actions
    adminTitle: 'Admin Mission Control',
    enterpriseOps: 'ENTERPRISE OPS',
    adminSubtitle: 'Real-time hardware sandbox telemetry, curriculum governance, and platform operations.',
    refreshTelemetry: 'Refresh Live Telemetry',
    authorBenchmarkProblem: 'Author Benchmark Problem',
    cgroupOnline: 'Cgroup Kernel Sandbox: ONLINE',
    queueBacklog: 'Queue Backlog',
    jobs: 'jobs',
    avgLatency: 'Avg Latency',
    redisPing: 'Redis Ping',

    // Admin Dashboard - Metric Cards
    totalRegisteredStudents: 'TOTAL REGISTERED STUDENTS',
    platformSubmissions: 'PLATFORM SUBMISSIONS (24H)',
    cgroupKernelLatency: 'CGROUP KERNEL LATENCY',
    pendingProposals: 'PENDING PROPOSALS',
    growthThisMonth: 'growth this month',
    passRate: 'pass rate',
    hardwareBudget: 'Hardware budget: 512 MB memory',
    reviewProposalsQueue: 'Review Proposals Queue',

    // Admin Dashboard - Curriculum & Proposals Section
    curriculumAndProposals: 'Curriculum & Community Proposals',
    manageCatalog: 'Manage Catalog',
    allProposalsReviewed: 'All community proposals have been reviewed. Queue is clear!',
    catalogBreakdown: 'CATALOG BREAKDOWN',
    published: 'Published',
    practiceLab: 'Practice Lab',
    pending: 'Pending',
    createNewCatalogProblem: 'Create New Catalog Problem',

    // Admin Dashboard - Sandbox Hardware & Telemetry
    sandboxHardwareTelemetry: 'Sandbox Hardware & Telemetry',
    kernelIsolationEngine: 'Kernel Isolation Engine',
    executionMemoryCeiling: 'Execution Memory Ceiling',
    workerNodePool: 'Worker Node Pool',
    gatewayRssMemory: 'Gateway RSS Memory',
    systemUptime: 'System Uptime',
    maintenanceUtilities: 'MAINTENANCE UTILITIES',
    flushRedisCaches: 'Flush Redis Caches',
    testKernelPing: 'Test Kernel Ping',
    statusOnline: 'ONLINE',

    // Admin Dashboard - Live Student Submissions Stream
    liveEvaluationStream: 'Live Student Evaluation Stream',
    allVerdicts: 'All Verdicts',
    searchSubmissionsPlaceholder: 'Search student, problem or language...',
    verdictAccepted: 'ACCEPTED',
    verdictWrongAnswer: 'WRONG ANSWER',
    verdictTimeLimit: 'TIME LIMIT EXCEEDED',
    verdictRuntimeError: 'RUNTIME ERROR',
    colStudent: 'Student',
    colProblem: 'Problem',
    colStatus: 'Status',
    colTime: 'Time',
    noLiveSubmissions: 'No matching submissions found.',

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

    // Profile & Common
    editProfile: 'Edit Profile',
    achievements: 'Achievements',
    saveProfile: 'Save Profile',
    cancel: 'Cancel',
    save: 'Save',
    back: 'Back',
    loading: 'Loading...'
  },
  hi: {
    // Navigation & Page Titles
    navProblems: 'समस्याएं (Problems)',
    navAlgorithms: 'एल्गोरिदम',
    navLeaderboard: 'लीडरबोर्ड',
    navDailyBoss: 'एआई बॉस एरीना',
    navPracticeLab: 'अभ्यास लैब',
    navProfile: 'प्रोफ़ाइल',
    navDashboard: 'डैशबोर्ड',
    navDevelopers: 'डेवलपर्स',
    navAdmin: 'एडमिन ऑप्स',
    navCreateProblem: 'नया प्रश्न बनाएं',
    navHomeHub: 'होम (दैनिक हब)',
    searchQuickProblems: 'समस्याएं, टैग खोजें...',
    viewAsStudent: 'छात्र के रूप में देखें',
    exitStudentPreview: 'छात्र व्यू से बाहर निकलें',
    signOut: 'लॉग आउट',
    signIn: 'लॉग इन करें',
    potd: 'आज का प्रश्न',

    // Top Header Breadcrumb Titles
    pageTitleHome: 'दैनिक कोडिंग हब',
    pageTitleProblems: 'समस्या कैटलॉग',
    pageTitleAlgorithms: 'एल्गोरिदम विजुअलाइज़र',
    pageTitleWorkspace: 'इंटरैक्टिव कोड लैब',
    pageTitleLeaderboard: 'ग्लोबल लीडरबोर्ड',
    pageTitleDevelopers: 'डेवलपर समुदाय',
    pageTitleDashboard: 'डेवलपर डैशबोर्ड',
    pageTitleProfile: 'डेवलपर प्रोफ़ाइल',
    pageTitleAdmin: 'एडमिन मिशन कंट्रोल',
    pageTitleAuthoring: 'समस्या निर्माण स्टूडियो',
    pageTitleManagement: 'समस्या प्रबंधन',
    pageTitleProposals: 'प्रस्ताव समीक्षा',
    pageTitleStudio: 'प्रॉब्लम स्टूडियो',
    pageTitleDefault: 'एआई कोड इवोल्यूशन लैब',

    // Admin Dashboard - Header & Actions
    adminTitle: 'एडमिन मिशन कंट्रोल',
    enterpriseOps: 'एंटरप्राइज ऑप्स',
    adminSubtitle: 'रियल-टाइम हार्डवेयर सैंडबॉक्स टेलीमेट्री, पाठ्यक्रम प्रशासन, और प्लेटफ़ॉर्म संचालन।',
    refreshTelemetry: 'लाइव टेलीमेट्री रीफ्रेश करें',
    authorBenchmarkProblem: 'नया बेंचमार्क प्रश्न बनाएं',
    cgroupOnline: 'कर्नेल सैंडबॉक्स: ऑनलाइन (सक्रिय)',
    queueBacklog: 'कतार बैकलॉग',
    jobs: 'कार्य',
    avgLatency: 'औसत विलंबता',
    redisPing: 'रेडिस पिंग',

    // Admin Dashboard - Metric Cards
    totalRegisteredStudents: 'कुल पंजीकृत छात्र',
    platformSubmissions: 'प्लेटफ़ॉर्म सबमिशन (24 घंटे)',
    cgroupKernelLatency: 'कर्नेल निष्पादन विलंबता',
    pendingProposals: 'लंबित प्रस्ताव',
    growthThisMonth: 'इस महीने वृद्धि',
    passRate: 'पास दर',
    hardwareBudget: 'हार्डवेयर बजट: 512 MB मेमोरी',
    reviewProposalsQueue: 'प्रस्ताव कतार की समीक्षा करें',

    // Admin Dashboard - Curriculum & Proposals Section
    curriculumAndProposals: 'पाठ्यक्रम और समुदाय प्रस्ताव',
    manageCatalog: 'कैटलॉग प्रबंधित करें',
    allProposalsReviewed: 'सभी सामुदायिक प्रस्तावों की समीक्षा हो चुकी है। कतार खाली है!',
    catalogBreakdown: 'कैटलॉग विवरण',
    published: 'प्रकाशित',
    practiceLab: 'अभ्यास लैब',
    pending: 'लंबित',
    createNewCatalogProblem: 'नया कैटलॉग प्रश्न बनाएं',

    // Admin Dashboard - Sandbox Hardware & Telemetry
    sandboxHardwareTelemetry: 'सैंडबॉक्स हार्डवेयर और टेलीमेट्री',
    kernelIsolationEngine: 'कर्नेल आइसोलेशन इंजन',
    executionMemoryCeiling: 'निष्पादन मेमोरी सीमा',
    workerNodePool: 'वर्कर नोड पूल',
    gatewayRssMemory: 'गेटवे आरएसएस मेमोरी',
    systemUptime: 'सिस्टम अपटाइम',
    maintenanceUtilities: 'रखरखाव उपकरण',
    flushRedisCaches: 'रेडिस कैश खाली करें',
    testKernelPing: 'कर्नेल पिंग टेस्ट करें',
    statusOnline: 'ऑनलाइन (सक्रिय)',

    // Admin Dashboard - Live Student Submissions Stream
    liveEvaluationStream: 'लाइव छात्र मूल्यांकन स्ट्रीम',
    allVerdicts: 'सभी परिणाम',
    searchSubmissionsPlaceholder: 'छात्र, समस्या या भाषा खोजें...',
    verdictAccepted: 'स्वीकृत (ACCEPTED)',
    verdictWrongAnswer: 'गलत उत्तर (WRONG ANSWER)',
    verdictTimeLimit: 'समय सीमा समाप्त (TLE)',
    verdictRuntimeError: 'रनटाइम त्रुटि (RE)',
    colStudent: 'छात्र',
    colProblem: 'समस्या',
    colStatus: 'स्थिति',
    colTime: 'समय',
    noLiveSubmissions: 'कोई सबमिशन नहीं मिला।',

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

    // Profile & Common
    editProfile: 'प्रोफ़ाइल संपादित करें',
    achievements: 'उपलब्धियां',
    saveProfile: 'प्रोफ़ाइल सहेजें',
    cancel: 'रद्द करें',
    save: 'सहेजें',
    back: 'पीछे जाएं',
    loading: 'लोड हो रहा है...'
  },
  hinglish: {
    // Navigation & Page Titles
    navProblems: 'Problems',
    navAlgorithms: 'Algorithms',
    navLeaderboard: 'Leaderboard',
    navDailyBoss: 'AI Boss Arena',
    navPracticeLab: 'Practice Lab',
    navProfile: 'Profile',
    navDashboard: 'Dashboard',
    navDevelopers: 'Developers',
    navAdmin: 'Admin Ops',
    navCreateProblem: 'Create Problem',
    navHomeHub: 'Home (Daily Hub)',
    searchQuickProblems: 'Problems, tags search karein...',
    viewAsStudent: 'Student View Dekhein',
    exitStudentPreview: 'Student View Se Exit Karein',
    signOut: 'Sign Out',
    signIn: 'Sign In',
    potd: 'POTD',

    // Top Header Breadcrumb Titles
    pageTitleHome: 'Daily Coding Hub',
    pageTitleProblems: 'Problem Catalog',
    pageTitleAlgorithms: 'Algorithm Visualizer',
    pageTitleWorkspace: 'Interactive Code Lab',
    pageTitleLeaderboard: 'Global Leaderboards',
    pageTitleDevelopers: 'Developer Community',
    pageTitleDashboard: 'Developer Dashboard',
    pageTitleProfile: 'Developer Profile',
    pageTitleAdmin: 'Admin Mission Control',
    pageTitleAuthoring: 'Problem Authoring Studio',
    pageTitleManagement: 'Problem Management',
    pageTitleProposals: 'Proposal Reviews',
    pageTitleStudio: 'Problem Studio',
    pageTitleDefault: 'AI Code Evolution Lab',

    // Admin Dashboard - Header & Actions
    adminTitle: 'Admin Mission Control',
    enterpriseOps: 'ENTERPRISE OPS',
    adminSubtitle: 'Real-time hardware sandbox telemetry, curriculum governance, aur platform operations.',
    refreshTelemetry: 'Live Telemetry Refresh Karein',
    authorBenchmarkProblem: 'Benchmark Problem Banayein',
    cgroupOnline: 'Cgroup Kernel Sandbox: ONLINE',
    queueBacklog: 'Queue Backlog',
    jobs: 'jobs',
    avgLatency: 'Avg Latency',
    redisPing: 'Redis Ping',

    // Admin Dashboard - Metric Cards
    totalRegisteredStudents: 'TOTAL REGISTERED STUDENTS',
    platformSubmissions: 'PLATFORM SUBMISSIONS (24H)',
    cgroupKernelLatency: 'CGROUP KERNEL LATENCY',
    pendingProposals: 'PENDING PROPOSALS',
    growthThisMonth: 'growth is mahine',
    passRate: 'pass rate',
    hardwareBudget: 'Hardware budget: 512 MB memory',
    reviewProposalsQueue: 'Proposals Queue Review Karein',

    // Admin Dashboard - Curriculum & Proposals Section
    curriculumAndProposals: 'Curriculum & Community Proposals',
    manageCatalog: 'Catalog Manage Karein',
    allProposalsReviewed: 'Sabhi community proposals review ho chuke hain. Queue clear hai!',
    catalogBreakdown: 'CATALOG BREAKDOWN',
    published: 'Published',
    practiceLab: 'Practice Lab',
    pending: 'Pending',
    createNewCatalogProblem: 'Naya Catalog Problem Banayein',

    // Admin Dashboard - Sandbox Hardware & Telemetry
    sandboxHardwareTelemetry: 'Sandbox Hardware & Telemetry',
    kernelIsolationEngine: 'Kernel Isolation Engine',
    executionMemoryCeiling: 'Execution Memory Ceiling',
    workerNodePool: 'Worker Node Pool',
    gatewayRssMemory: 'Gateway RSS Memory',
    systemUptime: 'System Uptime',
    maintenanceUtilities: 'MAINTENANCE UTILITIES',
    flushRedisCaches: 'Redis Cache Flush Karo',
    testKernelPing: 'Kernel Ping Test Karo',
    statusOnline: 'ONLINE',

    // Admin Dashboard - Live Student Submissions Stream
    liveEvaluationStream: 'Live Student Evaluation Stream',
    allVerdicts: 'All Verdicts',
    searchSubmissionsPlaceholder: 'Student, problem ya language search karein...',
    verdictAccepted: 'ACCEPTED',
    verdictWrongAnswer: 'WRONG ANSWER',
    verdictTimeLimit: 'TIME LIMIT EXCEEDED',
    verdictRuntimeError: 'RUNTIME ERROR',
    colStudent: 'Student',
    colProblem: 'Problem',
    colStatus: 'Status',
    colTime: 'Time',
    noLiveSubmissions: 'Koi matching submission nahi mila.',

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

    // Profile & Common
    editProfile: 'Profile Edit Karo',
    achievements: 'Achievements',
    saveProfile: 'Profile Save Karo',
    cancel: 'Cancel',
    save: 'Save',
    back: 'Peeche Jayein',
    loading: 'Loading...'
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
