import Container from '@/components/layout/container';
import { BoardGameMakerTool } from '@/components/page/board-game-maker';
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
import { BOARD_GAME_MAKER_FAQS } from '@/pages/guide-faq-content';
import {
  IconArrowRight,
  IconLayoutDashboard,
  IconPrinter,
} from '@tabler/icons-react';
import { createFileRoute, notFound } from '@tanstack/react-router';

const path = '/board-game-maker';
const title = 'Board Game Maker: Printable Board for Classroom Review';
const description =
  'Turn your review prompts into a printable board game. Add a title, paste one prompt per space, and print a board students play with one die. No account needed.';

export const Route = createFileRoute('/board-game-maker')({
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
            { name: 'Board game maker', path },
          ]),
          faqPageJsonLd({ faqs: BOARD_GAME_MAKER_FAQS, path }),
        ])
      ),
    ],
  }),
  component: BoardGameMakerPage,
});

function BoardGameMakerPage() {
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
                `${count} spaces. The title and prompts are already set.`
              }
              kind="board"
              title="A board game, ready to print"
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
            <span className="text-foreground">Board game maker</span>
          </nav>
          <h1 className="text-balance font-bold text-2xl leading-tight tracking-tight md:text-4xl">
            Board game maker for classroom review
          </h1>
          <BoardGameMakerTool />
        </div>

        <section className="space-y-8 border-b pb-14">
          <div className="space-y-4">
            <Badge variant="outline" className="rounded-md border-primary/30">
              <IconLayoutDashboard className="size-3.5" />
              Free printable tool, no account needed
            </Badge>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              Give the board a title, paste one prompt into each space, and
              print a game students can play with one die and a counter. The
              first space is START, the last is FINISH, and every prompt is
              editable.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              className={cn(buttonVariants({ size: 'lg' }), 'w-fit rounded-lg')}
              href="/create?source=templates&template=open-box"
            >
              Turn the prompts into an open the box activity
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

        <section aria-labelledby="board-steps-heading" className="space-y-7">
          <div className="max-w-3xl space-y-3">
            <h2 id="board-steps-heading" className="text-3xl font-semibold">
              From review prompts to a printable board
            </h2>
            <p className="leading-7 text-muted-foreground">
              A board game works best when the prompts are short enough to read
              from across the table and the board fits on one printed page.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <GuideStepCard
              number="01"
              title="Write one prompt per space"
              detail="Use questions, vocabulary tasks, or instructions such as move back one or roll again. Six to 30 spaces keeps the board readable."
            />
            <GuideStepCard
              number="02"
              title="Choose the layout and print"
              detail="Four columns fits most A4 and Letter pages. Print one board per group, then add a die and a small counter for each player."
            />
            <GuideStepCard
              number="03"
              title="Play and review"
              detail="Students roll, move, and answer the prompt where they land. Use the same questions online afterwards if you want scores."
            />
          </div>
        </section>

        <section className="grid gap-4 rounded-xl border bg-muted/30 p-6 md:p-8">
          <h2 className="text-2xl font-semibold">
            Make the board fit your lesson
          </h2>
          <p className="max-w-3xl leading-7 text-muted-foreground">
            Put the hardest questions near the end of the board so groups meet
            them after a warm-up. Add a few move back, roll again, or swap
            places spaces to keep the game moving, and keep one or two easy
            prompts near START so every group can begin.
          </p>
          <p className="max-w-3xl leading-7 text-muted-foreground">
            When you want the same prompts as an online activity, use the{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/templates/open-box"
            >
              open the box template
            </a>{' '}
            for whole-class turns, the{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/classroom-quiz-game"
            >
              quiz template
            </a>{' '}
            for individual answers, or the{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/templates/group-sort"
            >
              group sort game maker
            </a>{' '}
            when the content is a set of categories. The{' '}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/teachers"
            >
              teachers page
            </a>{' '}
            shows how templates, assignment links, and results fit together.
          </p>
        </section>

        <GuideFaqSection faqs={BOARD_GAME_MAKER_FAQS} headingId="board-faq" />

        <RelatedGuides
          links={[
            {
              href: '/bingo-game-generator',
              label: 'Bingo game generator',
              detail: 'Make printable bingo cards from a word list.',
            },
            {
              href: '/spelling-game-generator',
              label: 'Spelling game generator',
              detail: 'Turn the same words into spelling practice.',
            },
            {
              href: '/review-game-for-classroom',
              label: 'Review game for the classroom',
              detail: 'Turn a unit review into a game students play.',
            },
          ]}
        />
      </div>
    </Container>
  );
}
