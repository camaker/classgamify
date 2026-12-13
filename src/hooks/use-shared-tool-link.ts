import {
  parseSharedToolHash,
  type SharedToolLink,
} from '@/lib/shared-tool-link';
import { useEffect, useState } from 'react';

/** Undefined until the browser has read the part of the link after `#`. */
export function useSharedToolLink() {
  const [link, setLink] = useState<SharedToolLink>();

  useEffect(() => {
    const readLink = () => setLink(parseSharedToolHash(window.location.hash));
    readLink();
    window.addEventListener('hashchange', readLink);
    return () => window.removeEventListener('hashchange', readLink);
  }, []);

  return link;
}
