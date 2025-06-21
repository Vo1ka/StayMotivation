import { useParams } from 'react-router-dom';
import { SPHERES, type Sphere } from '../entities/spheres/types';
import useGoals from '../features/goals/hooks/useGoals';
import { GoalCard } from '../features/goals/UI/GoalCard';
import GoalForm from '../features/goals/UI/GoalForm';

export default function SpherePage() {
  const { sphereId } = useParams<{ sphereId: Sphere }>();
  // Можно получить название, иконку
  const sphere = SPHERES.find(s => s.id === sphereId);

  // Получаешь список целей пользователя и фильтруешь по выбранной сфере:
  const goals = useGoals();
  const sphereGoals = goals.filter(goal => goal.sphere === sphereId);

  return (
    <div className="sphere-page">
      <h1>
        {sphere?.icon} {sphere?.name}
      </h1>
      <p>Здесь будут только цели этой сферы.</p>
      <GoalForm onCreate={()=>console.log('123')} defaultSphere={sphereId} />
      <ul className="sphere-page__goals-list">
        {sphereGoals.map(goal => (
          <li key={goal.id}>
            <GoalCard goal={goal} onAddStep={function (step: number): void {
                    throw new Error('Function not implemented.');
                } } />
          </li>
        ))}
      </ul>
    </div>
  );
}
