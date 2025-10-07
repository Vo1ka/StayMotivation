import { useNavigate } from 'react-router-dom';
import { SPHERES, type PersonalSphere, type SphereDef } from '../../../entities/spheres/types';
import './SpheresSection.css'

interface SpheresSectionProps {
  activeSphere: PersonalSphere | null;
  onSetSphere: (s: PersonalSphere) => void;
}

export function SpheresSection({ activeSphere, onSetSphere }:SpheresSectionProps) {
    const navigate = useNavigate();
    const handleClick = (sphere:SphereDef) =>{
        onSetSphere(sphere.id);
        navigate(`/sphere/${sphere.id}`)
    }
  return (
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


  );
}
