// components/GoalDetailsModal/charts/TimelineChart.tsx
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
} from 'chart.js';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import type { Goal } from '../../../../../entities/goal/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface TimelineChartProps {
  goal: Goal;
}

export function TimelineChart({ goal }: TimelineChartProps) {
  const steps = goal.steps ?? [];
  const targetValue = Number(goal.targetValue ?? 0);

  const chartData = useMemo(() => {
    // Сортируем шаги по дате
    const sortedSteps = [...steps].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const labels: string[] = [];
    const data: number[] = [];
    let cumulative = 0;

    // Добавляем стартовую точку
    if (sortedSteps.length > 0) {
      labels.push(dayjs(sortedSteps[0].createdAt).format('DD MMM'));
      data.push(0);
    }

    sortedSteps.forEach((step) => {
      cumulative += Number(step.value ?? 0);
      labels.push(dayjs(step.createdAt).format('DD MMM'));
      data.push(cumulative);
    });

    // Прогноз
    const forecast = calculateForecast(sortedSteps, cumulative, targetValue);

    return {
      labels: [...labels, ...forecast.labels],
      datasets: [
        {
          label: 'Фактический прогресс',
          data: [...data, ...Array(forecast.labels.length).fill(null)],
          borderColor: '#44b597',
          backgroundColor: 'rgba(68, 181, 151, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: '#44b597',
          pointBorderColor: '#1f2937',
          pointBorderWidth: 2,
          spanGaps: false,
        },
        {
          label: 'Прогноз',
          data: [
            ...Array(data.length - 1).fill(null),
            data[data.length - 1],
            ...forecast.data,
          ],
          borderColor: '#638fd7',
          borderDash: [5, 5],
          borderWidth: 2,
          fill: false,
          pointRadius: 4,
          pointBackgroundColor: '#638fd7',
          tension: 0.4,
          spanGaps: true,
        },
        {
          label: 'Цель',
          data: Array(labels.length + forecast.labels.length).fill(targetValue),
          borderColor: '#d4ab44',
          borderDash: [8, 4],
          borderWidth: 2,
          fill: false,
          pointRadius: 0,
          tension: 0,
        },
      ],
    };
  }, [steps, targetValue]);

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#c2cbd6',
          font: { size: 12, family: 'IBM Plex Sans, sans-serif' },
          usePointStyle: true,
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#44b597',
        bodyColor: '#c2cbd6',
        borderColor: '#44b597',
        borderWidth: 1,
        padding: 12,
        displayColors: true,
        callbacks: {
          label: (context) => {
            const value = context.parsed.y;
            if (value === null) return '';
            const percent = Math.round((value / targetValue) * 100);
            return `${context.dataset.label}: ${value} / ${targetValue} (${percent}%)`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: Math.max(targetValue, Math.max(...(chartData.datasets[0].data.filter(Boolean) as number[]))) * 1.1,
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#9ca3af',
          font: { size: 13, family: 'IBM Plex Sans, sans-serif' },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#9ca3af',
          font: { size: 13, family: 'IBM Plex Sans, sans-serif' },
          maxRotation: 45,
          minRotation: 0,
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index',
    },
  };

  return (
    <div className="goal-details-modal__chart-container">
      <Line data={chartData} options={options} />
    </div>
  );
}

// Функция прогнозирования
function calculateForecast(
  steps: any[],
  currentValue: number,
  targetValue: number
) {
  if (steps.length < 2 || currentValue >= targetValue) {
    return { labels: [], data: [] };
  }

  // Вычисляем среднюю скорость прогресса
  const firstDate = new Date(steps[0].createdAt).getTime();
  const lastDate = new Date(steps[steps.length - 1].createdAt).getTime();
  const daysPassed = (lastDate - firstDate) / (1000 * 60 * 60 * 24);
  
  if (daysPassed === 0) return { labels: [], data: [] };

  const avgPerDay = currentValue / daysPassed;
  const remaining = targetValue - currentValue;
  const daysToComplete = Math.ceil(remaining / avgPerDay);

  // Генерируем прогнозные точки (макс 5)
  const forecastPoints = Math.min(5, daysToComplete);
  const labels: string[] = [];
  const data: number[] = [];

  for (let i = 1; i <= forecastPoints; i++) {
    const futureDate = dayjs(lastDate).add(i * Math.ceil(daysToComplete / forecastPoints), 'day');
    labels.push(futureDate.format('DD MMM'));
    const projectedValue = Math.min(targetValue, currentValue + avgPerDay * i * Math.ceil(daysToComplete / forecastPoints));
    data.push(projectedValue);
  }

  return { labels, data };
}
