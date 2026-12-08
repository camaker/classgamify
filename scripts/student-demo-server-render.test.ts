import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildStudentRunnerPageState,
  buildStudentRunnerStarterPreview,
} from '@/assignments/student-runner-state';
import { overwriteGetLocale } from '@/locale/paraglide/runtime';

test('the starter demo is ready on the first server render, not a loading shell', () => {
  const starterPreview = buildStudentRunnerStarterPreview('demo-food');
  const demoState = buildStudentRunnerPageState({
    data: undefined,
    isLoading: true,
    shareId: 'demo-food',
    starterPreview,
  });

  assert.equal(
    demoState.status,
    'ready',
    'demo should resolve from the bundled starter preview before the fetch state'
  );
  if (demoState.status !== 'ready') return;
  assert.equal(demoState.source, 'starter-preview');
  assert.ok(demoState.activity.title.length > 0);
  assert.ok(demoState.runtimeItems.length > 0);

  const realLinkState = buildStudentRunnerPageState({
    data: undefined,
    isLoading: true,
    shareId: 'a-real-share-slug',
    starterPreview,
  });
  assert.equal(
    realLinkState.status,
    'loading',
    'real assignment links should still wait for the public payload'
  );
});

test('the starter demo resolves in non-English locales too', () => {
  for (const locale of ['zh', 'fr', 'de', 'es'] as const) {
    try {
      overwriteGetLocale(() => locale);
      const starterPreview = buildStudentRunnerStarterPreview('demo-food');
      const state = buildStudentRunnerPageState({
        data: undefined,
        isLoading: true,
        shareId: 'demo-food',
        starterPreview,
      });
      assert.equal(state.status, 'ready', locale);
    } finally {
      overwriteGetLocale(() => 'en');
    }
  }
});
