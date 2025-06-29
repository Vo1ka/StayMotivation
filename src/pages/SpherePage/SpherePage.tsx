import { useParams } from "react-router-dom";
import { GoalCard } from "../../features/goals/UI/GoalCard";
import GoalForm from "../../features/goals/UI/GoalForm";
import { SPHERES, type Sphere } from "../../entities/spheres/types";
import { useGetGoalsQuery } from "../../features/goals/api/goalsApi";

export default function SpherePage() {
  const { sphereId } = useParams<{ sphereId: Sphere }>();
  const sphere = SPHERES.find(s => s.id === sphereId);

  const { data: goals = [], isLoading, error } = useGetGoalsQuery();
  const sphereGoals = goals.filter(goal => goal.sphere === sphereId);

  // TODO: добавить корректные handleCreateGoal, handleAddStep (как в GoalsSection)
  // Для MVP можно просто вывести список и форму

  return (
    <div className="sphere-page">
      <h1>
        {sphere?.icon} {sphere?.name}
      </h1>
      <p>Цели в сфере <b>{sphere?.name}</b>:</p>
      <GoalForm onCreate={() => {}} initialValues={{ sphere: sphereId as Sphere }} />
      {isLoading && <div>Загрузка целей...</div>}
      {error && <div style={{ color: "red" }}>Ошибка загрузки целей</div>}
      <ul className="sphere-page__goals-list">
        {sphereGoals.map(goal => (
          <li key={goal.id}>
            <GoalCard
              goal={goal}
              onAddStep={() => {}} // TODO: передать handleAddStep из useGoalActions
              isAddingStep={false}
            />
          </li>
        ))}
        {sphereGoals.length === 0 && !isLoading && <div>Нет целей в этой сфере</div>}
      </ul>
    </div>
  );
}
