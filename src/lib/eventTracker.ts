/**
 * Event Tracker — система отправки событий на Backend
 * 
 * Возможности:
 * - Батчинг (группировка событий)
 * - Оффлайн-персистентность (localStorage)
 * - Ретраи с exponential backoff
 * - Идемпотентность (clientEventId)
 * - Best-effort отправка при beforeunload
 */

import { v4 as uuidv4 } from 'uuid';

// Типы событий (синхронизируй с Backend DTO)
export type EventType =
  | 'create_goal' | 'update_goal' | 'delete_goal' | 'complete_goal'
  | 'create_step' | 'complete_step' | 'delete_step'
  | 'create_subtask' | 'complete_subtask' | 'delete_subtask'
  | 'open_dashboard' | 'view_insight' | 'view_calendar' | 'view_recommendations'
  | 'unlock_achievement' | 'view_achievement'
  | 'reminder_created' | 'reminder_fired' | 'reminder_completed' 
  | 'reminder_snoozed' | 'reminder_dismissed'
  | 'recommendation_shown' | 'recommendation_clicked' | 'recommendation_dismissed';

export type Sphere = 
  | 'work' | 'education' | 'health' | 'finance' 
  | 'relationships' | 'hobby' | 'personal_growth';

export interface EventPayload {
  eventType: EventType;
  occurredAt?: string; // ISO 8601
  payload?: Record<string, unknown>;
  clientEventId?: string;
  sphere?: Sphere;
  goalId?: number;
  stepId?: number;
  subtaskId?: number;
  source?: 'web' | 'mobile' | 'service';
}

interface QueuedEvent extends EventPayload {
  clientEventId: string;
  occurredAt: string;
  retries: number;
}

interface EventTrackerConfig {
  apiUrl: string;
  getToken: () => string | null;
  batchSize?: number;
  batchInterval?: number; // ms
  maxRetries?: number;
  enabled?: boolean;
  offlinePersist?: boolean;
}

export class EventTracker {
  private config: Required<EventTrackerConfig>;
  private queue: QueuedEvent[] = [];
  private sending = false;
  private batchTimer: NodeJS.Timeout | null = null;
  private readonly STORAGE_KEY = 'levelup_event_queue';

  constructor(config: EventTrackerConfig) {
    this.config = {
      apiUrl: config.apiUrl,
      getToken: config.getToken,
      batchSize: config.batchSize || 10,
      batchInterval: config.batchInterval || 5000, // 5 секунд
      maxRetries: config.maxRetries || 3,
      enabled: config.enabled !== undefined ? config.enabled : true,
      offlinePersist: config.offlinePersist !== undefined ? config.offlinePersist : true,
    };

    // Загрузить события из localStorage при инициализации
    if (this.config.offlinePersist) {
      this.loadFromStorage();
    }

    // Отправить события при закрытии страницы
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => this.flush(true));
      window.addEventListener('online', () => this.flush());
    }

    // Запустить батч-таймер
    this.startBatchTimer();
  }

  /**
   * Трекинг события
   */
  track(event: EventPayload): void {
    if (!this.config.enabled) {
      console.log('[EventTracker] Disabled, skipping event:', event.eventType);
      return;
    }

    const queuedEvent: QueuedEvent = {
      ...event,
      clientEventId: event.clientEventId || this.generateEventId(),
      occurredAt: event.occurredAt || new Date().toISOString(),
      source: event.source || 'web',
      retries: 0,
    };

    this.queue.push(queuedEvent);
    console.log(`[EventTracker] Queued: ${queuedEvent.eventType} (${queuedEvent.clientEventId})`);

    // Сохранить в localStorage
    if (this.config.offlinePersist) {
      this.saveToStorage();
    }

    // Если очередь достигла batchSize — отправить сразу
    if (this.queue.length >= this.config.batchSize) {
      this.flush();
    }
  }

  /**
   * Отправить все события из очереди
   */
  async flush(sync = false): Promise<void> {
    if (this.sending || this.queue.length === 0) return;

    this.sending = true;
    const batch = this.queue.splice(0, this.config.batchSize);

    console.log(`[EventTracker] Flushing ${batch.length} events...`);

    try {
      await this.sendBatch(batch, sync);
      console.log(`[EventTracker] Successfully sent ${batch.length} events`);
    } catch (error) {
      console.error('[EventTracker] Failed to send batch:', error);
      
      // Вернуть события в очередь для повторной попытки
      batch.forEach(event => {
        if (event.retries < this.config.maxRetries) {
          event.retries++;
          this.queue.push(event);
        } else {
          console.warn(`[EventTracker] Dropped event after ${this.config.maxRetries} retries:`, event);
        }
      });
    } finally {
      this.sending = false;
      
      // Сохранить обновлённую очередь
      if (this.config.offlinePersist) {
        this.saveToStorage();
      }

      // Если остались события — отправить их
      if (this.queue.length > 0) {
        setTimeout(() => this.flush(), this.getBackoffDelay(batch[0]?.retries || 0));
      }
    }
  }

  /**
   * Отправка батча событий на Backend
   */
  private async sendBatch(batch: QueuedEvent[], sync = false): Promise<void> {
    const token = this.config.getToken();
    if (!token) {
      throw new Error('No auth token available');
    }

    const promises = batch.map(event => 
      fetch(`${this.config.apiUrl}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          eventType: event.eventType,
          occurredAt: event.occurredAt,
          payload: event.payload,
          clientEventId: event.clientEventId,
          sphere: event.sphere,
          goalId: event.goalId,
          stepId: event.stepId,
          subtaskId: event.subtaskId,
          source: event.source,
        }),
        keepalive: sync, // для beforeunload
      })
    );

    const results = await Promise.allSettled(promises);

    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        console.error(`[EventTracker] Event ${batch[index].clientEventId} failed:`, result.reason);
      } else if (result.value.ok) {
        console.log(`[EventTracker] Event ${batch[index].clientEventId} sent successfully`);
      } else {
        console.warn(`[EventTracker] Event ${batch[index].clientEventId} returned ${result.value.status}`);
      }
    });

    // Если хотя бы один запрос упал — бросаем ошибку для retry
    const failed = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.ok));
    if (failed.length > 0) {
      throw new Error(`${failed.length} events failed to send`);
    }
  }

  /**
   * Exponential backoff для ретраев
   */
  private getBackoffDelay(retries: number): number {
    return Math.min(1000 * Math.pow(2, retries), 30000); // max 30s
  }

  /**
   * Генерация уникального ID события
   */
  private generateEventId(): string {
    return `evt_${Date.now()}_${uuidv4().substring(0, 8)}`;
  }

  /**
   * Сохранение очереди в localStorage
   */
  private saveToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('[EventTracker] Failed to save to localStorage:', error);
    }
  }

  /**
   * Загрузка очереди из localStorage
   */
  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
        console.log(`[EventTracker] Loaded ${this.queue.length} events from storage`);
      }
    } catch (error) {
      console.error('[EventTracker] Failed to load from localStorage:', error);
    }
  }

  /**
   * Запуск таймера для батч-отправки
   */
  private startBatchTimer(): void {
    if (this.batchTimer) {
      clearInterval(this.batchTimer);
    }

    this.batchTimer = setInterval(() => {
      if (this.queue.length > 0) {
        this.flush();
      }
    }, this.config.batchInterval);
  }

  /**
   * Включить/выключить трекинг
   */
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
    console.log(`[EventTracker] ${enabled ? 'Enabled' : 'Disabled'}`);
  }

  /**
   * Очистить очередь
   */
  clear(): void {
    this.queue = [];
    if (this.config.offlinePersist) {
      localStorage.removeItem(this.STORAGE_KEY);
    }
    console.log('[EventTracker] Queue cleared');
  }
}
