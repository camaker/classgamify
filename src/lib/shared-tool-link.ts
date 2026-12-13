/**
 * Links for the free printable tools. The content sits after `#`, so it opens
 * the same list without an account and browsers do not send it to the server.
 */
export type SharedToolContent = {
  /** Words or prompts, one per entry. */
  lines: string[];
  /** Tool settings. Each tool checks them before use. */
  settings: URLSearchParams;
};

export type SharedToolLink =
  | { status: 'empty' | 'incomplete' }
  | ({ status: 'ready' } & SharedToolContent);

const COUNT_KEY = 'count';
const LINES_KEY = 'list';

export function buildSharedToolUrl({
  lines,
  origin,
  path,
  settings = {},
}: {
  lines: readonly string[];
  origin: string;
  path: string;
  settings?: Record<string, number | string>;
}) {
  const params = new URLSearchParams();
  // The count goes first and the list last: a chat app that cuts a long link
  // leaves a list that no longer matches its count.
  params.set(COUNT_KEY, String(lines.length));
  for (const [key, value] of Object.entries(settings)) {
    params.set(key, String(value));
  }
  params.set(LINES_KEY, `${lines.join('\n')}\n`);
  return `${origin}${path}#${params.toString()}`;
}

export function parseSharedToolHash(hash: string): SharedToolLink {
  const settings = new URLSearchParams(hash.replace(/^#/, ''));
  if (!settings.has(COUNT_KEY) && !settings.has(LINES_KEY)) {
    return { status: 'empty' };
  }

  // Every line ends with a break, so text after the last one is either a cut
  // line or punctuation the chat app added to the link.
  const parts = (settings.get(LINES_KEY) ?? '').split('\n');
  parts.pop();
  const lines = parts.map((line) => line.trim()).filter(Boolean);
  const count = Number(settings.get(COUNT_KEY));
  if (lines.length === 0 || lines.length !== count) {
    return { status: 'incomplete' };
  }

  return { lines, settings, status: 'ready' };
}

/** Returns the option that matches a numeric setting, if it is a valid one. */
export function readSharedToolOption<T extends number>(
  settings: URLSearchParams,
  key: string,
  options: readonly T[]
): T | undefined {
  const value = Number(settings.get(key));
  return options.find((option) => option === value);
}
