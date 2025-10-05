import { motion } from 'framer-motion';
import { useMemo } from 'react';
import dayjs from 'dayjs';
import './EnhancedCircleProgress.css';
import type { Goal } from '../../../../../entities/goal/types';

interface EnhancedCircleProgressProps {
  goal: Goal;
}

export function EnhancedCircleProgress({ goal }: EnhancedCircleProgressProps) {
  const steps = goal.steps ?? [];
  const current = steps.reduce((sum, s) => sum + Number(s.value ?? 0), 0);
  const targetValue = Number(goal.targetValue ?? 0);
  const percent = targetValue > 0 ? Math.min(100, (current / targetValue) * 100) : 0;
  const remaining = Math.max(0, targetValue - current);

  // Вычисляем метрики
  const metrics = useMemo(() => {
    if (steps.length < 2) {
      return { avgPerDay: 0, daysToComplete: null, streak: 0 };
    }

    // ✅ FIX: Создаём копию массива перед сортировкой
    const sortedSteps = [...steps].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const firstDate = new Date(sortedSteps[0].createdAt).getTime();
    const lastDate = new Date(sortedSteps[sortedSteps.length - 1].createdAt).getTime();
    const daysPassed = Math.max(1, (lastDate - firstDate) / (1000 * 60 * 60 * 24));
    const avgPerDay = current / daysPassed;
    const daysToComplete = remaining > 0 && avgPerDay > 0 
      ? Math.ceil(remaining / avgPerDay) 
      : null;

    // Вычисляем streak (последовательные дни)
    const uniqueDays = new Set(
      sortedSteps.map(s => dayjs(s.createdAt).format('YYYY-MM-DD'))
    );
    let streak = 0;
    let checkDate = dayjs();
    while (uniqueDays.has(checkDate.format('YYYY-MM-DD'))) {
      streak++;
      checkDate = checkDate.subtract(1, 'day');
    }

    return { avgPerDay, daysToComplete, streak };
  }, [steps, current, remaining]);

  // Цвет в зависимости от прогресса
  const color = percent < 30 ? '#ef4444' : percent < 70 ? '#f59e0b' : '#12ef93';
  const isCompleted = percent >= 100;

  // SVG параметры
  const size = 240;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="enhanced-circle">
      {/* ✅ FIX: Обернули SVG и контент в отдельный контейнер */}
      <div className="enhanced-circle__chart-container">
        {/* SVG Circle */}
        <svg width={size} height={size} className="enhanced-circle__svg">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth={strokeWidth}
          />

          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#gradient-${goal.id})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{
              transform: 'rotate(-90deg)',
              transformOrigin: '50% 50%',
              filter: `drop-shadow(0 0 8px ${color}40)`,
            }}
          />

          {/* Gradient definition */}
          <defs>
            <linearGradient id={`gradient-${goal.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="1" />
              <stop offset="100%" stopColor={color} stopOpacity="0.6" />
            </linearGradient>
          </defs>

          {/* Glow effect */}
          {percent > 80 && (
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius + 5}
              fill="none"
              stroke={color}
              strokeWidth={2}
              opacity={0.3}
              animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ transformOrigin: '50% 50%' }}
            />
          )}
        </svg>

        {/* ✅ FIX: Center content теперь внутри chart-container */}
        <div className="enhanced-circle__content">
          <motion.div
            className="enhanced-circle__percent"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring' }}
            style={{ color }}
          >
            {percent.toFixed(0)}%
          </motion.div>

          <div className="enhanced-circle__values">
            {current} / {targetValue}
          </div>

          {!isCompleted && metrics.daysToComplete && (
            <motion.div
              className="enhanced-circle__eta"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              ~{metrics.daysToComplete} {metrics.daysToComplete === 1 ? 'день' : 'дней'} до цели
            </motion.div>
          )}

          {isCompleted && (
            <motion.div
              className="enhanced-circle__completed"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              🎉 Завершено!
            </motion.div>
          )}
        </div>
      </div>

      {/* Stats cards */}
      <div className="enhanced-circle__stats">
        <div className="stat-card">
          <div className="stat-card__icon">📊</div>
          <div className="stat-card__value">{metrics.avgPerDay.toFixed(1)}</div>
          <div className="stat-card__label">В ДЕНЬ</div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon">🔥</div>
          <div className="stat-card__value">{metrics.streak}</div>
          <div className="stat-card__label">STREAK</div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon">⏳</div>
          <div className="stat-card__value">{remaining}</div>
          <div className="stat-card__label">ОСТАЛОСЬ</div>
        </div>
      </div>
    </div>
  );
}
