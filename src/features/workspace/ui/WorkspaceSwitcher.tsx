import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IconChevronDown, IconPlus, IconBuilding, IconUser } from '@tabler/icons-react';
import './WorkspaceSwitcher.css';
import { useGetWorkspacesQuery } from '../api/workspaceApi';
import { selectCurrentWorkspace, setCurrentWorkspace } from '../model/workspaceSlice';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { CreateWorkspaceModal } from './CreateWorkspaceModal';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../app/store';

export function WorkspaceSwitcher() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentWorkspace = useAppSelector(selectCurrentWorkspace);
  const { user } = useSelector((state: RootState) => state.auth);  

  const [isOpen, setIsOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
    const { data: workspaces = [] } = useGetWorkspacesQuery(undefined, {
        skip: !user,  
    });
  const handleSwitch = (workspace: typeof workspaces[0] | null) => {
    dispatch(setCurrentWorkspace(workspace));
    setIsOpen(false);
    
    if (workspace) {
      navigate(`/workspace/${workspace.id}`);
    } else {
      navigate('/dashboard');
    }
  };
  // Если нет пользователя, не показываем switcher
  if (!user) {
    return null;
  }

  return (
    <>
      <div className="workspace-switcher">
        <button
          className="workspace-switcher__trigger"
          onClick={() => setIsOpen(!isOpen)}
        >
          {currentWorkspace ? (
            <>
              <IconBuilding size={20} stroke={1.5} />
              <span className="workspace-switcher__name">
                {currentWorkspace.name}
              </span>
            </>
          ) : (
            <>
              <IconUser size={20} stroke={1.5} />
              <span className="workspace-switcher__name">Персональная</span>
            </>
          )}
          <IconChevronDown
            size={16}
            className={`workspace-switcher__arrow ${isOpen ? 'open' : ''}`}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                className="workspace-switcher__backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
              />
              
              <motion.div
                className="workspace-switcher__menu"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {/* Personal */}
                <button
                  className={`workspace-switcher__item ${!currentWorkspace ? 'active' : ''}`}
                  onClick={() => handleSwitch(null)}
                >
                  <IconUser size={18} stroke={1.5} />
                  <span>Персональная</span>
                </button>

                {/* Divider */}
                {workspaces.length > 0 && (
                  <div className="workspace-switcher__divider" />
                )}

                {/* Workspaces */}
                {workspaces.map((ws) => (
                  <button
                    key={ws.id}
                    className={`workspace-switcher__item ${currentWorkspace?.id === ws.id ? 'active' : ''}`}
                    onClick={() => handleSwitch(ws)}
                  >
                    <IconBuilding size={18} stroke={1.5} />
                    <div className="workspace-switcher__item-content">
                      <span className="workspace-switcher__item-name">
                        {ws.name}
                      </span>
                      <span className="workspace-switcher__item-role">
                        {ws.role}
                      </span>
                    </div>
                  </button>
                ))}

                {/* Create Workspace */}
                <div className="workspace-switcher__divider" />
                <button
                  className="workspace-switcher__item workspace-switcher__item--create"
                  onClick={() => {
                    setIsOpen(false);
                    setShowCreateModal(true);
                  }}
                >
                  <IconPlus size={18} stroke={1.5} />
                  <span>Создать рабочее пространство</span>
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Create Workspace Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateWorkspaceModal onClose={() => setShowCreateModal(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
