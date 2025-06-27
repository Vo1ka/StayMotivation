import { useNavigate } from 'react-router-dom';
import { SPHERES, type Sphere, type SphereDef } from '../../../entities/spheres/types';
import './SpheresSection.css'

interface SpheresSectionProps {
  activeSphere: Sphere | null;
  onSetSphere: (s: Sphere) => void;
}

export function SpheresSection({ activeSphere, onSetSphere }:SpheresSectionProps) {
    const navigate = useNavigate();
    const handleClick = (sphere:SphereDef) =>{
        onSetSphere(sphere.id);
        navigate(`/sphere/${sphere.id}`)
    }
  return (
    <section className="dashboard__section dashboard__spheres dark">
      <h2 className="dashboard__section-title">Сферы</h2>
      <ul className="dashboard__spheres-list">
        {SPHERES.map((sphere) => (
          <li
            key={sphere.id}
            className={`dashboard__spheres-item${activeSphere === sphere.id ? " dashboard__spheres-item--active" : ""}`}
            onClick={() => handleClick(sphere)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleClick(sphere);
            }}
            aria-pressed={activeSphere === sphere.id}
          >
            <span className="dashboard__spheres-icon">{sphere.icon}</span>
            <span className="dashboard__spheres-name">{sphere.name}</span>
          </li>
        ))}
      </ul>
    </section>

  );
}
