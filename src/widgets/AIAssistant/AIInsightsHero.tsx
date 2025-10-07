import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconSparkles, IconChevronLeft, IconChevronRight, IconEyeOff, IconEye } from '@tabler/icons-react';
import './AIInsightsHero.css';
import { useGetInsightsQuery } from '../../shared/api/aiApi';

export function AIInsightsHero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isHidden, setIsHidden] = useState(false); // ← Новое состояние для скрытия
  
  const { data, isLoading, error, refetch } = useGetInsightsQuery(undefined, {
    pollingInterval: 5 * 60 * 1000,
  });
  
  // const [dismissMessage] = useDismissMessageMutation(); // ← Закомментировали

  const messages = data?.messages || [];

  // ❌ Закомментировали логику удаления
  // const handleDismiss = async () => {
  //   const message = messages[currentIndex];
  //   if (!message) return;
  //
  //   try {
  //     await dismissMessage(message.id).unwrap();
  //     
  //     const newMessagesCount = messages.length - 1;
  //     
  //     if (newMessagesCount === 0) {
  //       return;
  //     }
  //     
  //     if (currentIndex >= newMessagesCount) {
  //       setCurrentIndex(newMessagesCount - 1);
  //     } else {
  //       setCurrentIndex(Math.min(currentIndex, newMessagesCount - 1));
  //     }
  //   } catch (error) {
  //     console.error('Failed to dismiss message:', error);
  //   }
  // };

  // ✅ Новая логика: просто скрываем блок
  const handleHide = () => {
    setIsHidden(true);
    setIsExpanded(false);
  };

  const handleShow = () => {
    setIsHidden(false);
    setIsExpanded(true);
  };

  const handleNext = () => {
    if (currentIndex < messages.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(messages.length - 1);
    }
  };

  // Если нет сообщений — не показываем блок
  if (messages.length === 0) return null;

  // Loading state
  if (isLoading) {
    return (
      <motion.div
        className="ai-insights-hero ai-insights-hero--loading"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="ai-insights-hero__loader">
          <IconSparkles size={32} className="spinning" />
          <span>Генерирую инсайты...</span>
        </div>
      </motion.div>
    );
  }

  // Error state
  if (error) {
    return (
      <motion.div
        className="ai-insights-hero ai-insights-hero--error"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <IconSparkles size={32} style={{ opacity: 0.3 }} />
        <p>Не удалось загрузить AI инсайты</p>
        <button onClick={() => refetch()} className="ai-insights-hero__retry">
          Попробовать снова
        </button>
      </motion.div>
    );
  }

  // Если блок скрыт — показываем компактную кнопку для показа
  if (isHidden) {
    return (
      <motion.div
        className="ai-insights-hero ai-insights-hero--minimized"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={handleShow}
      >
        <div className="ai-insights-hero__minimized-content">
          <IconSparkles size={24} />
          <span>AI Insights скрыты</span>
          <span className="ai-insights-hero__minimized-count">
            {messages.length} {messages.length === 1 ? 'сообщение' : 'сообщений'}
          </span>
        </div>
        <button className="ai-insights-hero__show-btn">
          <IconEye size={18} />
          Показать
        </button>
      </motion.div>
    );
  }

  const currentMessage = messages[currentIndex];
  
  const typeConfig = {
    celebration: {
      color: '#12ef93',
      gradient: 'linear-gradient(135deg, rgba(18, 239, 147, 0.2) 0%, rgba(18, 239, 147, 0.05) 100%)',
      label: '🎉 Достижение',
      icon: '🎉',
    },
    insight: {
      color: '#6366f1',
      gradient: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0.05) 100%)',
      label: '💡 Инсайт',
      icon: '💡',
    },
    motivation: {
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.05) 100%)',
      label: '💪 Мотивация',
      icon: '💪',
    },
    recommendation: {
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(139, 92, 246, 0.05) 100%)',
      label: '🤔 Совет',
      icon: '🤔',
    },
    challenge: {
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(239, 68, 68, 0.05) 100%)',
      label: '🏆 Вызов',
      icon: '🏆',
    },
  };

  const config = typeConfig[currentMessage.type] || typeConfig.insight;

  return (
    <motion.section
      className="ai-insights-hero"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      layout
      style={{
        background: config.gradient,
        borderLeft: `4px solid ${config.color}`,
      }}
    >
      {/* Header */}
      <div className="ai-insights-hero__header">
        <div className="ai-insights-hero__header-left">
          <div className="ai-insights-hero__icon">
            <IconSparkles size={24} />
          </div>
          <h2 className="ai-insights-hero__title">AI Insights</h2>
        </div>

        <div className="ai-insights-hero__header-right">
          {messages.length > 1 && (
            <span className="ai-insights-hero__counter">
              {currentIndex + 1}/{messages.length}
            </span>
          )}
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="ai-insights-hero__toggle"
            aria-label={isExpanded ? 'Свернуть' : 'Развернуть'}
            title={isExpanded ? 'Свернуть' : 'Развернуть'}
          >
            {isExpanded ? '−' : '+'}
          </button>

          {/* ✅ Новая кнопка "Скрыть" */}
          <button
            onClick={handleHide}
            className="ai-insights-hero__hide"
            aria-label="Скрыть блок"
            title="Скрыть блок AI Insights"
          >
            <IconEyeOff size={18} />
          </button>
        </div>
      </div>

      {/* Body */}
      <AnimatePresence mode="wait">
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentMessage.id}
                className="ai-insights-hero__body"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="ai-insights-hero__emoji">
                  {currentMessage.emoji || config.icon}
                </div>
                
                <div 
                  className="ai-insights-hero__type" 
                  style={{ color: config.color }}
                >
                  {config.label}
                </div>

                <p className="ai-insights-hero__message">
                  {currentMessage.message}
                </p>

                <div className="ai-insights-hero__meta">
                  <span className="ai-insights-hero__timestamp">
                    {new Date(currentMessage.createdAt).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  
                  {currentMessage.metadata?.streak && (
                    <span className="ai-insights-hero__badge">
                      🔥 Стрик: {currentMessage.metadata.streak} дней
                    </span>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Footer */}
            <div className="ai-insights-hero__footer">
              {messages.length > 1 && (
                <div className="ai-insights-hero__navigation">
                  <button onClick={handlePrev} className="nav-btn" aria-label="Предыдущий">
                    <IconChevronLeft size={18} />
                  </button>
                  <div className="ai-insights-hero__dots">
                    {messages.map((_, index) => (
                      <button
                        key={index}
                        className={`dot ${index === currentIndex ? 'active' : ''}`}
                        onClick={() => setCurrentIndex(index)}
                        aria-label={`Сообщение ${index + 1}`}
                      />
                    ))}
                  </div>
                  <button onClick={handleNext} className="nav-btn" aria-label="Следующий">
                    <IconChevronRight size={18} />
                  </button>
                </div>
              )}
              
              {/* ❌ Убрали кнопку "Закрыть" (удаление) */}
              {/* <button onClick={handleDismiss} className="ai-insights-hero__dismiss">
                <IconX size={16} />
                Закрыть
              </button> */}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
