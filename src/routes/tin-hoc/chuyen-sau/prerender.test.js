import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import HomePage from './+page.svelte';
import HubPage from './[topic]/+page.svelte';
import { load as homeLoad } from './+page.server.js';
import { load as hubLoad } from './[topic]/+page.server.js';

afterEach(() => vi.unstubAllGlobals());

describe('prerendered progress marks', () => {
  it.each([
    ['home page', HomePage, homeLoad(/** @type {any} */ ({}))],
    ['topic page', HubPage, hubLoad(/** @type {any} */ ({ params: { topic: 'greedy' } }))],
  ])('leaves saved progress out of the %s, so hydration matches it', (_, Page, data) => {
    const getItem = vi.fn(() => '[0]');
    vi.stubGlobal('localStorage', { getItem });
    const { body } = render(/** @type {any} */ (Page), { props: { data } });
    expect(body).toContain('/tin-hoc/chuyen-sau/greedy/practice-greedy/');
    expect(body).not.toContain('progress-mark');
    expect(getItem).not.toHaveBeenCalled();
  });
});
