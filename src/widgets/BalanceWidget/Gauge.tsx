import './Gauge.css';

interface GaugeProps {
  value: number; // 0-100
}

export function Gauge({ value }: GaugeProps) {
  const clampedValue = Math.max(0, Math.min(100, value));
  
  // Угол для стрелки: -90° (слева) до +90° (справа)
  // balanceScore 0 → -90°, 50 → 0°, 100 → +90°
  const angle = (clampedValue / 100) * 180 - 90; // << FIX
  
  const getColor = () => {
    if (clampedValue < 30) return '#ef4444';
    if (clampedValue < 60) return '#f59e0b';
    if (clampedValue < 80) return '#10b981';
    return '#12ef93';
  };

  const color = getColor();

  return (
    <div className="gauge">
      <svg
        className="gauge__svg"
        viewBox="0 0 200 120"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Фон (серая дуга) */}
        <path
          className="gauge__background"
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="#2a3139"
          strokeWidth="20"
          strokeLinecap="round"
        />
        
        {/* Прогресс (цветная дуга) */}
        <path
          className="gauge__progress"
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke={color}
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray="251.2"
          strokeDashoffset={251.2 - (251.2 * clampedValue) / 100}
          style={{
            transition: 'stroke-dashoffset 1s ease-out, stroke 0.3s ease',
          }}
        />
        
        {/* Стрелка */}
        <g
          className="gauge__needle"
          style={{
            transform: `rotate(${angle}deg)`, // << FIX: -90° до +90°
            transformOrigin: '100px 100px',
            transition: 'transform 1s ease-out',
          }}
        >
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="30"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="100" cy="100" r="6" fill={color} />
        </g>
      </svg>
    </div>
  );
}
