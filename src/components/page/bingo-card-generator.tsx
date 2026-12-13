import {
  BINGO_CARD_COUNTS,
  BINGO_GRID_SIZES,
  buildBingoCards,
  type BingoCardCount,
  type BingoGridSize,
} from '@/pages/bingo-card-generator';
import { ShareLinkDialog } from '@/components/share/share-link-dialog';
import { buttonVariants } from '@/components/ui/button';
import { useSharedToolLink } from '@/hooks/use-shared-tool-link';
import {
  buildSharedToolUrl,
  readSharedToolOption,
} from '@/lib/shared-tool-link';
import { cn } from '@/lib/utils';
import {
  IconLayoutGrid,
  IconPrinter,
  IconRefresh,
  IconShare,
} from '@tabler/icons-react';
import { useEffect, useMemo, useState } from 'react';

const SAMPLE_WORDS = [
  'apple',
  'bread',
  'milk',
  'rice',
  'water',
  'egg',
  'cheese',
  'banana',
  'orange',
  'carrot',
  'potato',
  'tomato',
  'soup',
  'salad',
  'cake',
  'juice',
  'tea',
  'coffee',
  'fish',
  'chicken',
  'butter',
  'sugar',
  'salt',
  'pepper',
].join('\n');

const PRINT_STYLES = `
@media print {
  body * { visibility: hidden !important; }
  [data-bingo-print], [data-bingo-print] * { visibility: visible !important; }
  [data-bingo-print] { position: absolute; inset: 0; width: 100%; background: white; }
  [data-bingo-print] .bingo-card { break-inside: avoid; page-break-inside: avoid; }
  @page { margin: 10mm; }
}`;

export function BingoCardGenerator() {
  const [wordsText, setWordsText] = useState(SAMPLE_WORDS);
  const [gridSize, setGridSize] = useState<BingoGridSize>(5);
  const [cardCount, setCardCount] = useState<BingoCardCount>(4);
  const [freeSpace, setFreeSpace] = useState(true);
  const [seed, setSeed] = useState(20261208);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const sharedLink = useSharedToolLink();

  useEffect(() => {
    if (sharedLink?.status !== 'ready') return;
    const { lines, settings } = sharedLink;
    const sharedSeed = Number(settings.get('seed'));

    setWordsText(lines.join('\n'));
    setGridSize(readSharedToolOption(settings, 'grid', BINGO_GRID_SIZES) ?? 5);
    setCardCount(
      readSharedToolOption(settings, 'cards', BINGO_CARD_COUNTS) ?? 4
    );
    setFreeSpace(settings.get('free') !== '0');
    if (Number.isSafeInteger(sharedSeed) && sharedSeed > 0) setSeed(sharedSeed);
  }, [sharedLink]);

  const result = useMemo(
    () =>
      buildBingoCards({
        cardCount,
        freeSpace,
        gridSize,
        seed,
        wordsText,
      }),
    [cardCount, freeSpace, gridSize, seed, wordsText]
  );

  const canPrint = result.status === 'ready';

  const openShare = () => {
    setShareUrl(
      buildSharedToolUrl({
        lines: result.words,
        origin: window.location.origin,
        path: window.location.pathname,
        settings: {
          grid: gridSize,
          cards: cardCount,
          free: freeSpace ? 1 : 0,
          seed,
        },
      })
    );
    setShareOpen(true);
  };

  return (
    <section aria-labelledby="bingo-generator-heading" className="space-y-6">
      <style>{PRINT_STYLES}</style>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="bingo-generator-heading" className="text-2xl font-semibold">
            Make printable bingo cards
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Paste one word or short phrase per line, choose a grid, then print
            the cards for your class.
          </p>
        </div>
        <IconLayoutGrid aria-hidden="true" className="size-8 text-primary/70" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-4 rounded-lg border bg-card p-5">
          <label className="grid gap-2 text-sm font-medium">
            Word list
            <textarea
              className="min-h-52 rounded-md border bg-background px-3 py-2 font-normal text-sm leading-6"
              value={wordsText}
              onChange={(event) => setWordsText(event.target.value)}
            />
          </label>
          <p className="text-xs leading-5 text-muted-foreground">
            Separate words with a line break, comma, or semicolon. Repeats are
            removed automatically. Keep each entry short enough to fit a square.
          </p>
        </div>

        <div className="space-y-4 rounded-lg border bg-card p-5">
          <label className="grid gap-2 text-sm font-medium">
            Grid
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              value={gridSize}
              onChange={(event) =>
                setGridSize(Number(event.target.value) as BingoGridSize)
              }
            >
              {BINGO_GRID_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}x{size}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm font-medium">
            Cards
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              value={cardCount}
              onChange={(event) =>
                setCardCount(Number(event.target.value) as BingoCardCount)
              }
            >
              {BINGO_CARD_COUNTS.map((count) => (
                <option key={count} value={count}>
                  {count} cards
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-start gap-2 text-sm">
            <input
              checked={freeSpace && gridSize % 2 === 1}
              className="mt-0.5"
              disabled={gridSize % 2 === 0}
              type="checkbox"
              onChange={(event) => setFreeSpace(event.target.checked)}
            />
            <span>
              Free space in the middle
              {gridSize % 2 === 0 ? ' (odd grids only)' : ''}
            </span>
          </label>

          <div className="flex flex-col gap-2 pt-1">
            <button
              className={cn(buttonVariants(), 'w-full')}
              type="button"
              onClick={() => setSeed((current) => current + 1)}
            >
              <IconRefresh aria-hidden="true" className="size-4" />
              Shuffle cards
            </button>
            <button
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'w-full bg-background'
              )}
              disabled={!canPrint}
              type="button"
              onClick={() => window.print()}
            >
              <IconPrinter aria-hidden="true" className="size-4" />
              Print cards
            </button>
            <button
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'w-full bg-background'
              )}
              disabled={!canPrint}
              type="button"
              onClick={openShare}
            >
              <IconShare aria-hidden="true" className="size-4" />
              Share these cards
            </button>
          </div>
          <p
            className="text-xs leading-5 text-muted-foreground"
            aria-live="polite"
          >
            {result.status === 'ready'
              ? `${result.cards.length} cards ready from ${result.words.length} words.`
              : ''}
          </p>
        </div>
      </div>

      {result.status === 'invalid' ? (
        <div
          className="rounded-lg border border-warning/50 bg-warning/10 p-4 text-sm"
          role="status"
        >
          <p className="font-medium">Add a little more to the word list.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            {result.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xl font-semibold">Printable cards</h3>
            <p className="text-sm text-muted-foreground">
              Print and cut, or keep the page whole for one pair of students.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2" data-bingo-print>
            {result.cards.map((card, cardIndex) => (
              <article
                key={card.id}
                className="bingo-card rounded-lg border bg-background p-4"
              >
                <header className="flex items-center justify-between gap-3">
                  <h4 className="font-bold text-lg">Bingo</h4>
                  <span className="text-muted-foreground text-xs">
                    Card {cardIndex + 1}
                  </span>
                </header>
                <div
                  className="mt-3 grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${result.gridSize}, minmax(0, 1fr))`,
                  }}
                >
                  {card.cells.map((cell, cellIndex) => (
                    <div
                      className={cn(
                        'flex aspect-square items-center justify-center rounded border bg-card px-1 text-center font-medium text-xs leading-4',
                        cell === 'FREE' &&
                          'bg-primary/10 font-bold text-primary'
                      )}
                      key={`${card.id}-${cellIndex}`}
                    >
                      {cell}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
      <ShareLinkDialog
        description="Anyone with the link opens the same words, grid, and cards, ready to print. No account needed."
        kind="bingo"
        notice="The words travel inside the link, so leave student names out of them."
        onOpenChange={setShareOpen}
        open={shareOpen}
        title="Share these bingo cards"
        url={shareUrl}
      />
    </section>
  );
}
