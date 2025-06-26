import { useForm } from "react-hook-form";
import type { Goal } from "../../../entities/goal/types";
import dayjs from "dayjs";
import './GoalCard.css'
import Confetti from 'react-confetti' 
import { useEffect, useState } from "react";


export function GoalCard({ goal, onAddStep, completedNow }: { goal: Goal, onAddStep: (step: number) => void, completedNow: boolean }) {
  const [showCongrats, setShowCongrats] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<{ value: number }>();
  
  const steps = goal.steps ?? [];
  const current = steps.reduce((sum, s) => sum + Number(s.progressValue ?? 0), 0);
  const targetValue = Number(goal.targetValue ?? 0);

  const maxVal = targetValue > 0 ? targetValue : 1; // не допускай 0 или NaN
  const percent = targetValue > 0 ? Math.min(100, Math.round((current / targetValue) * 100)) : 0;
  const maxLeft = targetValue > 0 ? Math.max(0, targetValue - current) : 0;


   useEffect(() => {
    if (completedNow) {
      setShowCongrats(true);
      setTimeout(() => setShowCongrats(false), 2200); // сколько держать анимацию
    }
  }, [completedNow]);
  return (
    <div className="goal-card">
    <h3 className="goal-card__title">{goal.title}</h3>
    <div className="goal-card__progress">{current} / {goal.targetValue} {goal.unit}</div>
    <progress className="goal-card__progressbar" max={100} value={targetValue} />

      <form
      onSubmit={handleSubmit(({ value }) => {
        const val = Number(value);
        if (val <= 0 || val > maxLeft) return;
        onAddStep(val);
        reset();
      })}
    >
      <input
        {...register("value", {
          required: "Введите значение",
          validate: {
            positive: (v) => v > 0 || "Значение должно быть больше 0",
            notTooLarge: (v) => v <= maxLeft || `Осталось только ${maxLeft}`,
          }
        })}
        type="number"
        min={1}
        max={maxLeft}
        inputMode="numeric"
        placeholder={`Добавить (${goal.unit})`}
        disabled={maxLeft <= 0}
      />
      <button type="submit" disabled={maxLeft <= 0 || !!errors.value}>Добавить</button>
      {errors.value && <span className="goal-card__error">{errors.value.message}</span>}
    </form>
    {showCongrats && (
        <div className="goal-card__congrats">
          <span role="img" aria-label="confetti">🎉</span>
          <span>Ура! Цель выполнена!</span>
          <Confetti numberOfPieces={220} recycle={false}/>
        </div>
      )}
    <div className="goal-card__steps">
      {(goal.steps ?? []).map(step => (
        <div key={step.id} className="goal-card__step">
          {dayjs(step.date).format("DD.MM.YY")}: +{step.progressValue}
        </div>
      ))}
    </div>
  </div>

  );
}
