import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { PublicRoute } from '../components/PublicRoute';

// 🔥 КРИТИЧНЫЕ СТРАНИЦЫ (обычный импорт)
import HomePage from '../pages/HomePage/HomePage';
import LandingPage from '../pages/LandingPage/LandingPage';
import LoginPage from '../pages/LoginPage/LoginPage';
import RegisterPage from '../pages/RegisterPage/RegisterPage';

// 🚀 LAZY LOAD: Публичные страницы
const AboutPage = lazy(() => import('../pages/AboutPage/AboutPage'));
const ContactsPage = lazy(() => import('../pages/ContactPage/ContactsPage'));
const RulesPage = lazy(() => import('../pages/RulesPage/RulesPage'));
const PrivacyPage = lazy(() => import('../pages/PrivacyPage/PrivacyPage'));
const FAQPage = lazy(() => import('../pages/FAQPage/FAQPage'));
const AchievementsPage = lazy(() => import('../pages/AchievementPage/AchievementsPage'));

// 🚀 LAZY LOAD: Приватные страницы
const DashboardPage = lazy(() => import('../pages/DashboardPage/DashboardPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage/ProfilePage'));
const FriendsPage = lazy(() => import('../pages/FriendsPage/FriendsPage'));
const SpherePage = lazy(() => import('../pages/SpherePage/SpherePage'));

// 🚀 LAZY LOAD: Workspace (отдельный чанк)
const WorkspaceLayout = lazy(() =>
  import('../shared/components/Workspace/WorkspaceLayout').then((m) => ({
    default: m.WorkspaceLayout,
  }))
);
const WorkspaceDashboard = lazy(() =>
  import('../pages/WorkspacePage/WorkspaceDashboard').then((m) => ({
    default: m.WorkspaceDashboard,
  }))
);
const WorkspaceGoals = lazy(() =>
  import('../pages/WorkspacePage/WorkspaceGoals').then((m) => ({
    default: m.WorkspaceGoals,
  }))
);
const WorkspaceTeam = lazy(() =>
  import('../pages/WorkspacePage/WorkspaceTeam').then((m) => ({
    default: m.WorkspaceTeam,
  }))
);

// 🆕 НОВЫЕ СТРАНИЦЫ WORKSPACE
const TeamGoalDetails = lazy(() =>
  import('../features/workspace/ui/TeamGoalDetails').then((m) => ({
    default: m.TeamGoalDetails,
  }))
);
const WorkspaceAnalytics = lazy(() =>
  import('../features/workspace/ui/WorkspaceAnalytics').then((m) => ({
    default: m.WorkspaceAnalytics,
  }))
);

// 🎨 LOADING КОМПОНЕНТ
function PageLoader() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        flexDirection: 'column',
        gap: '1rem',
        color: '#a0a0a0',
        background: '#0a0a0a',
      }}
    >
      <div
        style={{
          width: '40px',
          height: '40px',
          border: '3px solid rgba(18, 239, 147, 0.2)',
          borderTopColor: '#12ef93',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <p style={{ margin: 0, fontSize: '0.9375rem' }}>Загрузка...</p>
      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}

export function AppRouter() {
  return (
    <Routes>
      {/* ============================================ */}
      {/* ПУБЛИЧНЫЕ МАРШРУТЫ (без lazy load)          */}
      {/* ============================================ */}
      <Route path="/" element={<HomePage />} />
      <Route path="/landing" element={<LandingPage />} />

      {/* Логин/Регистрация — только для гостей */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />

      {/* ============================================ */}
      {/* ПУБЛИЧНЫЕ СТРАНИЦЫ (с lazy load)            */}
      {/* ============================================ */}
      <Route
        path="/rules"
        element={
          <Suspense fallback={<PageLoader />}>
            <RulesPage />
          </Suspense>
        }
      />
      <Route
        path="/contacts"
        element={
          <Suspense fallback={<PageLoader />}>
            <ContactsPage />
          </Suspense>
        }
      />
      <Route
        path="/about"
        element={
          <Suspense fallback={<PageLoader />}>
            <AboutPage />
          </Suspense>
        }
      />
      <Route
        path="/privacy"
        element={
          <Suspense fallback={<PageLoader />}>
            <PrivacyPage />
          </Suspense>
        }
      />
      <Route
        path="/faq"
        element={
          <Suspense fallback={<PageLoader />}>
            <FAQPage />
          </Suspense>
        }
      />
      <Route
        path="/achievements"
        element={
          <Suspense fallback={<PageLoader />}>
            <AchievementsPage />
          </Suspense>
        }
      />

      {/* ============================================ */}
      {/* ПРИВАТНЫЕ МАРШРУТЫ (с lazy load)            */}
      {/* ============================================ */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <DashboardPage />
            </Suspense>
          </ProtectedRoute>
        }
      />

      <Route
        path="/friends"
        element={
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <FriendsPage />
            </Suspense>
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile/:userId?"
        element={
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <ProfilePage />
            </Suspense>
          </ProtectedRoute>
        }
      />

      <Route
        path="/sphere/:sphereId"
        element={
          <Suspense fallback={<PageLoader />}>
            <SpherePage />
          </Suspense>
        }
      />

      {/* ============================================ */}
      {/* WORKSPACE МАРШРУТЫ (отдельный чанк)         */}
      {/* ============================================ */}
      <Route
        path="/workspace/:workspaceId"
        element={
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <WorkspaceLayout />
            </Suspense>
          </ProtectedRoute>
        }
      >
        {/* Обзор команды */}
        <Route
          index
          element={
            <Suspense fallback={<PageLoader />}>
              <WorkspaceDashboard />
            </Suspense>
          }
        />

        {/* Список целей */}
        <Route
          path="goals"
          element={
            <Suspense fallback={<PageLoader />}>
              <WorkspaceGoals />
            </Suspense>
          }
        />

        {/* Детали цели */}
        <Route
          path="goals/:goalId"
          element={
            <Suspense fallback={<PageLoader />}>
              <TeamGoalDetails />
            </Suspense>
          }
        />

        {/* Команда */}
        <Route
          path="team"
          element={
            <Suspense fallback={<PageLoader />}>
              <WorkspaceTeam />
            </Suspense>
          }
        />

        {/* Аналитика */}
        <Route
          path="analytics"
          element={
            <Suspense fallback={<PageLoader />}>
              <WorkspaceAnalytics />
            </Suspense>
          }
        />
      </Route>

      {/* ============================================ */}
      {/* 404 REDIRECT                                */}
      {/* ============================================ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
