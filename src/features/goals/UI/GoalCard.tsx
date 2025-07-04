import { useForm } from "react-hook-form";
import type { Goal } from "../../../entities/goal/types";
import dayjs from "dayjs";
import "./GoalCard.css";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import {
  IconPlus,
  IconTrash,
  IconEdit,
  IconDotsVertical,
} from "@tabler/icons-react";


const progressViews = [
  { id: "circle", label: "Круг", icon: "🟢" },
  { id: "line", label: "Линейка", icon: "▬" },
  { id: "steps", label: "Шаги", icon: "⬤" },
] as const;
type ProgressView = typeof progressViews[number]["id"];

// Вынесенная анимация успеха
// function GoalCongrats({ onClose }: { onClose?: () => void }) {
//   useEffect(() => {
//     const t = setTimeout(() => onClose && onClose(), 1800);
//     return () => clearTimeout(t);
//   }, [onClose]);
//   return (
//     <motion.div
//       className="goal-card__congrats"
//       initial={{ opacity: 0, scale: 0.85 }}
//       animate={{ opacity: 1, scale: 1 }}
//       exit={{ opacity: 0, scale: 0.85 }}
//       role="alert"
//       aria-live="assertive"
//       style={{
//         boxShadow: "0 0 32px #43d14c7a, 0 0 0 8px #12ef9340",
//         borderRadius: 20,
//         background: "#232a2f",
//         padding: 24,
//         display: "flex",
//         flexDirection: "column",
//         alignItems: "center",
//       }}
//     >
//       <motion.div
//         initial={{ scale: 0.5, opacity: 0 }}
//         animate={{ scale: 1.3, opacity: 1 }}
//         transition={{ type: "spring", stiffness: 130, damping: 8 }}
//         style={{ marginBottom: 8 }}
//       >
//         <IconCheck size={42} color="#12ef93" stroke={2.3} />
//       </motion.div>
//       <span style={{ color: "#12ef93", fontWeight: 600, fontSize: 18 }}>
//         Цель выполнена!
//       </span>
//     </motion.div>
//   );
// }

interface GoalCardProps {
  goal: Goal;
  onAddStep: (step: number, note?: string) => void;
  onEditGoal?: (goal: Goal) => void;
  onDeleteGoal?: (goalId: number) => void;
  onDeleteStep?: (stepId: number, goalId: number) => void;
  isAddingStep?: boolean;
}

export function GoalCard({
  goal,
  onAddStep,
  onEditGoal,
  onDeleteGoal,
  onDeleteStep,
  isAddingStep = false,
}: GoalCardProps){
  const [showCongrats, setShowCongrats] = useState(false);
  const wasCompleted = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ value: number; note?: string }>();

  const steps = goal.steps ?? [];
  const current = steps.reduce((sum, s) => sum + Number(s.value ?? 0), 0);
  const targetValue = Number(goal.targetValue ?? 0);

  const percent =
    targetValue > 0 ? Math.min(100, Math.round((current / targetValue) * 100)) : 0;
  const maxLeft = targetValue > 0 ? Math.max(0, targetValue - current) : 0;

  const isCompleted = targetValue > 0 && current >= targetValue;

  useEffect(() => {
    if (!wasCompleted.current && isCompleted) {
      setShowCongrats(true);
    }
    wasCompleted.current = isCompleted;
  }, [isCompleted]);

  //const handleCongratsClose = () => setShowCongrats(false);

  const [progressView, setProgressView] = useState<ProgressView>("circle");

  return (
    <motion.div
      className="goal-card dark"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      layout
      style={{ position: "relative" }}
    >
      <header className="goal-card__header">
        <h3 className="goal-card__title">{goal.title}</h3>
        <div className="goal-card__progress-text">
          {current} / {goal.targetValue}
        </div>
        <button
          className="goal-card__menu-btn"
          aria-label="Управление целью"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          tabIndex={0}
        >
          <IconDotsVertical size={21} />
        </button>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="goal-card__menu"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
            >
              <button onClick={() => onEditGoal?.(goal)}>
                <IconEdit size={18} /> Редактировать
              </button>
              <button onClick={() => onDeleteGoal?.(goal.id)}>
                <IconTrash size={18} color="#ff4d4f" /> Удалить цель
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

       <div className="goal-card__progress-switcher">
        {progressViews.map(view => (
          <button
            key={view.id}
            className={progressView === view.id ? "active" : ""}
            onClick={() => setProgressView(view.id)}
            title={view.label}
            type="button"
          >
            {view.icon}
          </button>
        ))}
      </div>

      <div className="goal-card__progress-visual">
        {progressView === "circle" && (
          <div className="goal-card__circular-wrapper">

            <CircularProgressbar
              value={percent}
              text={`${percent}%`}
              strokeWidth={8}
              styles={buildStyles({
                pathColor:
                  percent <= 30 ? "#ff4d4f"
                  : percent <= 70 ? "#2d7af0"
                  : "#43d14c",
                trailColor: "#2d2d2d",
                textColor: "#c9d1d9",
                textSize: "24px",
                pathTransitionDuration: 0.6,
                strokeLinecap: "round",
              })}
            />
          </div>
        )}
        {progressView === "line" && (
          <div className="goal-card__linear-progress">
            <div className="goal-card__linear-progress-bar">
              <div
                className="goal-card__linear-progress-inner"
                style={{
                  width: `${percent}%`,
                  background:
                    percent <= 30 ? "#ff4d4f"
                    : percent <= 70 ? "#2d7af0"
                    : "#43d14c"
                }}
              />
            </div>
            <span className="goal-card__progress-label">{percent}%</span>
          </div>
        )}
        {progressView === "steps" && (
          <div className="goal-card__steps-bar">
            {Array.from({ length: targetValue }).map((_, idx) => (
              <span
                key={idx}
                className={`goal-card__step-chip${idx < current ? " active" : ""}`}
              />
            ))}
          </div>
        )}
      </div>


      <form
        className="goal-card__form"
        onSubmit={handleSubmit(({ value, note }) => {
          const val = Number(value);
          if (val <= 0 || val > maxLeft) return;
          onAddStep(val, note);
          reset();
        })}
        noValidate
      >
        <div className="goal-card__inputs">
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
        </div>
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
          <AnimatePresence>
            {steps.map((step) => (
              <motion.div
                key={step.id}
                className="goal-card__step"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                layout
                title={step.note || undefined}
              >
                <span>
                  <time dateTime={step.createdAt}>
                    {dayjs(step.createdAt).format("DD.MM.YY")}
                  </time>
                  : +{step.value}
                </span>
                {step.note && (
                  <span className="goal-card__step-note" aria-label={`Комментарий: ${step.note}`}>
                    {" "}– {step.note}
                  </span>
                )}
                {onDeleteStep && (
                  <button
                    className="goal-card__step-delete"
                    aria-label="Удалить шаг"
                    onClick={() => onDeleteStep(step.id, goal.id)}
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "#888",
                    }}
                  >
                    <IconTrash size={15} />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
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
            🎉 Цель выполнена!
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
