import React, { useState, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { TopHeader } from './components/TopHeader';
import { MobileBottomNav } from './components/mobile/MobileBottomNav';
import { Footer } from './components/Footer';

const SidebarDrawer = React.lazy(() =>
  import('./components/SidebarDrawer').then((m) => ({ default: m.SidebarDrawer }))
);
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { useAuthStore } from './store/useAuthStore';
import { PageLoadingFallback } from './components/ui/PageLoadingFallback';
import { NetworkStatusIndicator } from './components/NetworkStatusIndicator';
import { ToastContainer } from './components/ui/ToastContainer';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

// 🚀 Dynamic Route-Level Code Splitting (Lazy-loaded on demand)
const HeroLandingPage = React.lazy(() => import('./pages/HeroLandingPage').then(m => ({ default: m.HeroLandingPage })));
const DeveloperHomePage = React.lazy(() => import('./pages/DeveloperHomePage').then(m => ({ default: m.DeveloperHomePage })));
const ProblemListPage = React.lazy(() => import('./pages/ProblemListPage').then(m => ({ default: m.ProblemListPage })));
const WorkspacePage = React.lazy(() => import('./pages/WorkspacePage').then(m => ({ default: m.WorkspacePage })));
const LeaderboardPage = React.lazy(() => import('./pages/LeaderboardPage').then(m => ({ default: m.LeaderboardPage })));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const LoginPage = React.lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = React.lazy(() => import('./pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const AlgorithmsPage = React.lazy(() => import('./pages/AlgorithmsPage').then(m => ({ default: m.AlgorithmsPage })));
const AlgorithmDetailPage = React.lazy(() => import('./pages/AlgorithmDetailPage').then(m => ({ default: m.AlgorithmDetailPage })));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const CreateProblemPage = React.lazy(() => import('./pages/CreateProblemPage').then(m => ({ default: m.CreateProblemPage })));
const AdminProblemReviewPage = React.lazy(() => import('./pages/AdminProblemReviewPage').then(m => ({ default: m.AdminProblemReviewPage })));
const AdminProblemManagementPage = React.lazy(() => import('./pages/AdminProblemManagementPage').then(m => ({ default: m.AdminProblemManagementPage })));
const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const DeveloperProfilePage = React.lazy(() => import('./pages/DeveloperProfilePage').then(m => ({ default: m.DeveloperProfilePage })));
const DeveloperDirectoryPage = React.lazy(() => import('./pages/DeveloperDirectoryPage').then(m => ({ default: m.DeveloperDirectoryPage })));
const LFtLPage = React.lazy(() => import('./pages/LFtLPage').then(m => ({ default: m.LFtLPage })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '1000000000000-dummygoogleclientidforinitialization.apps.googleusercontent.com';

function HomeRoute() {
  const isInitializing = useAuthStore((s) => s.isInitializing);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const isStudentPreviewMode = useAuthStore((s) => s.isStudentPreviewMode);

  if (isAuthenticated) {
    if ((user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR') && !isStudentPreviewMode) {
      return <AdminDashboardPage />;
    }
    return <DeveloperHomePage />;
  }

  // If rehydrating an existing saved user session, show brief non-blocking fallback;
  // Guest/first-time visitors immediately get the Hero Landing Page with 0-second delay.
  if (isInitializing && user) {
    return <PageLoadingFallback message="Loading AiCA Evolution Lab..." />;
  }

  return <HeroLandingPage />;
}

function DashboardRoute() {
  const isInitializing = useAuthStore((s) => s.isInitializing);
  const user = useAuthStore((s) => s.user);
  const isStudentPreviewMode = useAuthStore((s) => s.isStudentPreviewMode);

  if (isInitializing) {
    return <PageLoadingFallback message="Loading your dashboard..." />;
  }

  if ((user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR') && !isStudentPreviewMode) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <DashboardPage />;
}

function AppLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hasOpenedSidebar, setHasOpenedSidebar] = useState(false);

  const handleOpenSidebar = () => {
    setHasOpenedSidebar(true);
    setSidebarOpen(true);
  };
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const isStudioPage =
    location.pathname.startsWith('/lftl') ||
    location.pathname.startsWith('/workspace') ||
    (location.pathname.startsWith('/problems/') && location.pathname !== '/problems');

  return (
    <div
      className={`flex flex-col bg-[#f6f8fa] dark:bg-[#010409] text-[#1f2328] dark:text-[#e6edf3] font-sans transition-colors duration-200 ${
        isStudioPage ? 'h-screen overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Network Connectivity Indicator */}
      <NetworkStatusIndicator />

      {/* Global Non-blocking Notification Toasts */}
      <ToastContainer />

      {/* Top Utility Header Bar with Profile & Logout dropdown */}
      {!isAuthPage && (
        <TopHeader
          onOpenSidebar={handleOpenSidebar}
        />
      )}

      {/* GitHub-style Flyout Sidebar Drawer (Lazy-loaded on first open to keep initial shell lightweight) */}
      {hasOpenedSidebar && (
        <Suspense fallback={null}>
          <SidebarDrawer
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        </Suspense>
      )}

      <div className={`flex-1 flex flex-col min-w-0 ${isStudioPage ? 'min-h-0 overflow-hidden' : ''}`}>
        <main className={`flex-1 flex flex-col min-w-0 ${isStudioPage ? 'min-h-0 overflow-hidden' : !isAuthPage ? 'pb-20 md:pb-0' : ''}`}>
          <ErrorBoundary level="route">
            <Suspense fallback={<PageLoadingFallback />}>
              <Routes>
                <Route path="/" element={<HomeRoute />} />
                <Route
                  path="/problems"
                  element={
                    <ProtectedRoute requireAuth>
                      <ProblemListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/problems/:id"
                  element={
                    <ProtectedRoute requireAuth>
                      <WorkspacePage />
                    </ProtectedRoute>
                  }
                />
              <Route
                path="/algorithms"
                element={
                  <ProtectedRoute requireAuth>
                    <AlgorithmsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/algorithms/:slug"
                element={
                  <ProtectedRoute requireAuth>
                    <AlgorithmDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/workspace/:id"
                element={
                  <ProtectedRoute requireAuth>
                    <WorkspacePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/lftl"
                element={
                  <ProtectedRoute requireAuth={false}>
                    <LFtLPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/lftl/:slug"
                element={
                  <ProtectedRoute requireAuth={false}>
                    <LFtLPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/leaderboard"
                element={
                  <ProtectedRoute requireAuth>
                    <LeaderboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/developers"
                element={
                  <ProtectedRoute requireAuth>
                    <DeveloperDirectoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/developers/:username"
                element={
                  <ProtectedRoute requireAuth>
                    <DeveloperProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute requireAuth>
                    <DashboardRoute />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute requireAuth>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/create-problem"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'INSTRUCTOR']}>
                    <CreateProblemPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'INSTRUCTOR']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'INSTRUCTOR']}>
                    <Navigate to="/admin/dashboard" replace />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/proposals"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'INSTRUCTOR']}>
                    <AdminProblemReviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/problems"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'INSTRUCTOR']}>
                    <AdminProblemManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              {/* 404 Catch-All Route for Undefined Paths */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {!isAuthPage && !isStudioPage && (
        <Footer />
      )}
      </div>
      {/* Native Mobile Bottom Navigation Bar */}
      <MobileBottomNav />
    </div>
  );
}

export function App() {
  React.useEffect(() => {
    // Background fast-path silent authentication rehydration
    useAuthStore.getState().initAuth();
  }, []);

  return (
    <ErrorBoundary level="global">
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  );
}
export default App;
