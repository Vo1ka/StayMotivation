import { API_BASE_URL } from '../api/config';
export function getFullUrl(path?: string | null): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const baseUrl = API_BASE_URL.replace(/\/api$/, '');
  return `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}
