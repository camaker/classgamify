import Container from '@/components/layout/container';
import { BingoCardGenerator } from '@/components/page/bingo-card-generator';
import {
  GuideFaqSection,
  GuideStepCard,
  RelatedGuides,
} from '@/components/page/guide-sections';
import { SharedToolBanner } from '@/components/share/shared-tool-banner';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { getLocale } from '@/lib/locale';
import { seo } from '@/lib/seo';
import { isSharedByFriend, keepSourceSearch } from '@/lib/share-link';
import {
  breadcrumbJsonLd,
  faqPageJsonLd,
  graphJsonLd,
  jsonLdScript,
} from '@/lib/structured-data';
import { cn } from '@/lib/utils';
import { BINGO_GENERATOR_FAQS } from '@/pages/guide-faq-content';
import {
  IconArrowRight,
  IconLayoutGrid,
  IconPrinter,
} from '@tabler/icons-react';
import { createFileRoute, notFound } from '@tanstack/react-router';

const path = '/bingo-game-generator';
const title = 'Bingo Game Generator: Free Printable Cards for Class';
const description =
  'Make printable bingo cards from your own word list. Choose a 3x3, 4x4, or 5x5 grid, generate up to 8 shuffled cards, and print them for class. No account needed.';

export const Route = createFileRoute('/bingo-game-generator')({
  validateSearch: (search): { utm_source?: string } => ({
    utm_source: keepSourceSearch(search.utm_source),
  }),
  loader: () => {
    if (getLocale() !== 'en') throw notFound();
    return null;
  },
  head: () => ({
    ...seo(path, {
      title,
      description,
      alternateLocales: ['en'],
      canonicalLocale: 'en',
      robots: getLocale() === 'en' ? undefined : 'noindex,follow',
    }),
    scripts: [
      jsonLdScript(
        graphJsonLd([
          breadcrumbJsonLd([
            { name: 'Activity templates', path: '/templates' },
            { name: 'Bingo game generator', path },
          ]),
          faqPageJsonLd({ faqs: BINGO_GENERATOR_FAQS, path }),
        ])
      ),
    ],
  }),
  component: BingoGameGeneratorPage,
});

function BingoGameGeneratorPage() {
  const shared = isSharedByFriend(Route.useSearch().utm_source);

  return (
    <Container className="px-4 py-4 md:py-6">
      <div className="mx-auto max-w-6xl space-y-16 pb-16">
        {/* First screen: heading and the working tool. */}
        <div
          className={cn(
            'space-y-3',
            shared ? '[--tool-top:19rem]' : '[--tool-top:12.5rem]'
          )}
        >
          {shared ? (
            <SharedToolBanner
              action={
                <button
                  className={buttonVariants({ size: 'lg' })}
                  type="button"
                  onClick={() => window.print()}
                >
                  <IconPrinter aria-hidden="true" className="size-4" />
                  Print
                </button>
              }
              description={(count) =>
                `${count} words. Grid and cards are already set.`
              }
              kind="bingo"
              title="Bingo cards, ready to print"
            />
          ) : null}
          <nav
            aria-label="Breadcrumb"
            className="text-muted-foreground text-sm"
          >
            <a
              className="hover:text-foreground hover:underline"
              href="/templates"
            >
              Activity templates
            </a>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span className="text-foreground">Bingo game generator</span>
          </nav>
          <h1 className="text-balance font-bold text-2xl leading-tight tracking-tight md:text-4xl">
            Bingo game generator for your word list
          </h1>
          <BingoCardGenerator />
        </div>

        <section className="space-y-8 border-b pb-14">
          <div className="space-y-4">
            <Badge variant="outline" className="rounded-md border-primary/30">
              <IconLayoutGrid className="size-3.5" />
              Free printable tool, no account needed
            </Badge>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              Paste your words, choose a grid, and print a set of shuffled bingo
              cards. Each card uses the same list in a different order, so a
              class can play from one word bank. Nothing is saved.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              className={cn(buttonVariants({ size: 'lg' }), 'w-fit rounded-lg')}
              href="/create?source=templates&template=quiz"
            >
              Turn the words into a quiz
              <IconArrowRight className="size-4" />
            </a>
            <a
              className={cn(
                buttonVariants({ size: 'lg', variant: 'outline' }),
                'w-fit rounded-lg bg-background'
              )}
              href="/teachers"
            >
              See how teachers use ClassGamify
            </a>
          </div>
        </section>

        <section aria-labelledby="bingo-steps-heading" className="space-y-7">
          <div className="max-w-3xl space-y-3">
            <h2 id="bingo-steps-heading" className="text-3xl font-semibold">
              From a word list to a classroom bingo round
            </h2>
            <p className="leading-7 text-muted-foreground">
              The printed cards are a quick no-device activity. If you want
              scores or a student link, the same word list can become an online
              assignment.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <GuideStepCard
              number="01"
              title="Paste the words"
              detail="Use one word or short phrase per line. Add a few extra words so each card gets a different mix."
            />
            <GuideStepCard
              number="02"
              title="Choose a grid and print"
              detail="A 5x5 card with a free space works for most classes. Print one card per student or pair, then cut the pages apart."
            />
            <GuideStepCard
              number="03"
              title="Call the clues"
              detail="Read a definition, translation, or spelling clue aloud. Students cover the matching word and call bingo when a row is full."
            />
          </div>
        </section>

        <section className="grid gap-4 rounded-xl border bg-muted/30 p-6 md:p-8">
          <h2 className="text-2xl font-semibold">
            Ways to use bingo cards in class
          </h2>
          <p className="max-w-3xl leading-7 text-muted-foreground">
            Use bingo for vocabulary review, listening practice, or a
            five-minute filler. Read the clue instead of the word so students
            have to recall the meaning. For a quiet round, show the clue on the
            board and let students mark their cards independently.
          </p>
          <p className="max-w-3xl leading-7 text-muted-foreground">
            To keep the same content in the ClassGamify loop, put the word list
            into the{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/classroom-quiz-game"
            >
              quiz template
            </a>{' '}
            for individual answers, the{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/templates/open-box"
            >
              open the box template
            </a>{' '}
            for whole-class turns, or the{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/classroom-matching-game"
            >
              matching pairs template
            </a>{' '}
            for a quick recall game. You can also print a{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/worksheets"
            >
              worksheet version
            </a>{' '}
            or read more on the{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/teachers"
            >
              teachers page
            </a>
            .
          </p>
        </section>

        <GuideFaqSection faqs={BINGO_GENERATOR_FAQS} headingId="bingo-faq" />

        <RelatedGuides
          links={[
            {
              href: '/board-game-maker',
              label: 'Board game maker',
              detail: 'Print a game board for the same word list.',
            },
            {
              href: '/spelling-game-generator',
              label: 'Spelling game generator',
              detail: 'Turn the same word list into spelling practice.',
            },
            {
              href: '/worksheets',
              label: 'Printable worksheets',
              detail: 'Make a worksheet for students who work on paper.',
            },
            {
              href: '/classroom-quiz-game',
              label: 'Classroom quiz game',
              detail: 'Turn review questions into a scored student link.',
            },
          ]}
        />
      </div>
    </Container>
  );
}
