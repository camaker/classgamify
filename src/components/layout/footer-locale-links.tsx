import {
  getCanonicalPathname,
  getLocale,
  localeConfig,
  locales,
} from '@/lib/locale';
import { getPathWithLocale } from '@/lib/urls';
import { m } from '@/locale/paraglide/messages';
import { setLocale } from '@/locale/paraglide/runtime';
import { getIndexableLocalesForStaticPath } from '@/seo/public-routes';

/**
 * Plain links between language versions. The header switcher is a menu button,
 * so without these a crawler can only find a translation through the sitemap.
 * Each language links to the same page when that translation is indexable, and
 * to its home page otherwise.
 */
export function FooterLocaleLinks({ pathname }: { pathname: string }) {
  const path = getCanonicalPathname(pathname);
  const pageLocales = getIndexableLocalesForStaticPath(path) ?? [];

  return (
    <nav aria-label={m.common_switch_language()}>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 border-t pt-6 text-sm text-muted-foreground">
        {locales
          .filter((locale) => locale !== getLocale())
          .map((locale) => (
            <li key={locale}>
              <a
                className="transition-colors hover:text-primary focus-visible:text-primary"
                href={getPathWithLocale(
                  pageLocales.includes(locale) ? path : '/',
                  locale
                )}
                hrefLang={localeConfig[locale].hreflang}
                lang={localeConfig[locale].hreflang}
                onClick={() => setLocale(locale, { reload: false })}
              >
                {localeConfig[locale].name}
              </a>
            </li>
          ))}
      </ul>
    </nav>
  );
}
