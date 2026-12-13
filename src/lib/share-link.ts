const SHARE_LINK_SOURCE = 'friend';
const SHARE_LINK_MEDIUMS = ['copy', 'app', 'qr'] as const;
type ShareLinkMedium = (typeof SHARE_LINK_MEDIUMS)[number];

/**
 * Marks a link as sent by a person and says how. The tags go last, so a chat
 * app that cuts a long link loses the tags before it loses the content.
 */
export function buildShareLink(url: string, medium: ShareLinkMedium) {
  const link = new URL(url);
  link.searchParams.delete('utm_source');
  link.searchParams.delete('utm_medium');
  link.searchParams.append('utm_source', SHARE_LINK_SOURCE);
  link.searchParams.append('utm_medium', medium);
  return link.toString();
}

/**
 * For a route's `validateSearch`. The router redirects away from any search
 * value a validator turns into undefined, so every source passes unchanged:
 * changing one would erase where the visit came from.
 */
export function keepSourceSearch(value: unknown) {
  return value as string | undefined;
}

export function isSharedByFriend(source: string | undefined) {
  return source === SHARE_LINK_SOURCE;
}

export function getShareLinkMedium(search: string): ShareLinkMedium | 'other' {
  const medium = new URLSearchParams(search).get('utm_medium');
  return SHARE_LINK_MEDIUMS.find((item) => item === medium) ?? 'other';
}
