import { useForm } from "react-hook-form";
import type { Goal } from "../../../entities/goal/types";
import dayjs from "dayjs";
import "./GoalCard.css";
import Confetti from "react-confetti";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import { IconCheck, IconPlus } from "@tabler/icons-react";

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
    <motion.div
      className="goal-card dark"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      layout
    >
      <header className="goal-card__header">
        <h3 className="goal-card__title">{goal.title}</h3>
        <div className="goal-card__progress-text">
          {current} / {goal.targetValue}
        </div>
      </header>

      <div className="goal-card__circular-wrapper" aria-label={`Прогресс цели ${percent}%`}>
        <CircularProgressbar
          value={percent}
          text={`${percent}%`}
          strokeWidth={8}
          styles={buildStyles({
            pathColor: "#2d7af0",
            trailColor: "#2d2d2d",
            textColor: "#c9d1d9",
            textSize: "24px",
            pathTransitionDuration: 0.6,
            strokeLinecap: "round",
          })}
        />
      </div>

      <form className="goal-card__form" onSubmit={handleSubmit(({ value, note }) => {
          const val = Number(value);
          if (val <= 0 || val > maxLeft) return;
          onAddStep(val, note);
          reset();
        })}
        noValidate >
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
          placeholder="Добавить"
          disabled={maxLeft <= 0 || isAddingStep}
          className={`goal-card__input ${errors.value ? "goal-card__input--error" : ""}`}
          aria-invalid={!!errors.value}
          aria-describedby="value-error"
        />
        <input
          {...register("note")}
          type="text"
          placeholder="Комментарий (необязательно)"
          maxLength={60}
          disabled={isAddingStep}
          className="goal-card__input goal-card__input--note"
        />
        <button
          type="submit"
          disabled={maxLeft <= 0 || !!errors.value || isAddingStep}
          className="goal-card__button"
          aria-label="Добавить шаг"
        >
          <IconPlus size={18} stroke={2} />
          Добавить
        </button>
      </form>

      {errors.value && (
        <motion.span
          className="goal-card__error"
          role="alert"
          id="value-error"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {errors.value.message}
        </motion.span>
      )}

      <section className="goal-card__steps" aria-live="polite">
        {steps.length === 0 ? (
          <div className="goal-card__no-steps">Пока нет шагов</div>
        ) : (
          steps.map((step) => (
            <motion.div
              key={step.id}
              className="goal-card__step"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              layout
              title={step.note || undefined}
            >
              <time dateTime={step.createdAt}>
                {dayjs(step.createdAt).format("DD.MM.YY")}
              </time>
              : +{step.value}
              {step.note && (
                <span className="goal-card__step-note" aria-label={`Комментарий: ${step.note}`}>
                  {" "}– {step.note}
                </span>
              )}
            </motion.div>
          ))
        )}
      </section>

      <AnimatePresence>
        {showCongrats && (
          <motion.div
            className="goal-card__congrats"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            role="alert"
            aria-live="assertive"
          >
            <IconCheck size={32} color="#12ef93" />
            <span>Ура! Цель выполнена! 🎉</span>
            <Confetti numberOfPieces={220} recycle={false} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

