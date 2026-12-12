import { sphereColor } from '../../entities/spheres/types';
import './SphereBars.css';

interface SphereDistribution {
  sphere: string;
  events: number;
  weight: number;
}

interface SphereBarsProps {
  spheres: SphereDistribution[];
}

// Эмодзи для сфер
const SPHERE_ICONS: Record<string, string> = {
  work: '💼',
  education: '🎓',
  health: '💪',
  finance: '💰',
  relationships: '❤️',
  hobby: '🎨',
  personal_growth: '🌱',
};

// Названия сфер на русском
const SPHERE_LABELS: Record<string, string> = {
  work: 'Работа',
  education: 'Образование',
  health: 'Здоровье',
  finance: 'Финансы',
  relationships: 'Отношения',
  hobby: 'Хобби',
  personal_growth: 'Рост',
};

export function SphereBars({ spheres }: SphereBarsProps) {
  return (
    <div className="sphere-bars">
      {spheres.map((sphere) => (
        <div key={sphere.sphere} className="sphere-bar">
          <div className="sphere-bar__header">
            <span className="sphere-bar__icon">
              {SPHERE_ICONS[sphere.sphere] || '📌'}
            </span>
            <span className="sphere-bar__label">
              {SPHERE_LABELS[sphere.sphere] || sphere.sphere}
            </span>
            <span className="sphere-bar__count">{sphere.events}</span>
          </div>
          <div className="sphere-bar__track">
            <div
              className="sphere-bar__fill"
              style={{ background: sphereColor(sphere.sphere), width: `${sphere.weight * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
