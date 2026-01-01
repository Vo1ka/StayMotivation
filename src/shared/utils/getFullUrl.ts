export function getFullUrl(path?: string | null): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const baseUrl = import.meta.env.VITE_API_URL || "https://trackerbackend-so26.onrender.com/api";
  return `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}