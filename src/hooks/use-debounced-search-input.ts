import { useCallback, useEffect, useRef, useState } from 'react';

const SEARCH_COMMIT_DELAY_MS = 250;

/**
 * Keeps a search box responsive when its value lives in the URL.
 *
 * Typing updates local state only; the URL (and with it the list query and
 * every card) updates once the teacher pauses. Values that change outside the
 * input, such as "clear filters" or back/forward, replace the text.
 */
export function useDebouncedSearchInput({
  normalize,
  onCommit,
  value,
}: {
  /** Same normalization the URL applies; pass a module-level function. */
  normalize: (value: string) => string | undefined;
  onCommit: (value: string) => void;
  value: string;
}) {
  const [text, setText] = useState(value);
  const committedRef = useRef(value);
  const timerRef = useRef<number | undefined>(undefined);
  const onCommitRef = useRef(onCommit);

  useEffect(() => {
    onCommitRef.current = onCommit;
  });

  useEffect(() => {
    // Our own commit coming back through the URL: newer typing stays.
    if (normalize(value) === normalize(committedRef.current)) return;
    window.clearTimeout(timerRef.current);
    committedRef.current = value;
    setText(value);
  }, [normalize, value]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const commit = useCallback((nextValue: string) => {
    window.clearTimeout(timerRef.current);
    committedRef.current = nextValue;
    onCommitRef.current(nextValue);
  }, []);

  const change = useCallback(
    (nextValue: string) => {
      setText(nextValue);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(
        () => commit(nextValue),
        SEARCH_COMMIT_DELAY_MS
      );
    },
    [commit]
  );

  /** Empties the box and drops text that is still waiting to be committed. */
  const reset = useCallback(() => {
    window.clearTimeout(timerRef.current);
    committedRef.current = '';
    setText('');
  }, []);

  return { change, reset, text };
}
