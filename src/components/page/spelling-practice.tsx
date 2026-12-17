import { ShareLinkDialog } from '@/components/share/share-link-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useSharedToolLink } from '@/hooks/use-shared-tool-link';
import { buildSharedToolUrl } from '@/lib/shared-tool-link';
import { cn } from '@/lib/utils';
import {
  buildSpellingHint,
  countCorrectSpellings,
  isSpellingCorrect,
  parseSpellingWords,
  SPELLING_MAX_WORDS,
  SPELLING_SAMPLE_WORDS,
  shuffleWords,
} from '@/pages/spelling-practice';
import {
  IconCheck,
  IconPencil,
  IconRefresh,
  IconShare,
  IconVolume,
  IconX,
} from '@tabler/icons-react';
import { useEffect, useId, useState } from 'react';

/**
 * Working spelling drill for the spelling generator guide. The teacher pastes
 * a word list, students type each word from its hint, and answers are checked
 * in the browser. Nothing is saved; saving as a scored assignment is the
 * teacher-account flow linked from the page. Students who open a shared link
 * get the practice without the word list, which would show every answer.
 */
export function SpellingPractice({ shared = false }: { shared?: boolean }) {
  const textId = useId();
  const [text, setText] = useState(SPELLING_SAMPLE_WORDS.join('\n'));
  const [words, setWords] = useState<string[]>(SPELLING_SAMPLE_WORDS);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [editorHidden, setEditorHidden] = useState(shared);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const sharedLink = useSharedToolLink();

  useEffect(() => {
    if (!sharedLink) return;
    if (sharedLink.status !== 'ready') {
      setEditorHidden(false);
      return;
    }
    const sharedWords = parseSpellingWords(sharedLink.lines.join('\n'));
    setText(sharedWords.join('\n'));
    setWords(sharedWords);
    setAnswers({});
    setChecked(false);
  }, [sharedLink]);

  useEffect(() => {
    setSpeechSupported(
      'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined'
    );
  }, []);

  function reset(nextWords: string[]) {
    setWords(nextWords);
    setAnswers({});
    setChecked(false);
  }

  function speak(word: string) {
    if (!speechSupported) return;
    const utterance = new SpeechSynthesisUtterance(word);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function openShare() {
    const nextWords = parseSpellingWords(text);
    // The link carries the list in the box, so the practice below matches it.
    reset(nextWords);
    setShareUrl(
      buildSharedToolUrl({
        lines: nextWords,
        origin: window.location.origin,
        path: window.location.pathname,
      })
    );
    setShareOpen(true);
  }

  const parsedCount = parseSpellingWords(text).length;
  const correct = countCorrectSpellings(words, answers);

  return (
    <div
      className="grid scroll-mt-24 gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start"
      id="spelling-practice"
    >
      {shared && !sharedLink ? (
        // Not the example words: a student could start typing into them.
        <p className="min-h-40 rounded-xl border bg-card p-4 text-muted-foreground text-sm">
          Opening the list...
        </p>
      ) : words.length === 0 ? (
        <p className="rounded-xl border bg-card p-4 text-muted-foreground text-sm">
          Add at least one word to start.
        </p>
      ) : (
        // Words and buttons share the first screen; a long list scrolls inside.
        <form
          className="flex max-h-[max(24rem,calc(100svh-var(--tool-top,12rem)))] min-w-0 flex-col gap-3 rounded-xl border bg-card p-3 shadow-sm md:p-4"
          data-first-screen-game
          onSubmit={(event) => {
            event.preventDefault();
            setChecked(true);
          }}
        >
          <ol className="grid min-h-0 grid-cols-2 gap-2 overflow-y-auto overscroll-contain md:gap-3">
            {words.map((word, index) => {
              const answer = answers[word] ?? '';
              const isCorrect = isSpellingCorrect(word, answer);

              return (
                <li
                  className={cn(
                    'grid content-start gap-1 rounded-lg border bg-background p-2 md:gap-2 md:p-3',
                    checked &&
                      (isCorrect ? 'border-primary' : 'border-destructive')
                  )}
                  key={word}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 break-all font-mono text-sm tracking-wider md:text-base md:tracking-widest">
                      {buildSpellingHint(word)}
                    </span>
                    {speechSupported ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Hear word ${index + 1}`}
                        onClick={() => speak(word)}
                      >
                        <IconVolume className="size-4" aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>
                  <Input
                    aria-label={`Spell word ${index + 1}`}
                    autoCapitalize="none"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    value={answer}
                    onChange={(event) => {
                      setChecked(false);
                      setAnswers((current) => ({
                        ...current,
                        [word]: event.target.value,
                      }));
                    }}
                  />
                  {checked ? (
                    <p
                      className={cn(
                        'flex items-center gap-1.5 text-sm',
                        isCorrect ? 'text-primary' : 'text-destructive'
                      )}
                    >
                      {isCorrect ? (
                        <IconCheck className="size-4" aria-hidden="true" />
                      ) : (
                        <IconX className="size-4" aria-hidden="true" />
                      )}
                      {isCorrect ? 'Correct' : `Answer: ${word}`}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit">Check answers</Button>
            <Button type="button" variant="ghost" onClick={() => reset(words)}>
              Start over
            </Button>
            {checked ? (
              <output className="font-semibold text-sm">
                {correct} of {words.length} correct
              </output>
            ) : null}
          </div>
        </form>
      )}

      {editorHidden ? (
        <Button
          type="button"
          variant="ghost"
          className="w-fit"
          onClick={() => setEditorHidden(false)}
        >
          <IconPencil className="size-4" aria-hidden="true" />
          Show and change the word list
        </Button>
      ) : (
        <div className="grid gap-2 rounded-xl border bg-card p-4">
          <label className="font-semibold text-sm" htmlFor={textId}>
            Your word list (one word per line, up to {SPELLING_MAX_WORDS})
          </label>
          <Textarea
            id={textId}
            rows={5}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              disabled={parsedCount === 0}
              onClick={() => reset(parseSpellingWords(text))}
            >
              Make spelling practice
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={words.length < 2}
              onClick={() => reset(shuffleWords(words))}
            >
              <IconRefresh className="size-4" aria-hidden="true" />
              Shuffle
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={parsedCount === 0}
              onClick={openShare}
            >
              <IconShare className="size-4" aria-hidden="true" />
              Send to students
            </Button>
          </div>
        </div>
      )}

      <ShareLinkDialog
        description="Students open the link and spell your words right away. The word list stays hidden. No account needed, and no scores are collected."
        kind="spelling"
        notice="The words travel inside the link, so leave student names out of them."
        onOpenChange={setShareOpen}
        open={shareOpen}
        title="Send this spelling practice"
        url={shareUrl}
      />
    </div>
  );
}
