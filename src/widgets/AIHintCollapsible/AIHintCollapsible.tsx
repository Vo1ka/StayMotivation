import { useState } from 'react';
import './AIHintCollapsible.css';

export function AIHintCollapsible() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="ai-hint">
      <button
        className="ai-hint__header"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
      >
        <span className="ai-hint__icon">💡</span>
        <span className="ai-hint__title">Совет дня</span>
        <span className={`ai-hint__toggle ${isExpanded ? 'ai-hint__toggle--open' : ''}`}>
          ▼
        </span>
      </button>

      {isExpanded && (
        <div className="ai-hint__content">
          <p className="ai-hint__text">
            Ты давно не добавлял цели в сфере "Здоровье". Попробуй поставить цель на эту неделю!
          </p>
          <button className="ai-hint__cta">
            Создать цель в "Здоровье"
          </button>
        </div>
      )}
    </div>
  );
}
