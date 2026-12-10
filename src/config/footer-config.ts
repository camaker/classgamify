import { m } from '@/locale/paraglide/messages';
import { Routes } from '@/lib/routes';
import type { MenuItemConfig } from '../types';
/**
 * Footer links, grouped by section
 */
export function getFooterLinks(): MenuItemConfig[] {
  const productItems: MenuItemConfig[] = [
    {
      id: 'worksheets',
      title: m.footer_link_worksheets(),
      href: Routes.Worksheets,
      description: m.footer_link_worksheets_desc(),
      external: false,
    },
    {
      id: 'teachers',
      title: m.footer_link_teachers(),
      href: Routes.Teachers,
      description: m.footer_link_teachers_desc(),
      external: false,
    },
    {
      id: 'pricing',
      title: m.nav_pricing(),
      href: Routes.Pricing,
      description: m.footer_link_pricing_desc(),
      external: false,
    },
  ];
  // Public, crawlable entry points only: /dashboard is blocked in robots.txt.
  const platformItems: MenuItemConfig[] = [
    {
      id: 'templates',
      title: m.nav_templates(),
      href: Routes.Templates,
      description: m.footer_link_templates_desc(),
      external: false,
    },
    {
      id: 'create',
      title: m.nav_create(),
      href: Routes.Create,
      description: m.footer_link_create_desc(),
      external: false,
    },
  ];
  const supportItems: MenuItemConfig[] = [
    {
      id: 'roadmap',
      title: m.nav_roadmap_title(),
      href: Routes.Roadmap,
      description: m.nav_roadmap_description(),
      external: false,
    },
    {
      id: 'articles',
      title: m.footer_link_articles(),
      href: Routes.Blog,
      description: m.footer_link_articles_desc(),
      external: false,
    },
    {
      id: 'support',
      title: m.footer_link_support(),
      href: Routes.Contact,
      description: m.footer_link_support_desc(),
      external: false,
    },
    {
      id: 'about',
      title: m.nav_about_title(),
      href: Routes.About,
      description: m.teachers_page_description(),
      external: false,
    },
  ];

  const legalItems: MenuItemConfig[] = [
    {
      id: 'privacy',
      title: m.nav_privacy_policy_title(),
      href: Routes.PrivacyPolicy,
      external: false,
    },
    {
      id: 'cookies',
      title: m.nav_cookie_policy_title(),
      href: Routes.CookiePolicy,
      external: false,
    },
    {
      id: 'terms',
      title: m.nav_terms_of_service_title(),
      href: Routes.TermsOfService,
      external: false,
    },
  ];
  return [
    { id: 'product', title: m.footer_section_product(), items: productItems },
    {
      id: 'platform',
      title: m.footer_section_platform(),
      items: platformItems,
    },
    { id: 'support', title: m.footer_section_support(), items: supportItems },
    { id: 'legal', title: m.nav_legal(), items: legalItems },
  ];
}
