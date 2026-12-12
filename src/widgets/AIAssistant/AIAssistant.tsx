import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconSparkles, IconX, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { 
  useGetInsightsQuery, 
  useDismissMessageMutation 
} from '../../shared/api/aiApi';
import './AIAssistant.css';

export function AIAssistant() {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // ⬅️ RTK Query hooks
  const { data, isLoading, error, refetch } = useGetInsightsQuery(undefined, {
    pollingInterval: 5 * 60 * 1000, // Автоматическое обновление каждые 5 минут
  });
  
  const [dismissMessage] = useDismissMessageMutation();

  const messages = data?.messages || [];
  const visibleIndex = Math.max(0, Math.min(currentIndex, messages.length - 1));

  const handleDismiss = async () => {
    const message = messages[visibleIndex];
    if (!message) return;

    try {
      await dismissMessage(message.id).unwrap();
      
      // RTK Query автоматически обновит данные благодаря invalidatesTags
      setCurrentIndex(Math.max(0, Math.min(visibleIndex, messages.length - 2)));
    } catch (error) {
      console.error('Failed to dismiss message:', error);
    }
  };

  const handleNext = () => {
    if (visibleIndex < messages.length - 1) {
      setCurrentIndex(visibleIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    if (visibleIndex > 0) {
      setCurrentIndex(visibleIndex - 1);
    } else {
      setCurrentIndex(messages.length - 1);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="ai-assistant ai-assistant--loading">
        <div className="ai-assistant__loader">
          <IconSparkles size={24} className="spinning" />
          <span>Загружаем подсказки…</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="ai-assistant ai-assistant--error">
        <IconSparkles size={32} style={{ opacity: 0.3 }} />
        <p>Не удалось загрузить подсказки</p>
        <button onClick={() => refetch()} className="ai-assistant__retry">
          Попробовать снова
        </button>
      </div>
    );
  }

  // Empty state
  if (messages.length === 0) {
    return (
      <div className="ai-assistant ai-assistant--empty">
        <IconSparkles size={32} style={{ opacity: 0.3 }} />
        <p>Пока нет новых подсказок</p>
        <small>Продолжай работать над целями!</small>
      </div>
    );
  }

  const currentMessage = messages[visibleIndex];
  
  const typeColors = {
    celebration: '#12ef93',
    insight: '#6366f1',
    motivation: '#f59e0b',
    recommendation: '#8b5cf6',
    challenge: '#ef4444',
  };

  const typeLabels = {
    celebration: '🎉 Достижение',
    insight: '💡 Инсайт',
    motivation: '💪 Мотивация',
    recommendation: '🤔 Совет',
    challenge: '🏆 Вызов',
  };

  return (
    <div className="ai-assistant">
      {/* Header */}
      <div className="ai-assistant__header">
        <div className="ai-assistant__icon">
          <IconSparkles size={20} />
        </div>
        <span className="ai-assistant__title">Подсказки</span>
        {messages.length > 1 && (
          <span className="ai-assistant__counter">
            {visibleIndex + 1}/{messages.length}
          </span>
        )}
      </div>

      {/* Body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentMessage.id}
          className="ai-assistant__body"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          style={{
            borderLeft: `3px solid ${typeColors[currentMessage.type]}`,
          }}
        >
          <div className="ai-assistant__emoji">{currentMessage.emoji}</div>
          
          <div 
            className="ai-assistant__type" 
            style={{ color: typeColors[currentMessage.type] }}
          >
            {typeLabels[currentMessage.type]}
          </div>

          <p className="ai-assistant__message">{currentMessage.message}</p>

          <div className="ai-assistant__timestamp">
            {new Date(currentMessage.createdAt).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <div className="ai-assistant__footer">
        {messages.length > 1 && (
          <div className="ai-assistant__navigation">
            <button onClick={handlePrev} className="nav-btn">
              <IconChevronLeft size={16} />
            </button>
            <button onClick={handleNext} className="nav-btn">
              <IconChevronRight size={16} />
            </button>
          </div>
        )}
        
        <button onClick={handleDismiss} className="ai-assistant__dismiss">
          <IconX size={16} />
          Закрыть
        </button>
      </div>
    </div>
  );
}
