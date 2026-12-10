import { Markdown } from '@/components/markdown/markdown';
import { BlogPostVisual } from '@/components/blog/blog-post-visual';
import { BlogCtaActionLink } from '@/components/blog/blog-cta-action-link';
import Container from '@/components/layout/container';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { websiteConfig } from '@/config/website';
import { m } from '@/locale/paraglide/messages';
import { formatDate } from '@/lib/formatter';
import {
  getBlogIndexingPolicy,
  getPostBySlug,
  getPostLocales,
  getSortedPosts,
} from '@/lib/blog';
import { getLocale, localeConfig } from '@/lib/locale';
import { Routes } from '@/lib/routes';
import { seo } from '@/lib/seo';
import { getCanonicalUrlForLocale } from '@/lib/urls';
import {
  articleJsonLd,
  graphJsonLd,
  jsonLdScript,
  organizationJsonLd,
} from '@/lib/structured-data';
import { cn } from '@/lib/utils';
import { buildBlogPostCtaViewModel } from '@/pages/blog-page-view';
import { IconArrowLeft } from '@tabler/icons-react';
import {
  Link,
  createFileRoute,
  notFound,
  redirect,
} from '@tanstack/react-router';

export const Route = createFileRoute('/blog/$slug')({
  beforeLoad: ({ params }) => {
    const publishedLocales = getPostLocales(params.slug);
    if (publishedLocales.length === 0) return;

    const policy = getBlogIndexingPolicy(publishedLocales, getLocale());
    if (!policy.indexable) {
      throw redirect({
        href: getCanonicalUrlForLocale(
          `${Routes.Blog}/${params.slug}`,
          policy.canonicalLocale
        ),
        reloadDocument: true,
        statusCode: 308,
      });
    }
  },
  loader: ({ params }) => {
    const post = getPostBySlug(params.slug);
    if (!post) throw notFound();

    const related = getSortedPosts(post.locale)
      .filter((candidate) => candidate.slug !== post.slug)
      .slice(0, 3)
      .map(({ slug, title }) => ({ slug, title }));

    return { post, related };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) return {};
    const policy = getBlogIndexingPolicy(
      getPostLocales(post.slug),
      getLocale()
    );
    const path = `${Routes.Blog}/${post.slug}`;
    const metadata = seo(path, {
      title: `${post.title} | ${websiteConfig.metadata?.name}`,
      description: post.description,
      image: post.image,
      type: 'article',
      alternateLocales: policy.alternateLocales,
      canonicalLocale: policy.canonicalLocale,
      robots: policy.indexable ? undefined : 'noindex,follow',
    });

    if (!policy.indexable) return metadata;

    return {
      ...metadata,
      scripts: [
        jsonLdScript(
          graphJsonLd([
            organizationJsonLd(),
            articleJsonLd({
              datePublished: post.date,
              description: post.description,
              headline: post.title,
              image: post.image,
              inLanguage: localeConfig[post.locale].hreflang,
              path,
            }),
          ])
        ),
      ],
    };
  },
  component: BlogPostPage,
});

function BlogPostPage() {
  const { post, related } = Route.useLoaderData();
  if (!post) throw notFound();
  const ctaView = buildBlogPostCtaViewModel();

  return (
    <Container className="px-4 py-16">
      <article className="mx-auto max-w-3xl space-y-8">
        <Link
          to={Routes.Blog}
          className={cn(buttonVariants({ variant: 'ghost' }), 'px-0')}
        >
          <IconArrowLeft className="size-4" />
          {m.blog_post_back_to_articles()}
        </Link>
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary">{post.category}</Badge>
            <span className="text-sm text-muted-foreground">
              {formatDate(new Date(post.date))}
            </span>
          </div>
          <div className="space-y-3">
            <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {post.title}
            </h1>
            <p className="text-lg leading-8 text-muted-foreground">
              {post.description}
            </p>
          </div>
          <BlogPostVisual
            post={post}
            size="hero"
            className="rounded-lg border"
          />
        </header>
        <Markdown
          content={post.content}
          className="prose prose-neutral dark:prose-invert max-w-none"
        />
        {related.length > 0 ? (
          <nav aria-labelledby="related-articles-heading" className="space-y-3">
            <h2 id="related-articles-heading" className="text-lg font-semibold">
              {post.locale === 'zh' ? '相关文章' : 'Related articles'}
            </h2>
            <ul className="space-y-2">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    to="/blog/$slug"
                    params={{ slug: item.slug }}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <aside className="rounded-lg border border-primary/20 bg-primary/5 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0 space-y-2">
              <h2 className="text-lg font-semibold tracking-normal">
                {ctaView.title}
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                {ctaView.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              {ctaView.actions.map((action) => (
                <BlogCtaActionLink action={action} key={action.id} />
              ))}
            </div>
          </div>
        </aside>
      </article>
    </Container>
  );
}
