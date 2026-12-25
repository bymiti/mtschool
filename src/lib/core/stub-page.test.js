import { describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import { chapterPath } from '#lib/curriculum/index.js';
import StubPage from './stub-page.svelte';

vi.mock('$app/paths', () => ({ resolve: (/** @type {string} */ path) => path }));

describe('stub page', () => {
  const slug = 'dinh-luat-ii-newton';
  const props = {
    subject: 'vat-li',
    grade: { grade: 10 },
    chapter: { slug, label: 'Chương III', title: 'Động lực học' },
    lesson: {
      title: 'Bài 99. Bài chưa soạn',
      slug: 'bai-99-bai-chua-soan',
      kind: /** @type {const} */ ('theory'),
    },
    prev: null,
    next: null,
  };

  it('shows the key ideas and the planned widget from the server data', () => {
    const plan = { ideas: ['Ý chính thứ nhất', 'Ý chính thứ hai'], preview: 'Kéo thử một vật.' };
    const { head, body } = render(StubPage, { props: { ...props, plan } });
    for (const idea of plan.ideas) expect(body).toContain(`<li>${idea}</li>`);
    expect(body).toContain(plan.preview);
    expect(head).toContain('content="Bài 99. Bài chưa soạn. Ý chính thứ nhất, Ý chính thứ hai."');
    expect(head).toContain('noindex');
    expect(head).toContain('<title>Bài 99. Bài chưa soạn · Vật lí lớp 10 — mtschool</title>');
  });

  it('still renders without a plan', () => {
    const { head, body } = render(StubPage, { props });
    expect(body).toContain('Bài 99. Bài chưa soạn');
    expect(head).toContain('content="Bài 99. Bài chưa soạn."');
    expect(body).not.toContain('Học sâu hơn');
  });

  it('links back to its chapter and to the related algorithm lessons', () => {
    const related = [{ title: 'Tìm kiếm tuần tự', path: '/tin-hoc/chuyen-sau/search/linear/' }];
    const { body } = render(StubPage, { props: { ...props, related } });
    expect(body).toContain(`href="${chapterPath('vat-li', 10, slug)}"`);
    expect(body).toContain('Học sâu hơn');
    expect(body).toContain('href="/tin-hoc/chuyen-sau/search/linear/"');
  });
});
