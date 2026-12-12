import { useParams } from 'react-router-dom';
import { GoalCard } from '../../features/goals/UI/GoalCard';
import GoalForm from '../../features/goals/UI/GoalForm';
import { SPHERES } from '../../entities/spheres/types';
import { useGetGoalsQuery } from '../../features/goals/api/goalsApi';
import { useGoalActions } from '../../features/goals/hooks/useGoalActions';
import './SpherePage.css';

export default function SpherePage() {
  const { sphereId } = useParams();
  const sphere = SPHERES.find(item => item.id === sphereId);
  const { currentData: goals = [], isLoading, error } = useGetGoalsQuery(
    { sphere: sphereId }, { skip: !sphere },
  );
  const { handleCreateGoal, handleAddStep, handleDeleteStep, isCreating, isAddingStep } = useGoalActions();

  if (!sphere) return <p>Сфера не найдена</p>;
  return (
    <div className="sphere-page">
      <h1>{sphere.icon} {sphere.name}</h1>
      <GoalForm key={sphere.id} onCreate={handleCreateGoal} isLoading={isCreating}
        initialValues={{ sphere: sphere.id }} disableSphereSelect />
      {isLoading && <div>Загрузка целей…</div>}
      {error && <div role="alert">Ошибка загрузки целей</div>}
      <ul className="sphere-page__goals-list">
        {goals.map(goal => (
          <li key={goal.id}>
            <GoalCard goal={goal} onAddStep={handleAddStep} onDeleteStep={handleDeleteStep}
              isAddingStep={isAddingStep} />
          </li>
        ))}
        {!goals.length && !isLoading && !error && <li>В этой сфере пока нет целей.</li>}
      </ul>
    </div>
  );
}
