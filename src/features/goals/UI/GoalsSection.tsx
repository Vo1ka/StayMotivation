import { useEffect, useState } from 'react';
import useGoals from '../hooks/useGoals';
import { GoalCard } from './GoalCard';
import type { Goal, ProgressTemplate } from '../../../entities/goal/types';
import GoalForm, { type GoalFormValues } from './GoalForm';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../app/store';
import './GoalsSection.css'
import { SPHERES, type Sphere } from '../../../entities/spheres/types';
import { nanoid } from "nanoid";
import { PROGRESS_TEMPLATES } from '../../../entities/goal/progressTemplate';

interface GoalsSectionProps {
  activeSphere: Sphere | null;
  // можно добавить еще пропсы если надо
}

type GoalFilter = "all" | "active" | "completed";

export default function GoalsSection({activeSphere}:GoalsSectionProps) {
  const user = useSelector((state: RootState) => state.auth.user);

  const [goalFilter, setGoalFilter] = useState<GoalFilter>("all");
  const goalsFromServer = useGoals();
  const [goals, setGoals] = useState<Goal[]>([]);
  // по статусу
  const sphereFilteredGoals = activeSphere
  ? goals.filter(goal => goal.sphere === activeSphere)
  : goals;

  //  по статусу
  const filteredGoals = sphereFilteredGoals.filter((goal) => {
    const current = goal.steps.reduce((sum, s) => sum + s.progressValue, 0);
    if (goalFilter === "active") return current < goal.targetValue;
    if (goalFilter === "completed") return current >= goal.targetValue;
    return true;
  });

  const [congratsGoalIds, setCongratsGoalIds] = useState<string[]>([]);
  const [prevCompletedGoalIds, setPrevCompletedGoalIds] = useState<string[]>([]);
  useEffect(() => {
  const completedNow = goals
    .filter(goal => goal.steps.reduce((s, st) => s + st.progressValue, 0) >= goal.targetValue)
    .map(goal => goal.id);

  // Ново-завершённые за этот апдейт
  const justCompleted = completedNow.filter(id => !prevCompletedGoalIds.includes(id));

  if (justCompleted.length > 0) {
    setCongratsGoalIds(justCompleted); // передадим этим карточкам конфетти
    // justCompleted.forEach(goalId => {
    //   fireGoalCompleted(goalId); // 👇 обновить ачивки, feed и т.д.
    // });
    setPrevCompletedGoalIds(completedNow); // не забудь обновить!
  }
  }, [goals]);
    useEffect(() => {
    if (congratsGoalIds.length > 0) {
      const timeout = setTimeout(() => setCongratsGoalIds([]), 3000);
      return () => clearTimeout(timeout);
    }
  }, [congratsGoalIds]);


  useEffect(() => {
    setGoals(goalsFromServer);
  }, [goalsFromServer]);

  const handleCreateGoal = (formData: GoalFormValues) => {
  if (!user) return;

  // Найдём шаблон, выбранный пользователем
  const template: ProgressTemplate | undefined = PROGRESS_TEMPLATES.find(t => t.id === formData.progressTemplateId);
  if (!template) return;

  // Собираем новый goal-объект
  const newGoal: Goal = {
    id: nanoid(),
    userId: user.id,
    sphere: formData.sphere,
    title: formData.title,
    description: formData.description || "",
    progressTemplateId: template.id,
    progressType: template.type,
    unit: formData.unit,
    targetValue: formData.targetValue,
    steps: [],
    createdAt: new Date().toISOString(),
    // Добавим subtasks если надо
    ...(template.allowSubtasks ? { subtasks: (formData.subtasks || []).map((sub, i) => ({
      id: nanoid(),
      title: sub.title,
      progressValue: 0,
      steps: [],
    })) } : {}),
    // Можно добавить startDate/deadline/preferredDaysPerWeek/preferredHoursPerDay если введены
  };

  setGoals(prev => [...prev, newGoal]);
};


  const handleAddStep = (goalId: string, stepValue: number) => {
    setGoals(prevGoals =>
      prevGoals.map(goal =>
        goal.id === goalId
          ? {
              ...goal,
              steps: [
                ...goal.steps,
                {
                  id: Math.random().toString(36).slice(2),
                  goalId,
                  date: new Date().toISOString(),
                  progressValue: stepValue,
                },
              ],
            }
          : goal
      )
    );
  };

  return (
    <section className="dashboard__section dashboard__goals">
      <div className="dashboard__section-header">
        <h2 className="dashboard__section-title">
          {activeSphere
            ? `Мои цели / ${SPHERES.find(s => s.id === activeSphere)?.name}`
            : 'Мои цели'}
        </h2>
      </div>
      <GoalForm onCreate={handleCreateGoal} />
        <div className="goals__filters">
          <button
            className={goalFilter === "all" ? "active" : ""}
            onClick={() => setGoalFilter("all")}
          >
            Все
          </button>
          <button
            className={goalFilter === "active" ? "active" : ""}
            onClick={() => setGoalFilter("active")}
          >
            Активные
          </button>
          <button
            className={goalFilter === "completed" ? "active" : ""}
            onClick={() => setGoalFilter("completed")}
          >
            Завершённые
          </button>
        </div>
      <ul className="dashboard__goals-list">
        {filteredGoals.map(goal => (
          <li className="dashboard__goals-item" key={goal.id}>
            <GoalCard
              goal={goal}
              onAddStep={stepValue => handleAddStep(goal.id, stepValue)}
              completedNow={congratsGoalIds.includes(goal.id)}
            />
          </li>
        ))}
        {filteredGoals.length === 0 && (
          <div style={{ color: '#999', padding: '16px' }}>
            Нет целей по выбранным фильтрам
          </div>
        )}
      </ul>
    </section>

  );
}

