import { getLocale } from '@/lib/locale';

/** The printable tools have English pages only, so the block is English only. */
export function PrintableToolLinks() {
  if (getLocale() !== 'en') return null;

  return (
    <section aria-labelledby="printable-tools-heading" className="space-y-3">
      <h2 id="printable-tools-heading" className="text-2xl font-semibold">
        Printable classroom tools
      </h2>
      <ul className="flex flex-col gap-2 sm:flex-row sm:gap-6">
        <li>
          <a
            href="/bingo-game-generator"
            className="text-primary underline-offset-4 hover:underline"
          >
            bingo game generator
          </a>
        </li>
        <li>
          <a
            href="/board-game-maker"
            className="text-primary underline-offset-4 hover:underline"
          >
            board game maker
          </a>
        </li>
      </ul>
    </section>
  );
}
