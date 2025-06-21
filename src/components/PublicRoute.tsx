import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import type { RootState } from '../app/store';
import type { JSX } from 'react';

interface PublicRouteProps {
  children: JSX.Element;
}
export function PublicRoute({ children }: PublicRouteProps) {
  const user = useSelector((state: RootState) => state.auth.user);
  return user ? <Navigate to="/dashboard" /> : children;
}