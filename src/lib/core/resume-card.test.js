// @vitest-environment jsdom
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { saveLastLesson } from './progress.js';
import ResumeCard from './resume-card.svelte';

vi.mock('$app/paths', () => ({ resolve: (/** @type {string} */ p) => `/base${p}` }));

const children = createRawSnippet(() => ({ render: () => '<i>minh hoạ</i>' }));

/** @type {Record<string, any> | null} */
let app = null;

function render() {
  app = mount(ResumeCard, { target: document.body, props: { children } });
  flushSync();
}

afterEach(() => {
  if (app) unmount(app);
  app = null;
  localStorage.clear();
});

describe('resume card', () => {
  it('links the last lesson and names its subject and grade', () => {
    const path = '/khoa-hoc-tu-nhien/lop-8/dien/bai-18/';
    saveLastLesson('/base/', { path, title: 'Bài 18. Lực ma sát' });
    render();
    const link = document.querySelector('a');
    expect(link?.getAttribute('href')).toBe(`/base${path}`);
    expect(link?.textContent).toContain('Học tiếp: Bài 18. Lực ma sát');
    expect(link?.textContent).toContain('Khoa học tự nhiên lớp 8');
  });

  it('shows its children for a path that is no lesson', () => {
    saveLastLesson('/base/', { path: '/cu/bai-1/', title: 'Bài 1' });
    render();
    expect(document.querySelector('a')).toBeNull();
    expect(document.body.textContent).toContain('minh hoạ');
  });
});
