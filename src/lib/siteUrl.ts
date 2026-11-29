export interface SiteOwnerLike {
  id?: string | null;
  name?: string | null;
  email?: string | null;
}

export function slugifySegment(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function shortDeterministicHash(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).slice(0, 4).padStart(4, '0');
}

/**
 * Deterministic, collision-resistant account handle for multi-tenant URLs (/thiep/<account>/<slug>).
 */
export function getAccountHandle(owner?: SiteOwnerLike | null): string {
  if (!owner?.id) {
    const fallbackBase = slugifySegment(owner?.name || owner?.email?.split('@')[0] || 'lovestory');
    return fallbackBase.slice(0, 18) || 'lovestory';
  }
  const emailLocal = owner.email ? owner.email.split('@')[0] : '';
  const base = slugifySegment(emailLocal || owner.name || 'user').slice(0, 16) || 'user';
  const suffix = shortDeterministicHash(owner.id);
  return `${base}-${suffix}`;
}

export function buildScopedDbSlug(accountHandle: string, shortSlug: string): string {
  const cleanAccount = slugifySegment(accountHandle) || 'user';
  const cleanShort = slugifySegment(shortSlug) || `thiep-${Date.now().toString(36).slice(-4)}`;
  return `${cleanAccount}--${cleanShort}`;
}

export function parseScopedDbSlug(
  dbSlug: string,
  owner?: SiteOwnerLike | null
): { accountHandle: string; shortSlug: string; isScoped: boolean } {
  const idx = dbSlug.indexOf('--');
  if (idx > 0) {
    return {
      accountHandle: dbSlug.slice(0, idx),
      shortSlug: dbSlug.slice(idx + 2),
      isScoped: true,
    };
  }
  return {
    accountHandle: owner ? getAccountHandle(owner) : '',
    shortSlug: dbSlug,
    isScoped: false,
  };
}

/**
 * Canonical public relative path for a Wedding Site.
 * Account-scoped sites resolve to /thiep/<account>/<shortSlug>; legacy root slugs remain /<slug>.
 */
export function getPublicSitePath(dbSlug: string, owner?: SiteOwnerLike | null): string {
  const parsed = parseScopedDbSlug(dbSlug, owner);
  if (parsed.isScoped && parsed.accountHandle && parsed.shortSlug) {
    return `/thiep/${parsed.accountHandle}/${parsed.shortSlug}`;
  }
  return `/${dbSlug}`;
}
