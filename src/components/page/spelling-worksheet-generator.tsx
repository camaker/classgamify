import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  buildSpellingWorksheet,
  SPELLING_WORKSHEET_MAX_WORDS,
  SPELLING_WORKSHEET_PRESETS,
  SPELLING_WORKSHEET_SAMPLE,
  SPELLING_WORKSHEET_SECTION_LABELS,
  SPELLING_WORKSHEET_SECTIONS,
  type SpellingWorksheetSection,
} from '@/pages/spelling-worksheet';
import { IconPrinter, IconRefresh } from '@tabler/icons-react';
import { useId, useMemo, useState } from 'react';

const PRINT_STYLES = `
@media print {
  body * { visibility: hidden !important; }
  [data-spelling-print], [data-spelling-print] * { visibility: visible !important; }
  [data-spelling-print] { position: absolute; inset: 0; width: 100%; background: white; color: black; border: 0 !important; padding: 0 !important; }
  [data-spelling-print] .ws-section { break-inside: avoid; page-break-inside: avoid; }
  [data-spelling-print] .ws-answer-key { break-before: page; page-break-before: always; }
  @page { margin: 12mm; }
}`;

const SECTION_DIRECTIONS: Record<SpellingWorksheetSection, string> = {
  'missing-letters': 'Write the missing letters to spell each word.',
  unscramble: 'Put the letters in order to spell a word from the list.',
  'line-match': 'Draw a line from each word to its match.',
  'write-three':
    'Look at the word, cover it, write it from memory, then check. Do it three times.',
};

/**
 * Printable spelling worksheet builder. The teacher pastes a word list (with
 * optional clues), picks the exercise types, and prints. Everything happens in
 * the browser; nothing is saved or sent.
 */
export function SpellingWorksheetGenerator() {
  const textId = useId();
  const titleId = useId();
  const presetId = useId();
  const [preset, setPreset] = useState('g2-igh');
  const [text, setText] = useState(SPELLING_WORKSHEET_SAMPLE);
  const [title, setTitle] = useState('Spelling words: the igh sound');
  const [seed, setSeed] = useState(20261216);
  const [answerKey, setAnswerKey] = useState(true);
  const [sections, setSections] = useState<SpellingWorksheetSection[]>([
    'missing-letters',
    'unscramble',
    'line-match',
  ]);

  const result = useMemo(
    () => buildSpellingWorksheet({ seed, text }),
    [seed, text]
  );
  const canPrint = result.status === 'ready' && sections.length > 0;

  const applyPreset = (id: string) => {
    setPreset(id);
    const match = SPELLING_WORKSHEET_PRESETS.find((item) => item.id === id);
    if (!match) return;
    setText(match.words);
    setTitle(match.title);
  };

  const toggleSection = (section: SpellingWorksheetSection) => {
    setSections((current) =>
      current.includes(section)
        ? current.filter((item) => item !== section)
        : SPELLING_WORKSHEET_SECTIONS.filter(
            (item) => item === section || current.includes(item)
          )
    );
  };

  return (
    <section
      aria-labelledby="spelling-worksheet-tool-heading"
      className="space-y-6"
      id="spelling-worksheet-tool"
    >
      <style>{PRINT_STYLES}</style>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        {/* The worksheet and its buttons share the first screen. */}
        <div
          className="flex max-h-[max(24rem,calc(100svh-var(--tool-top,12rem)))] min-w-0 flex-col gap-3 rounded-xl border bg-card p-3 shadow-sm md:p-4"
          data-first-screen-game
        >
          {result.status === 'invalid' ? (
            <div
              className="rounded-lg border border-warning/50 bg-warning/10 p-4 text-sm"
              role="status"
            >
              <p className="font-medium">Add a few more words.</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                {result.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          ) : sections.length === 0 ? (
            <p className="rounded-lg border p-4 text-sm" role="status">
              Choose at least one exercise to build the worksheet.
            </p>
          ) : (
            <div className="contents">
              <h3 className="font-semibold text-lg">Worksheet preview</h3>
              <div className="min-h-0 overflow-auto overscroll-contain rounded-lg border">
                <article
                  className="space-y-6 bg-background p-4 text-foreground sm:p-6 print:space-y-8"
                  data-spelling-print
                >
                  <header className="space-y-3 border-b pb-4">
                    <h4 className="text-2xl font-bold">
                      {title.trim() || 'Spelling worksheet'}
                    </h4>
                    <div className="flex flex-wrap gap-6 text-sm">
                      <span>Name: ______________________</span>
                      <span>Date: ____________</span>
                    </div>
                  </header>

                  {sections.map((section, sectionIndex) => (
                    <section className="ws-section space-y-3" key={section}>
                      <h5 className="font-semibold text-lg">
                        {sectionIndex + 1}.{' '}
                        {SPELLING_WORKSHEET_SECTION_LABELS[section]}
                      </h5>
                      <p className="text-sm text-muted-foreground">
                        {SECTION_DIRECTIONS[section]}
                      </p>
                      <WorksheetSection result={result} section={section} />
                    </section>
                  ))}

                  {answerKey ? (
                    <section className="ws-answer-key space-y-3 border-t pt-6">
                      <h5 className="font-semibold text-lg">Answer key</h5>
                      {result.answerKey
                        .filter((key) => sections.includes(key.section))
                        .map((key) => (
                          <div key={key.section} className="text-sm">
                            <p className="font-medium">
                              {SPELLING_WORKSHEET_SECTION_LABELS[key.section]}
                            </p>
                            <ol className="mt-1 grid list-decimal gap-x-8 pl-5 sm:grid-cols-2">
                              {key.answers.map((answer) => (
                                <li key={answer}>{answer}</li>
                              ))}
                            </ol>
                          </div>
                        ))}
                      {sections.includes('write-three') ? (
                        <p className="text-sm text-muted-foreground">
                          Look, cover, write: check each attempt against the
                          list.
                        </p>
                      ) : null}
                    </section>
                  ) : null}
                </article>
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              className={cn(buttonVariants(), 'w-full px-2')}
              disabled={!canPrint}
              type="button"
              onClick={() => window.print()}
            >
              <IconPrinter aria-hidden="true" className="size-4" />
              Print worksheet
            </button>
            <button
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'w-full bg-background px-2'
              )}
              type="button"
              onClick={() => setSeed((current) => current + 1)}
            >
              <IconRefresh aria-hidden="true" className="size-4" />
              Shuffle the order
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border bg-card p-4">
          <div>
            <h2
              id="spelling-worksheet-tool-heading"
              className="text-lg font-semibold"
            >
              Make a printable spelling worksheet
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Paste your spelling list, choose the exercises, then print. No
              account and no sign-up.
            </p>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor={presetId}>
              Grade and topic preset
            </label>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              id={presetId}
              value={preset}
              onChange={(event) => applyPreset(event.target.value)}
            >
              {SPELLING_WORKSHEET_PRESETS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.grade}: {item.label}
                </option>
              ))}
              <option value="custom">My own word list</option>
            </select>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor={titleId}>
              Worksheet title
            </label>
            <input
              className="h-10 rounded-md border bg-background px-3 text-sm"
              id={titleId}
              maxLength={60}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor={textId}>
              Spelling words
            </label>
            <textarea
              className="min-h-32 rounded-md border bg-background px-3 py-2 font-normal text-sm leading-6"
              id={textId}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setPreset('custom');
              }}
            />
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            One word per line, up to {SPELLING_WORKSHEET_MAX_WORDS}. Add a clue
            after a dash (night - the time when it is dark) to match words with
            meanings. Without clues, students match each word to its capital
            letter spelling.
          </p>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Exercises</legend>
            {SPELLING_WORKSHEET_SECTIONS.map((section) => (
              <label className="flex items-start gap-2 text-sm" key={section}>
                <input
                  checked={sections.includes(section)}
                  className="mt-0.5"
                  type="checkbox"
                  onChange={() => toggleSection(section)}
                />
                <span>{SPELLING_WORKSHEET_SECTION_LABELS[section]}</span>
              </label>
            ))}
          </fieldset>

          <label className="flex items-start gap-2 text-sm">
            <input
              checked={answerKey}
              className="mt-0.5"
              type="checkbox"
              onChange={(event) => setAnswerKey(event.target.checked)}
            />
            <span>Answer key on a separate page</span>
          </label>
          <p
            aria-live="polite"
            className="text-xs leading-5 text-muted-foreground"
          >
            {result.status === 'ready'
              ? `${result.entries.length} words, ${sections.length} exercise${sections.length === 1 ? '' : 's'}.`
              : ''}
          </p>
        </div>
      </div>
    </section>
  );
}

type ReadyWorksheet = Extract<
  ReturnType<typeof buildSpellingWorksheet>,
  { status: 'ready' }
>;

function WorksheetSection({
  result,
  section,
}: {
  result: ReadyWorksheet;
  section: SpellingWorksheetSection;
}) {
  if (section === 'missing-letters') {
    return (
      <ol className="grid list-decimal gap-x-10 gap-y-4 pl-6 sm:grid-cols-2">
        {result.missingLetters.map((pattern, index) => (
          <li key={`${pattern}-${index}`} className="font-mono text-lg">
            {pattern}
          </li>
        ))}
      </ol>
    );
  }

  if (section === 'unscramble') {
    return (
      <ol className="grid list-decimal gap-x-10 gap-y-4 pl-6 sm:grid-cols-2">
        {result.unscramble.map((letters, index) => (
          <li key={`${letters}-${index}`} className="text-lg">
            <span className="font-mono">{letters}</span>
            <span className="ml-3 inline-block w-32 border-b border-foreground/60 align-bottom" />
          </li>
        ))}
      </ol>
    );
  }

  if (section === 'line-match') {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)_4rem_minmax(0,1.6fr)] gap-y-3 text-base">
        {result.lineMatch.left.map((word, index) => (
          <div className="contents" key={word}>
            <span>
              {index + 1}. {word} <span aria-hidden="true">•</span>
            </span>
            <span />
            <span>
              <span aria-hidden="true">•</span>{' '}
              {String.fromCharCode(65 + index)}. {result.lineMatch.right[index]}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr>
          <th className="border p-2 text-left">Word</th>
          <th className="border p-2 text-left">Try 1</th>
          <th className="border p-2 text-left">Try 2</th>
          <th className="border p-2 text-left">Try 3</th>
        </tr>
      </thead>
      <tbody>
        {result.entries.map((entry) => (
          <tr key={entry.word}>
            <td className="border p-2 font-medium">{entry.word}</td>
            <td className="border p-2" />
            <td className="border p-2" />
            <td className="border p-2" />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
