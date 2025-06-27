import { useForm } from "react-hook-form";
import type { Goal } from "../../../entities/goal/types";
import dayjs from "dayjs";
import "./GoalCard.css";
import Confetti from "react-confetti";
import { useEffect, useState, useRef } from "react";

interface GoalCardProps {
  goal: Goal;
  onAddStep: (step: number, note?: string) => void;
  isAddingStep?: boolean;
}

export function GoalCard({
  goal,
  onAddStep,
  isAddingStep = false,
}: GoalCardProps) {
  const [showCongrats, setShowCongrats] = useState(false);
  const wasCompleted = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ value: number; note?: string }>();

  const steps = goal.steps ?? [];
  const current = steps.reduce(
    (sum, s) => sum + Number(s.value ?? 0),
    0
  );
  const targetValue = Number(goal.targetValue ?? 0);

  const percent =
    targetValue > 0 ? Math.min(100, Math.round((current / targetValue) * 100)) : 0;
  const maxLeft = targetValue > 0 ? Math.max(0, targetValue - current) : 0;

  const isCompleted = targetValue > 0 && current >= targetValue;

  useEffect(() => {
    // Показать анимацию только если был переход "не выполнена" => "выполнена"
    if (!wasCompleted.current && isCompleted) {
      setShowCongrats(true);
      const t = setTimeout(() => setShowCongrats(false), 2200);
      return () => clearTimeout(t);
    }
    wasCompleted.current = isCompleted;
  }, [isCompleted]);

  return (
    <div className="goal-card">
      <h3 className="goal-card__title">{goal.title}</h3>
      <div className="goal-card__progress">
        {current} / {goal.targetValue}
      </div>
      <progress
        className="goal-card__progressbar"
        max={targetValue}
        value={current}
      />
      <div className="goal-card__percent">Прогресс: {percent}%</div>

      <form
        className="goal-card__form"
        onSubmit={handleSubmit(({ value, note }) => {
          const val = Number(value);
          if (val <= 0 || val > maxLeft) return;
          onAddStep(val, note);
          reset();
        })}
      >
        <input
          {...register("value", {
            required: "Введите значение",
            valueAsNumber: true,
            validate: {
              positive: (v) => v > 0 || "Значение должно быть больше 0",
              notTooLarge: (v) => v <= maxLeft || `Осталось только ${maxLeft}`,
            },
          })}
          type="number"
          min={1}
          max={maxLeft}
          inputMode="numeric"
          placeholder={`Добавить`}
          disabled={maxLeft <= 0 || isAddingStep}
        />
        <input
          {...register("note")}
          type="text"
          placeholder="Комментарий (необязательно)"
          maxLength={60}
          disabled={isAddingStep}
        />
        <button
          type="submit"
          disabled={maxLeft <= 0 || !!errors.value || isAddingStep}
        >
          {isAddingStep ? "Добавление..." : "Добавить"}
        </button>
        {errors.value && (
          <span className="goal-card__error">{errors.value.message}</span>
        )}
      </form>

      {showCongrats && (
        <div className="goal-card__congrats">
          <span role="img" aria-label="confetti">
            🎉
          </span>
          <span>Ура! Цель выполнена!</span>
          <Confetti numberOfPieces={220} recycle={false} />
        </div>
      )}

      <div className="goal-card__steps">
        {steps.length === 0 && (
          <div style={{ color: "#bbb", fontSize: 13 }}>Пока нет шагов</div>
        )}
        {steps.map((step) => (
          <div key={step.id} className="goal-card__step">
            {dayjs(step.createdAt).format("DD.MM.YY")}: +{step.value}
            {step.note && (
              <span className="goal-card__step-note" title={step.note}>
                {" "}- {step.note}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
