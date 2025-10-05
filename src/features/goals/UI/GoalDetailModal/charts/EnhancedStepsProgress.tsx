import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import './EnhancedStepsProgress.css';
import type { Goal } from '../../../../../entities/goal/types';

interface EnhancedStepsProgressProps {
  goal: Goal;
}

export function EnhancedStepsProgress({ goal }: EnhancedStepsProgressProps) {
  const steps = goal.steps ?? [];
  const targetValue = Number(goal.targetValue ?? 0);
  const current = steps.reduce((sum, s) => sum + Number(s.value ?? 0), 0);

  // Для больших целей группируем шаги
  const shouldGroup = targetValue > 20;
  const groupSize = shouldGroup ? 5 : 1;
  const displaySteps = shouldGroup
    ? Math.ceil(targetValue / groupSize)
    : targetValue;

  const completedGroups = shouldGroup
    ? Math.floor(current / groupSize)
    : current;

  // ✅ FIX: Создаём копию массива перед сортировкой
  const sortedSteps = [...steps].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  return (
    <div className="enhanced-steps">
      {/* Steps grid */}
      <div className="enhanced-steps__grid">
        {Array.from({ length: displaySteps }).map((_, idx) => {
          const isCompleted = idx < completedGroups;
          const isPartial =
            shouldGroup && idx === completedGroups && current % groupSize > 0;
          const partialPercent = isPartial
            ? ((current % groupSize) / groupSize) * 100
            : 0;

          // ✅ FIX: Используем отсортированный массив
          const relatedStep = sortedSteps[shouldGroup ? idx : idx];

          return (
            <motion.div
              key={idx}
              className={`enhanced-steps__step ${isCompleted ? 'completed' : ''} ${
                isPartial ? 'partial' : ''
              }`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: idx * 0.02,
                type: 'spring',
                stiffness: 200,
              }}
              whileHover={{ scale: 1.2, zIndex: 10 }}
              title={
                relatedStep
                  ? `${dayjs(relatedStep.createdAt).format('DD.MM.YYYY')}: +${
                      relatedStep.value
                    }${relatedStep.note ? ` - ${relatedStep.note}` : ''}`
                  : undefined
              }
            >
              {/* Partial progress indicator */}
              {isPartial && (
                <motion.div
                  className="enhanced-steps__step-partial"
                  initial={{ height: 0 }}
                  animate={{ height: `${partialPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              )}

              {/* Group number */}
              {shouldGroup && (
                <span className="enhanced-steps__step-number">
                  {idx * groupSize + 1}
                </span>
              )}

              {/* Completion animation */}
              {isCompleted && (
                <motion.div
                  className="enhanced-steps__step-glow"
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.02,
                  }}
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="enhanced-steps__legend">
        <div className="legend-item">
          <div className="legend-dot completed" />
          <span>Выполнено: {current}</span>
        </div>
        <div className="legend-item">
          <div className="legend-dot pending" />
          <span>Осталось: {Math.max(0, targetValue - current)}</span>
        </div>
        {shouldGroup && (
          <div className="legend-item">
            <span className="legend-note">1 блок = {groupSize} шагов</span>
          </div>
        )}
      </div>

      {/* Progress summary */}
      <div className="enhanced-steps__summary">
        <div className="summary-bar">
          <motion.div
            className="summary-fill"
            initial={{ width: 0 }}
            animate={{ width: `${(current / targetValue) * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
        <div className="summary-text">
          {current} / {targetValue} шагов ({((current / targetValue) * 100).toFixed(0)}%)
        </div>
      </div>
    </div>
  );
}
