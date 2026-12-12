import { useEffect, useRef } from 'react';
import { useGetBalanceQuery } from '../../features/insights/insightsApi';
import { events } from '../../app/eventBus';

import { SphereBars } from './SphereBars';
import './BalanceWidget.css';
import { Gauge } from './Gauge';

export function BalanceWidget() {
  const { data, isLoading, error } = useGetBalanceQuery({ window: 14 });
  const hasTracked = useRef(false);
  const startTime = useRef(Date.now());

  useEffect(() => {
    // Отправляем событие view_insight при первом успешном показе
    if (data && !hasTracked.current) {
      const ttf = Date.now() - startTime.current;
      
      events.track({
        eventType: 'view_insight',
        payload: {
          balanceScore: data.balanceScore,
          streakDays: data.streakDays,
          adherenceRate: data.adherenceRate,
          ttf_ms: ttf,
        },
      });
      
      hasTracked.current = true;
    }
  }, [data]);

  if (isLoading) {
    return (
      <div className="balance-widget">
        <div className="balance-widget__skeleton">
          <div className="skeleton skeleton--circle"></div>
          <div className="skeleton skeleton--text"></div>
          <div className="skeleton skeleton--text"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="balance-widget">
        <div className="balance-widget__error">
          <span className="balance-widget__error-icon">⚠️</span>
          <p>Не удалось загрузить данные</p>
        </div>
      </div>
    );
  }

  if (!data || data.totalEvents === 0) {
    return (
      <div className="balance-widget">
        <div className="balance-widget__empty">
          <span className="balance-widget__empty-icon">📊</span>
          <p className="balance-widget__empty-title">Пока нет данных</p>
          <p className="balance-widget__empty-subtitle">
            Создай цель и добавь шаги, чтобы увидеть статистику
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="balance-widget">
      {/* Gauge */}
      <div className="balance-widget__gauge">
        <Gauge value={data.balanceScore} />
        <div className="balance-widget__gauge-label">
          <span className="balance-widget__gauge-value">{data.balanceScore}</span>
          <span className="balance-widget__gauge-subtitle">Равномерность записей</span>
        </div>
      </div>

      {/* Метрики */}
      <div className="balance-widget__metrics">
        <div className="balance-widget__metric">
          <span className="balance-widget__metric-icon">🔥</span>
          <div className="balance-widget__metric-content">
            <span className="balance-widget__metric-value">{data.streakDays}</span>
            <span className="balance-widget__metric-label">
              {data.streakDays === 1 ? 'день' : data.streakDays < 5 ? 'дня' : 'дней'}
            </span>
          </div>
        </div>

        <div className="balance-widget__metric">
          <span className="balance-widget__metric-icon">📈</span>
          <div className="balance-widget__metric-content">
            <span className="balance-widget__metric-value">
              {Math.round(data.adherenceRate * 100)}%
            </span>
            <span className="balance-widget__metric-label">Регулярность</span>
          </div>
        </div>
      </div>

      {/* Распределение по сферам */}
      {data.perSphere.length > 0 && (
        <div className="balance-widget__spheres">
          <h4 className="balance-widget__spheres-title">По сферам:</h4>
          <SphereBars spheres={data.perSphere} />
        </div>
      )}
    </div>
  );
}
