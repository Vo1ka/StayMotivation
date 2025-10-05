// components/GoalDetailsModal/charts/VelocityChart.tsx
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
} from 'chart.js';

import dayjs from 'dayjs';
import { useMemo } from 'react';
import type { Goal } from '../../../../../entities/goal/types';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface VelocityChartProps {
  goal: Goal;
}

export function VelocityChart({ goal }: VelocityChartProps) {
  const steps = goal.steps ?? [];

  const chartData = useMemo(() => {
    // Группируем шаги по дням
    const dailyProgress = new Map<string, number>();

    steps.forEach((step) => {
      const date = dayjs(step.createdAt).format('DD MMM');
      const current = dailyProgress.get(date) || 0;
      dailyProgress.set(date, current + Number(step.value ?? 0));
    });

    // Сортируем по дате
    const sorted = Array.from(dailyProgress.entries()).sort(
      (a, b) => dayjs(a[0], 'DD MMM').unix() - dayjs(b[0], 'DD MMM').unix()
    );

    const labels = sorted.map(([date]) => date);
    const data = sorted.map(([, value]) => value);

    // Динамическая цветовая схема
    const maxValue = Math.max(...data);
    const colors = data.map((value) => {
      const intensity = value / maxValue;
      if (intensity > 0.7) return '#12ef93';
      if (intensity > 0.4) return '#f59e0b';
      return '#ef4444';
    });

    return {
      labels,
      datasets: [
        {
          label: 'Прогресс за день',
          data,
          backgroundColor: colors,
          borderColor: colors,
          borderWidth: 2,
          borderRadius: 6,
          barThickness: 30,
        },
      ],
    };
  }, [steps]);

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#12ef93',
        bodyColor: '#e5e7eb',
        borderColor: '#12ef93',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context) => `+${context.parsed.y} за день`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: {
          color: '#9ca3af',
          font: { size: 11 },
        },
      },
      x: {
        grid: { display: false },
        ticks: {
          color: '#9ca3af',
          font: { size: 10 },
          maxRotation: 45,
        },
      },
    },
  };

  return (
    <div className="goal-details-modal__chart-container">
      <Bar data={chartData} options={options} />
      <div className="goal-details-modal__velocity-stats">
        <div className="stat">
          <span className="label">Средний прогресс:</span>
          <span className="value">
            {(chartData.datasets[0].data.reduce((a, b) => a + b, 0) / chartData.labels.length).toFixed(1)} / день
          </span>
        </div>
        <div className="stat">
          <span className="label">Лучший день:</span>
          <span className="value">
            {Math.max(...chartData.datasets[0].data)}
          </span>
        </div>
      </div>
    </div>
  );
}
