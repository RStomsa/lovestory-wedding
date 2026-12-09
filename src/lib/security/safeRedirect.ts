/**
 * Chỉ cho phép redirect tới đường dẫn nội bộ ("/dashboard", "/editor/studio?x=1").
 * Chặn open-redirect kiểu "//evil.com", "/\\evil.com", "https://evil.com".
 */
export function safeRedirectPath(raw: string | null | undefined, fallback = '/dashboard'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const value = raw.trim();
  if (!value.startsWith('/')) return fallback;
  if (value.startsWith('//') || value.startsWith('/\\')) return fallback;
  if (/[\r\n\t]/.test(value)) return fallback;
  return value.slice(0, 512);
}
