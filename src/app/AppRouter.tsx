import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import ProfilePage from '../pages/ProfilePage';
import  { PrivateRoute } from '../components/PrivateRoute';
import  { PublicRoute } from '../components/PublicRoute';
import SpherePage from '../pages/SpherePage';
import { AchievementsPage } from '../pages/AchievementsPage';

export function AppRouter() {

  return (
    <Routes>
      {/* Главная — для всех */}
      <Route path="/" element={<LandingPage />} />
      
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
