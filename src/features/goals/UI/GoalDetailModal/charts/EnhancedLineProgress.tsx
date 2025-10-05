// components/GoalDetailsModal/visuals/EnhancedLineProgress.tsx
import { motion } from 'framer-motion';
import './EnhancedLineProgress.css';
import type { Goal } from '../../../../../entities/goal/types';

interface EnhancedLineProgressProps {
  goal: Goal;
}

export function EnhancedLineProgress({ goal }: EnhancedLineProgressProps) {
  const steps = goal.steps ?? [];
  const current = steps.reduce((sum, s) => sum + Number(s.value ?? 0), 0);
  const targetValue = Number(goal.targetValue ?? 0);
  const percent = targetValue > 0 ? Math.min(100, (current / targetValue) * 100) : 0;

  const color = percent < 30 ? '#ef4444' : percent < 70 ? '#f59e0b' : '#12ef93';
  const milestones = [25, 50, 75, 100];

  return (
    <div className="enhanced-line">
      {/* Main progress bar */}
      <div className="enhanced-line__container">
        {/* Background track */}
        <div className="enhanced-line__track">
          {/* Milestone markers */}
          {milestones.map((milestone) => (
            <div
              key={milestone}
              className={`enhanced-line__milestone ${
                percent >= milestone ? 'achieved' : ''
              }`}
              style={{ left: `${milestone}%` }}
            >
              <div className="enhanced-line__milestone-marker" />
              <div className="enhanced-line__milestone-label">{milestone}%</div>
            </div>
          ))}
        </div>

        {/* Progress fill */}
        <motion.div
          className="enhanced-line__fill"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{
            background: `linear-gradient(90deg, ${color}80, ${color})`,
            boxShadow: `0 0 20px ${color}60, inset 0 1px 0 rgba(255,255,255,0.2)`,
          }}
        >
          {/* Animated shimmer effect */}
          <motion.div
            className="enhanced-line__shimmer"
            animate={{
              x: ['-100%', '200%'],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'linear',
            }}
          />

          {/* Particles */}
          {percent > 10 && (
            <>
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="enhanced-line__particle"
                  style={{
                    left: `${10 + i * 15}%`,
                    background: color,
                  }}
                  animate={{
                    y: [-5, -15, -5],
                    opacity: [0.3, 1, 0.3],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </>
          )}
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          className="enhanced-line__indicator"
          initial={{ left: 0 }}
          animate={{ left: `${percent}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ background: color }}
        >
          <div className="enhanced-line__indicator-value">{percent.toFixed(0)}%</div>
        </motion.div>
      </div>

      {/* Stats */}
      <div className="enhanced-line__stats">
        <div className="stat">
          <span className="label">Текущий</span>
          <span className="value" style={{ color }}>
            {current}
          </span>
        </div>
        <div className="stat">
          <span className="label">Цель</span>
          <span className="value">{targetValue}</span>
        </div>
        <div className="stat">
          <span className="label">Осталось</span>
          <span className="value">{Math.max(0, targetValue - current)}</span>
        </div>
      </div>
    </div>
  );
}
