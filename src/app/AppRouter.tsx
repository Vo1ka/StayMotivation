import { Routes, Route, Navigate } from 'react-router-dom';
import ProfilePage from '../pages/ProfilePage/ProfilePage';
import  { PrivateRoute } from '../components/PrivateRoute';
import  { PublicRoute } from '../components/PublicRoute';
import SpherePage from '../pages/SpherePage/SpherePage';
import AboutPage from '../pages/AboutPage/AboutPage';
import ContactsPage from '../pages/ContactPage/ContactsPage';
import RulesPage from '../pages/RulesPage/RulesPage';
import { AchievementsPage } from '../pages/AchievementPage/AchievementsPage';
import DashboardPage from '../pages/DashboardPage/DashboardPage';
import LandingPage from '../pages/LandingPage/LandingPage';
import LoginPage from '../pages/LoginPage/LoginPage';
import HomePage from '../pages/HomePage/HomePage';
import PrivacyPage from '../pages/PrivacyPage/PrivacyPage';
import FAQPage from '../pages/FAQPage/FAQPage';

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
      <Route path="/achievements" element={<AchievementsPage userAchievements={[]}/>} />

      {/* Приватные маршруты */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        }
      />
      <Route path="/sphere/:sphereId" element={<SpherePage />} />

      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        }
      />

      {/* Если 404 — вернёмся на главную */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
