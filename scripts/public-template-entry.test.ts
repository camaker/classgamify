import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getActivityTemplates } from '@/activities/catalog';
import { getActivityTemplateScaffold } from '@/activities/scaffolds';
import { buildTemplateEntryAction } from '@/activities/template-entry';
import { locales, overwriteGetLocale } from '@/locale/paraglide/runtime';
import { m } from '@/locale/paraglide/messages';

overwriteGetLocale(() => 'en');

const TEMPLATES_ROUTE_SOURCE = readFileSync('src/routes/templates.tsx', 'utf8');
const WORKSHEETS_ROUTE_SOURCE = readFileSync(
  'src/routes/worksheets.tsx',
  'utf8'
);

test('public template entry routes keep internal handoff out of public DOM', () => {
  assert.doesNotMatch(
    `${TEMPLATES_ROUTE_SOURCE}\n${WORKSHEETS_ROUTE_SOURCE}`,
    /PublicTemplateEntryHandoffPanel|public-template-entry-handoff-panel|data-handoff|data-handoff-item|pageView\.handoffView/,
    'Template and worksheet public routes must not render internal template-entry handoff markup.'
  );
});

test('template start buttons use the same name as the card in every locale', () => {
  try {
    for (const locale of locales) {
      overwriteGetLocale(() => locale);
      for (const template of getActivityTemplates()) {
        const action = buildTemplateEntryAction(template);
        assert.equal(
          action.label,
          m.activity_template_start_action({ template: template.name }),
          `${locale}/${template.type}`
        );
        assert.ok(
          action.label.includes(template.name),
          `${locale}/${template.type} button should name the card`
        );
      }
    }
  } finally {
    overwriteGetLocale(() => 'en');
  }
});

test('non-English template examples no longer ship English fill-blank or open-box prompts', () => {
  try {
    for (const locale of locales.filter((item) => item !== 'en')) {
      overwriteGetLocale(() => locale);
      const fillBlank =
        getActivityTemplateScaffold('fill-blank').questionsText ?? '';
      const openBox =
        getActivityTemplateScaffold('open-box').questionsText ?? '';
      assert.doesNotMatch(fillBlank, /I drink ___ in the morning/, locale);
      assert.doesNotMatch(
        openBox,
        /Which fruit do people say keeps the doctor away/,
        locale
      );
    }
  } finally {
    overwriteGetLocale(() => 'en');
  }
});
