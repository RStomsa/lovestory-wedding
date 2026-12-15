/**
 * Safe SVG Sanitizer for LoveStory Studio
 * Removes executable scripts, foreignObject, dangerous event handlers (quoted/unquoted),
 * dangerous URL schemes, <animate>/<set> href mutations, and CSS expressions.
 */

const DANGEROUS_PAIRED_TAGS =
  /<(script|foreignObject|iframe|object|embed|applet|meta|base|link)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const DANGEROUS_SINGLE_TAGS =
  /<\/?(?:script|foreignObject|iframe|object|embed|applet|meta|base|link)\b[^>]*\/?>/gi;
const EVENT_HANDLER_ATTR =
  /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_URL_ATTR =
  /\s+(?:xlink:)?(?:href|src|action|formaction)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
const ANIMATE_SET_HREF =
  /<(animate|animateMotion|animateTransform|set)\b[^>]*\battributeName\s*=\s*["']?(?:xlink:)?href\b[^>]*(?:\/>|>[\s\S]*?<\/\1\s*>)/gi;

function isDangerousUrlValue(rawVal: string): boolean {
  const normalized = rawVal
    .replace(/[\s\u0000-\u001f]+/g, '')
    .toLowerCase();
  return (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/html') ||
    normalized.startsWith('data:image/svg+xml')
  );
}

export function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg || typeof rawSvg !== 'string') return '';

  let sanitized = rawSvg;

  for (let pass = 0; pass < 5; pass++) {
    const prev = sanitized;

    sanitized = sanitized
      .replace(DANGEROUS_PAIRED_TAGS, '')
      .replace(DANGEROUS_SINGLE_TAGS, '')
      .replace(ANIMATE_SET_HREF, '')
      .replace(EVENT_HANDLER_ATTR, '')
      .replace(DANGEROUS_URL_ATTR, (full, dq, sq, uq) => {
        const val = dq ?? sq ?? uq ?? '';
        return isDangerousUrlValue(val) ? '' : full;
      })
      // Strip dangerous CSS constructs inside style attributes and <style> blocks
      .replace(/expression\s*\([^)]*\)/gi, '')
      .replace(/@import\b[^;]*(?:;|$)/gi, '')
      .replace(
        /url\s*\(\s*['"]?\s*(?:javascript|vbscript|data:text\/html|data:image\/svg\+xml)[^)]*\)/gi,
        'url()'
      );

    if (sanitized === prev) break;
  }

  return sanitized.trim();
}
