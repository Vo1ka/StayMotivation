import type { User } from "../../entities/user/types";

/**
 * Возвращает имя пользователя по userId из массива пользователей (или из event.user)
 * @param userId - ID пользователя (число или строка)
 * @param users - Массив пользователей (User[])
 * @param fallback - Что вернуть, если не найдено (например, "Пользователь #id" или "Аноним")
 */
export function getUserName(
  userId?: number | string,
  users?: User[],
  fallback?: string
): string {
  if (users && userId) {
    const found = users.find(u => String(u.id) === String(userId));
    if (found) return found.name || found.email || fallback || `Пользователь #${userId}`;
  }
  return fallback || `Пользователь #${userId}`;
}

/**
 * Альтернативно: получить имя из event.user, иначе по id из массива
 */
export function getEventUserName(
  event: { user?: User; userId?: number | string },
  users?: User[],
  fallback?: string
): string {
  if (event.user && event.user.name) return event.user.name;
  if (event.userId && users) return getUserName(event.userId, users, fallback);
  return fallback || `Пользователь #${event.userId ?? "???"}`;
}
