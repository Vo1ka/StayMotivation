import { Routes, Route, Navigate } from 'react-router-dom';
import ProfilePage from '../pages/ProfilePage/ProfilePage';
import  { PublicRoute } from '../components/PublicRoute';
import SpherePage from '../pages/SpherePage/SpherePage';
import AboutPage from '../pages/AboutPage/AboutPage';
import ContactsPage from '../pages/ContactPage/ContactsPage';
import RulesPage from '../pages/RulesPage/RulesPage';
import DashboardPage from '../pages/DashboardPage/DashboardPage';
import LandingPage from '../pages/LandingPage/LandingPage';
import LoginPage from '../pages/LoginPage/LoginPage';
import HomePage from '../pages/HomePage/HomePage';
import PrivacyPage from '../pages/PrivacyPage/PrivacyPage';
import FAQPage from '../pages/FAQPage/FAQPage';
import ProtectedRoute from '../components/ProtectedRoute';
import AchievementsPage from '../pages/AchievementPage/AchievementsPage';
import RegisterPage from '../pages/RegisterPage/RegisterPage';
import GroupDashboard from '../features/groups/UI/GroupDashboard/GroupDashboard';
import GroupDetailsPage from '../pages/GroupDetailsPage/GroupDetailsPage';
import FriendsPage from '../pages/FriendsPage/FriendsPage';
import { WorkspaceDashboard } from '../pages/WorkspacePage/WorkspaceDashboard';
import { WorkspaceGoals } from '../pages/WorkspacePage/WorkspaceGoals';
import { WorkspaceTeam } from '../pages/WorkspacePage/WorkspaceTeam';
import { WorkspaceLayout } from '../shared/components/Workspace/WorkspaceLayout';

export function AppRouter() {

  return (
    <Routes>
      {/* Главная — для всех */}
      <Route path="/" element={<HomePage />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/rules" element={<RulesPage />} />
      <Route path="/contacts" element={<ContactsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/faq" element={<FAQPage />} />
      {/* Логин — только для гостей */}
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
      <Route path="/achievements" element={<AchievementsPage />} />

      {/* Приватные маршруты */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/friends"
        element={
          <ProtectedRoute>
            <FriendsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={`/groups/:groupId`}
        element={
          <ProtectedRoute>
            <GroupDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route path="/groups" element={
        <ProtectedRoute>
          <GroupDashboard />
        </ProtectedRoute>
        } />

      <Route path="/sphere/:sphereId" element={<SpherePage />} />
      <Route path="/profile/:userId" element={<ProfilePage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* 🆕 Protected routes - Workspace */}
       <Route
        path="/workspace/:workspaceId"
        element={
          <ProtectedRoute>
            <WorkspaceLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<WorkspaceDashboard />} />
        <Route path="goals" element={<WorkspaceGoals />} />
        <Route path="team" element={<WorkspaceTeam />} />
      </Route>

      

      {/* Если 404 — вернёмся на главную */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
