import Container from '@/components/layout/container';
import {
  GuideFaqSection,
  GuideStepCard,
  RelatedGuides,
} from '@/components/page/guide-sections';
import { SpellingWorksheetGenerator } from '@/components/page/spelling-worksheet-generator';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { getLocale } from '@/lib/locale';
import { Routes } from '@/lib/routes';
import { seo } from '@/lib/seo';
import {
  breadcrumbJsonLd,
  faqPageJsonLd,
  graphJsonLd,
  jsonLdScript,
} from '@/lib/structured-data';
import { cn } from '@/lib/utils';
import { SPELLING_WORKSHEET_FAQS } from '@/pages/guide-faq-content';
import {
  parseSpellingWorksheetList,
  SPELLING_WORKSHEET_PRESETS,
} from '@/pages/spelling-worksheet';
import { IconArrowRight, IconFileText } from '@tabler/icons-react';
import { createFileRoute, notFound } from '@tanstack/react-router';

const path = '/spelling-worksheet-generator';
const title = 'Spelling Worksheet Generator: Free Printable Word Practice';
const description =
  'Free spelling worksheet generator for teachers. Paste a word list and print missing letter, unscramble, and matching exercises with an answer key. No sign-up.';

const linkClass = 'font-medium text-primary underline-offset-4 hover:underline';

export const Route = createFileRoute('/spelling-worksheet-generator')({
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
            { name: 'Activity templates', path: Routes.Templates },
            { name: 'Spelling worksheet generator', path },
          ]),
          faqPageJsonLd({ faqs: SPELLING_WORKSHEET_FAQS, path }),
        ])
      ),
    ],
  }),
  component: SpellingWorksheetGeneratorPage,
});

function SpellingWorksheetGeneratorPage() {
  return (
    <Container className="px-4 py-4 md:py-6">
      <div className="mx-auto max-w-6xl space-y-16 pb-16">
        {/* First screen: heading and the working tool. */}
        <div className="space-y-3 [--tool-top:12.5rem]">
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
            <span className="text-foreground">
              Spelling worksheet generator
            </span>
          </nav>
          <h1 className="text-balance font-bold text-2xl leading-tight tracking-tight md:text-4xl">
            Spelling worksheet generator for your weekly word list
          </h1>
          <SpellingWorksheetGenerator />
        </div>

        <section className="space-y-8 border-b pb-14">
          <div className="space-y-4">
            <Badge variant="outline" className="rounded-md border-primary/30">
              <IconFileText className="size-3.5" />
              Free and printable, no account needed
            </Badge>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              This free spelling worksheet generator turns the words you are
              teaching this week into a printable page: fill in the missing
              letters, unscramble the letters, and draw a line to match. The
              answer key prints on its own page, and nothing you paste is saved.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="spelling-worksheet-lists-heading"
          className="space-y-7"
        >
          <div className="max-w-3xl space-y-3">
            <h2
              id="spelling-worksheet-lists-heading"
              className="text-3xl font-semibold"
            >
              Example spelling word lists by grade
            </h2>
            <p className="leading-7 text-muted-foreground">
              Each list below is a preset in the spelling worksheet generator
              above. Pick it from the grade and topic menu to print it as it is,
              or load it and swap in the words your class is learning.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SPELLING_WORKSHEET_PRESETS.map((preset) => (
              <div className="space-y-2 rounded-xl border p-5" key={preset.id}>
                <p className="text-muted-foreground text-sm">{preset.grade}</p>
                <h3 className="font-semibold text-lg">{preset.label}</h3>
                <p className="leading-7 text-muted-foreground">
                  {parseSpellingWorksheetList(preset.words)
                    .map((entry) => entry.word)
                    .join(', ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="spelling-worksheet-steps-heading"
          className="space-y-7"
        >
          <div className="max-w-3xl space-y-3">
            <h2
              id="spelling-worksheet-steps-heading"
              className="text-3xl font-semibold"
            >
              From a word list to a printed page in three steps
            </h2>
            <p className="leading-7 text-muted-foreground">
              Every exercise comes from the same list, so students meet each
              word several times in different ways before the test.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <GuideStepCard
              number="01"
              title="Paste this week's words"
              detail="One word per line. Add a short clue after a dash if you want a meaning match, or leave the clues out for younger students."
            />
            <GuideStepCard
              number="02"
              title="Pick the exercises"
              detail="Missing letters targets the tricky vowels, unscramble checks letter order, matching links the word to its meaning, and look-cover-write builds recall."
            />
            <GuideStepCard
              number="03"
              title="Print, then shuffle for a second version"
              detail="Print the page and the answer key. Shuffle the order to make a different version for a partner check or a retest."
            />
          </div>
        </section>

        <section className="grid gap-6 rounded-xl border bg-muted/30 p-6 md:p-8">
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold">
              Spelling worksheets and spelling games do different jobs
            </h2>
            <p className="max-w-3xl leading-7 text-muted-foreground">
              A printed worksheet is quiet, works without devices, and leaves a
              record you can mark and send home. It suits homework, early
              finishers, and the day before a spelling test. A spelling game
              checks each answer straight away and keeps students typing, so it
              fits whole-class practice on screens. If you want both from one
              list, paste the same words into the{' '}
              <a className={linkClass} href="/spelling-game-generator">
                spelling game generator
              </a>{' '}
              for in-class practice and print this page for homework.
            </p>
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold">
              How long a spelling list should be
            </h2>
            <p className="max-w-3xl leading-7 text-muted-foreground">
              Eight to twelve words is a good weekly list for most classes.
              Kindergarten and grade 1 students, or new English learners, do
              better with five to eight short words. Longer lists make the
              matching section crowded and turn practice into copying, so split
              a long unit into two worksheets instead.
            </p>
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold">
              Group words by spelling pattern
            </h2>
            <p className="max-w-3xl leading-7 text-muted-foreground">
              Lists work best when the words share a pattern: igh as in night
              and bright, silent letters as in knee and write, doubled
              consonants as in rabbit and summer, or a suffix rule such as hope
              and hoping. The missing letter exercise blanks the vowels, so a
              pattern list makes students notice the part of the word that stays
              the same. Keep one or two high-frequency words such as because or
              friend in the list if your class still mixes them up.
            </p>
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold">
              Turn the same words into an online activity
            </h2>
            <p className="max-w-3xl leading-7 text-muted-foreground">
              When you want scores instead of paper, put the words into
              sentences with the{' '}
              <a className={linkClass} href="/templates/fill-blank">
                fill in the blank template
              </a>{' '}
              or match them to meanings with the{' '}
              <a className={linkClass} href="/worksheets">
                matching worksheet generator
              </a>
              , which can also print. See how a class uses one student link on
              the{' '}
              <a className={linkClass} href="/teachers">
                page for teachers
              </a>
              . This printable tool stays free; saving activities and student
              results are covered on the{' '}
              <a className={linkClass} href="/pricing">
                pricing page
              </a>
              .
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              className={cn(buttonVariants({ size: 'lg' }), 'w-fit rounded-lg')}
              href="/create?source=templates&template=fill-blank"
            >
              Save as fill in the blank
              <IconArrowRight className="size-4" />
            </a>
            <a
              className={cn(
                buttonVariants({ size: 'lg', variant: 'outline' }),
                'w-fit rounded-lg bg-background'
              )}
              href="/spelling-game-generator"
            >
              Practice the list on screen
            </a>
          </div>
        </section>

        <GuideFaqSection
          faqs={SPELLING_WORKSHEET_FAQS}
          headingId="spelling-worksheet-faq"
        />

        <RelatedGuides
          links={[
            {
              href: '/spelling-game-generator',
              label: 'Spelling game generator',
              detail: 'Practice the same word list in the browser.',
            },
            {
              href: '/bingo-game-generator',
              label: 'Bingo game generator',
              detail: 'Print bingo cards from your spelling words.',
            },
            {
              href: '/worksheets',
              label: 'Matching worksheet generator',
              detail: 'Make a worksheet students finish online or on paper.',
            },
          ]}
        />
      </div>
    </Container>
  );
}
