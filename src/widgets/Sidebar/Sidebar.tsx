import { SpheresSection } from '../../features/spheres/UI/SpheresSection';
import type { Sphere } from '../../entities/spheres/types';
import './Sidebar.css';
import { AIHintCollapsible } from '../AIHintCollapsible/AIHintCollapsible';

interface SidebarProps {
  activeSphere: Sphere | null;
  onSetSphere: (sphere: Sphere | null) => void;
}

export function Sidebar({ activeSphere, onSetSphere }: SidebarProps) {
  return (
    <aside className="sidebar">
      {/* Сферы */}
      <section className="sidebar__block">
        <h3 className="sidebar__title">🎯 Сферы</h3>
        <SpheresSection activeSphere={activeSphere} onSetSphere={onSetSphere} />
      </section>

      {/* AI-подсказки (сворачиваемые) */}
      <section className="sidebar__block">
        <AIHintCollapsible />
      </section>
    </aside>
  );
}
