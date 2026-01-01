import { useEffect } from 'react';
import './WorkspaceLayout.css';
import { IconChartBar, IconLayoutDashboard, IconTarget, IconUsers } from '@tabler/icons-react';
import { useParams, useNavigate, NavLink, Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useGetWorkspaceQuery } from '../../../features/workspace/api/workspaceApi';
import { selectCurrentWorkspace, setCurrentWorkspace } from '../../../features/workspace/model/workspaceSlice';
import { WorkspaceSwitcher } from '../../../features/workspace/ui/WorkspaceSwitcher';

export function WorkspaceLayout() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentWorkspace = useAppSelector(selectCurrentWorkspace);

  const { data: workspace, isLoading, error } = useGetWorkspaceQuery(
    Number(workspaceId),
    { skip: !workspaceId }
  );

  // Синхронизируем workspace в Redux
  useEffect(() => {
    if (workspace && workspace.id !== currentWorkspace?.id) {
      dispatch(setCurrentWorkspace(workspace));
    }
  }, [workspace, currentWorkspace, dispatch]);

  // Обработка ошибок
  useEffect(() => {
    if (error) {
      console.error('Failed to load workspace:', error);
      navigate('/dashboard');
    }
  }, [error, navigate]);

  if (isLoading) {
    return (
      <div className="workspace-layout">
        <div className="workspace-layout__loading">
          <div className="spinner" />
          <p>Загрузка пространства...</p>
        </div>
      </div>
    );
  }

  if (!workspace) {
    return null;
  }

  return (
    <div className="workspace-layout">
      {/* Header */}
      <header className="workspace-layout__header">
        <div className="workspace-layout__header-left">
          <WorkspaceSwitcher />
        </div>

        <nav className="workspace-layout__nav">
          <NavLink 
            to={`/workspace/${workspaceId}`} 
            end 
            className={({ isActive }) => `workspace-layout__nav-link ${isActive ? 'active' : ''}`}
          >
            <IconLayoutDashboard size={20} stroke={1.5} />
            <span>Обзор</span>
          </NavLink>

          <NavLink 
            to={`/workspace/${workspaceId}/goals`} 
            className={({ isActive }) => `workspace-layout__nav-link ${isActive ? 'active' : ''}`}
          >
            <IconTarget size={20} stroke={1.5} />
            <span>Цели</span>
          </NavLink>

          <NavLink 
            to={`/workspace/${workspaceId}/team`} 
            className={({ isActive }) => `workspace-layout__nav-link ${isActive ? 'active' : ''}`}
          >
            <IconUsers size={20} stroke={1.5} />
            <span>Команда</span>
          </NavLink>

          {/* 🆕 НОВАЯ ССЫЛКА */}
          <NavLink 
            to={`/workspace/${workspaceId}/analytics`} 
            className={({ isActive }) => `workspace-layout__nav-link ${isActive ? 'active' : ''}`}
          >
            <IconChartBar size={20} stroke={1.5} />
            <span>Аналитика</span>
          </NavLink>
        </nav>



        <div className="workspace-layout__header-right">
          {/* Здесь можно добавить кнопки действий */}
        </div>
      </header>

      {/* Content */}
      <main className="workspace-layout__content">
        <Outlet />
      </main>
    </div>
  );
}
