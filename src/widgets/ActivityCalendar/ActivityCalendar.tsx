import { useEffect, useRef } from 'react';
import { useGetCalendarQuery } from '../../features/insights/insightsApi';
import { events } from '../../app/eventBus';
import './ActivityCalendar.css';

export function ActivityCalendar() {
  const { data, isLoading, error } = useGetCalendarQuery({ days: 90 });
  const hasTracked = useRef(false);

  useEffect(() => {
    if (data && !hasTracked.current) {
      events.track({
        eventType: 'view_calendar',
        payload: {
          totalEvents: data.totalEvents,
          activeDays: data.activeDays,
        },
      });
      hasTracked.current = true;
    }
  }, [data]);

  if (isLoading) {
    return (
      <div className="activity-calendar">
        <div className="activity-calendar__skeleton">
          <div className="skeleton skeleton--grid"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="activity-calendar">
        <div className="activity-calendar__error">
          <span>⚠️</span>
          <p>Не удалось загрузить календарь</p>
        </div>
      </div>
    );
  }

  if (!data || data.totalEvents === 0) {
    return (
      <div className="activity-calendar">
        <div className="activity-calendar__empty">
          <span className="activity-calendar__empty-icon">📅</span>
          <p>Пока нет активности</p>
        </div>
      </div>
    );
  }

  // Группируем дни по неделям (7 дней)
  const weeks: Array<typeof data.days> = []; // << FIX: правильный тип
  for (let i = 0; i < data.days.length; i += 7) {
    weeks.push(data.days.slice(i, i + 7));
  }

  return (
    <div className="activity-calendar">
      <div className="activity-calendar__stats">
        <span className="activity-calendar__stat">
          <strong>{data.activeDays}</strong> активных дней
        </span>
        <span className="activity-calendar__stat-divider">•</span>
        <span className="activity-calendar__stat">
          <strong>{data.totalEvents}</strong> событий
        </span>
      </div>

      <div className="activity-calendar__grid">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="activity-calendar__week">
            {week.map((day) => (
              <div
                key={day.date}
                className={`activity-calendar__day activity-calendar__day--level-${day.level}`}
                title={`${day.count} событий, ${new Date(day.date).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'short',
                })}`}
                data-count={day.count}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="activity-calendar__legend">
        <span className="activity-calendar__legend-label">Меньше</span>
        <div className="activity-calendar__legend-item activity-calendar__day--level-0" />
        <div className="activity-calendar__legend-item activity-calendar__day--level-1" />
        <div className="activity-calendar__legend-item activity-calendar__day--level-2" />
        <div className="activity-calendar__legend-item activity-calendar__day--level-3" />
        <div className="activity-calendar__legend-item activity-calendar__day--level-4" />
        <span className="activity-calendar__legend-label">Больше</span>
      </div>
    </div>
  );
}
