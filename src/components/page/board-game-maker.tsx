import {
  BOARD_GAME_COLUMNS,
  BOARD_GAME_TITLE_MAX_LENGTH,
  buildBoardGame,
  type BoardGameColumnCount,
} from '@/pages/board-game-maker';
import { ShareLinkDialog } from '@/components/share/share-link-dialog';
import { buttonVariants } from '@/components/ui/button';
import { useSharedToolLink } from '@/hooks/use-shared-tool-link';
import {
  buildSharedToolUrl,
  readSharedToolOption,
} from '@/lib/shared-tool-link';
import { cn } from '@/lib/utils';
import {
  IconLayoutDashboard,
  IconPrinter,
  IconShare,
} from '@tabler/icons-react';
import { useEffect, useMemo, useState } from 'react';

const SAMPLE_SPACES = [
  'Say a word that starts with the letter B.',
  "Explain the word 'habitat'.",
  "Spell the word 'because'.",
  'Name three foods in English.',
  'Move back 1 space.',
  'Ask a classmate a yes/no question.',
  "Give a synonym for 'happy'.",
  "Say a sentence with 'because'.",
  'Roll again.',
  "Name two words that rhyme with 'cake'.",
  'Correct this sentence: She go to school.',
  'Move forward 2 spaces.',
].join('\n');

const PRINT_STYLES = `
@media print {
  body * { visibility: hidden !important; }
  [data-board-game-print], [data-board-game-print] * { visibility: visible !important; }
  [data-board-game-print] { position: absolute; inset: 0; width: 100%; background: white; }
  [data-board-game-print] .board-space { break-inside: avoid; page-break-inside: avoid; }
  @page { margin: 10mm; }
}`;

export function BoardGameMakerTool() {
  const [title, setTitle] = useState('Classroom review board');
  const [spacesText, setSpacesText] = useState(SAMPLE_SPACES);
  const [columns, setColumns] = useState<BoardGameColumnCount>(4);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const sharedLink = useSharedToolLink();

  useEffect(() => {
    if (sharedLink?.status !== 'ready') return;
    const { lines, settings } = sharedLink;

    setSpacesText(lines.join('\n'));
    setColumns(
      readSharedToolOption(settings, 'columns', BOARD_GAME_COLUMNS) ?? 4
    );
    setTitle(
      (settings.get('title') ?? '').slice(0, BOARD_GAME_TITLE_MAX_LENGTH)
    );
  }, [sharedLink]);

  const result = useMemo(
    () => buildBoardGame({ columns, spacesText, title }),
    [columns, spacesText, title]
  );

  const canPrint = result.status === 'ready';

  const openShare = () => {
    if (result.status !== 'ready') return;
    setShareUrl(
      buildSharedToolUrl({
        lines: result.spaces.map((space) => space.label),
        origin: window.location.origin,
        path: window.location.pathname,
        settings: { columns, title: result.title },
      })
    );
    setShareOpen(true);
  };

  return (
    <section aria-labelledby="board-maker-heading" className="space-y-6">
      <style>{PRINT_STYLES}</style>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="board-maker-heading" className="text-2xl font-semibold">
            Build a printable board game
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Put one prompt on each space. Print the board and play with one die
            and a counter per group.
          </p>
        </div>
        <IconLayoutDashboard
          aria-hidden="true"
          className="size-8 text-primary/70"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-4 rounded-lg border bg-card p-5">
          <label className="grid gap-2 text-sm font-medium">
            Board title
            <input
              className="h-10 rounded-md border bg-background px-3 font-normal text-sm"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Spaces, one prompt per line
            <textarea
              className="min-h-64 rounded-md border bg-background px-3 py-2 font-normal text-sm leading-6"
              value={spacesText}
              onChange={(event) => setSpacesText(event.target.value)}
            />
          </label>
          <p className="text-xs leading-5 text-muted-foreground">
            Six to 30 spaces. The first space is START and the last is FINISH.
            Use short prompts so they stay readable on the printed board.
          </p>
        </div>

        <div className="space-y-4 rounded-lg border bg-card p-5">
          <label className="grid gap-2 text-sm font-medium">
            Columns
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              value={columns}
              onChange={(event) =>
                setColumns(Number(event.target.value) as BoardGameColumnCount)
              }
            >
              {BOARD_GAME_COLUMNS.map((count) => (
                <option key={count} value={count}>
                  {count} columns
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-md border bg-muted/40 p-3 text-sm leading-6 text-muted-foreground">
            Roll one die, move that many spaces, and answer the prompt. The
            first player to FINISH wins.
          </div>

          <button
            className={cn(buttonVariants(), 'w-full')}
            disabled={!canPrint}
            type="button"
            onClick={() => window.print()}
          >
            <IconPrinter aria-hidden="true" className="size-4" />
            Print board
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
            Share this board
          </button>
          <p
            className="text-xs leading-5 text-muted-foreground"
            aria-live="polite"
          >
            {result.status === 'ready'
              ? `${result.spaces.length} spaces ready.`
              : ''}
          </p>
        </div>
      </div>

      {result.status === 'invalid' ? (
        <div
          className="rounded-lg border border-warning/50 bg-warning/10 p-4 text-sm"
          role="status"
        >
          <p className="font-medium">Add a few more spaces.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            {result.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xl font-semibold">Printable board</h3>
            <p className="text-sm text-muted-foreground">
              Print one copy per group. A4 or Letter works.
            </p>
          </div>
          <div
            className="rounded-xl border bg-background p-4"
            data-board-game-print
          >
            <header className="border-b pb-3">
              <h4 className="font-bold text-xl">{result.title}</h4>
              <p className="mt-1 text-muted-foreground text-sm">
                Roll one die, move, and answer the prompt on your space.
              </p>
            </header>
            <div
              className="mt-4 grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${result.columns}, minmax(0, 1fr))`,
              }}
            >
              {result.spaces.map((space) => (
                <div
                  className={cn(
                    'board-space flex min-h-28 flex-col gap-2 rounded-lg border bg-card p-3',
                    space.kind === 'start' && 'border-success/60 bg-success/5',
                    space.kind === 'finish' && 'border-warning/60 bg-warning/5'
                  )}
                  key={space.index}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-muted-foreground text-xs">
                      {space.index}
                    </span>
                    {space.kind !== 'space' ? (
                      <span className="font-bold text-[10px] uppercase tracking-wide">
                        {space.kind}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm leading-5">{space.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <ShareLinkDialog
        description="Anyone with the link opens the same title, prompts, and columns, ready to print. No account needed."
        kind="board"
        notice="The title and prompts travel inside the link, so leave student names out of them."
        onOpenChange={setShareOpen}
        open={shareOpen}
        title="Share this board game"
        url={shareUrl}
      />
    </section>
  );
}
