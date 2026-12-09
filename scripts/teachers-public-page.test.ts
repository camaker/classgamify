import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { overwriteGetLocale } from '@/locale/paraglide/runtime';

overwriteGetLocale(() => 'en');

const TEACHERS_ROUTE_SOURCE = readFileSync(
  'src/routes/(pages)/teachers.tsx',
  'utf8'
);

test('teachers route keeps internal handoff out of public DOM', () => {
  assert.doesNotMatch(
    TEACHERS_ROUTE_SOURCE,
    /TeachersPageHandoffPanel|data-handoff|data-handoff-item|pageView\.handoffView/,
    'Teachers route must not render internal handoff markup on the public page.'
  );
  assert.doesNotMatch(
    TEACHERS_ROUTE_SOURCE,
    /teachers-page-product-loop/,
    'Teachers route must keep the internal handoff scope out of public source.'
  );
});

test('teachers page renders one classroom mode per template', () => {
  assert.match(
    TEACHERS_ROUTE_SOURCE,
    /formatActivityTemplateClassroomMode\(template\.classroomMode\)/,
    'Both the template list and the chooser table should use the catalog mode.'
  );
  assert.doesNotMatch(
    TEACHERS_ROUTE_SOURCE,
    /template\.classroomMode === 'small-group'[\s\S]{0,120}\? 'Small group'[\s\S]{0,80}: 'Individual'/,
    'The chooser table must not hard-code a different class format from the list.'
  );
});
