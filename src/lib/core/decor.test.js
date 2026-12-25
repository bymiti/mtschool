/// <reference types="node" />
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { KID_MAX_GRADE } from './band.js';
import { SUBJECTS } from './subjects.js';

/**
 * The band theme's contract with the subjects: app.css reads only the custom
 * properties of `src/lib/site/decor.css`, whose art lives in one folder per
 * subject under `src/lib/site/decor/`. These checks hold the art to the drawing
 * rules and the byte budget, so decoration stays light, static and free of text.
 */

const root = new URL('../../../', import.meta.url);
const siteDir = new URL('src/lib/site/', root);
const decorDir = new URL('decor/', siteDir);
const decorCss = readFileSync(new URL('decor.css', siteDir), 'utf8');
const folders = readdirSync(decorDir);
const svgs = folders.flatMap((folder) =>
  readdirSync(new URL(`${folder}/`, decorDir)).map((file) => {
    const url = new URL(`${folder}/${file}`, decorDir);
    return {
      folder,
      file,
      name: `${folder}/${file}`,
      bytes: statSync(url).size,
      text: readFileSync(url, 'utf8'),
    };
  }),
);

const KB = 1024;
const ALLOWED = new Set([
  'svg',
  'g',
  'path',
  'circle',
  'ellipse',
  'rect',
  'line',
  'polyline',
  'polygon',
]);

/**
 * The declarations of the block with this selector, or '' without one.
 * @param {string} selector
 */
function block(selector) {
  const start = decorCss.indexOf(`${selector} {`);
  return start === -1 ? '' : decorCss.slice(start, decorCss.indexOf('}', start));
}

/** @param {string} css @param {string} name */
const defines = (css, name) => new RegExp(`${name}\\s*:`).test(css);
const REQUIRED = ['--tile-line', '--spot-line', '--subject-tint', '--subject-ink'];

describe('site decoration contract', () => {
  it('defines the default line art and colours', () => {
    for (const name of REQUIRED) expect(defines(block(':root'), name), name).toBe(true);
  });

  // Every subject starts from the maths art of :root and replaces what differs.
  it.each(SUBJECTS.map((s) => s.slug).filter((slug) => slug !== 'toan'))(
    'defines the line art and colours of %s',
    (slug) => {
      const css = block(`[data-subject='${slug}']`);
      for (const name of REQUIRED) expect(defines(css, name), name).toBe(true);
    },
  );

  it('defines kid art once, on :root, for the subjects with tiểu học grades', () => {
    expect(SUBJECTS.some((s) => s.from <= KID_MAX_GRADE)).toBe(true);
    for (const name of ['--tile-kid', '--spot-kid']) {
      expect(defines(block(':root'), name), name).toBe(true);
    }
  });

  it('points every url() at a file in decor/, and uses every file', () => {
    const urls = [...decorCss.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect(url, url).toMatch(/^\.\/decor\/[\w-]+\/[\w-]+\.svg$/);
      expect(existsSync(new URL(url, siteDir)), url).toBe(true);
    }
    for (const { name } of svgs) expect(urls, name).toContain(`./decor/${name}`);
  });
});

describe('decoration art', () => {
  it('sits in folders named after subjects', () => {
    for (const folder of folders) {
      expect(
        SUBJECTS.map((s) => /** @type {string} */ (s.slug)),
        folder,
      ).toContain(folder);
    }
  });

  it('stays within the byte budget', () => {
    for (const { name, file, bytes } of svgs) {
      if (file.startsWith('tile-')) expect(bytes, name).toBeLessThanOrEqual(6 * KB);
      else if (file.startsWith('spot-')) expect(bytes, name).toBeLessThanOrEqual(3 * KB);
      else throw new Error(`${name}: decoration files are SVGs named tile-* or spot-*`);
    }
    const total = svgs.reduce((n, s) => n + s.bytes, 0);
    expect(total).toBeLessThanOrEqual(24 * KB);
  });

  it.each(folders)(
    'uses only plain shapes in %s, with a square viewBox and no text, links or metadata',
    (folder) => {
      for (const { name, file, text } of svgs.filter((s) => s.folder === folder)) {
        const tags = [...text.matchAll(/<\s*([A-Za-z][\w:-]*)/g)].map((m) => m[1]);
        for (const tag of tags) expect(ALLOWED.has(tag), `${name}: <${tag}>`).toBe(true);
        const [, size] = /<svg[^>]*\sviewBox="0 0 (\d+) \1"/.exec(text) ?? [];
        expect(file.startsWith('tile-') ? ['320', '480'] : ['120'], name).toContain(size);
        expect(text.replace('http://www.w3.org/2000/svg', ''), name).not.toMatch(/https?:|href/);
        expect(text, name).not.toMatch(/<!--|<\?|\sid=|\sclass=|\sstyle=/);
        expect(text, `${name}: coordinates use at most one decimal`).not.toMatch(/\d\.\d{2}/);
      }
    },
  );
});

describe('theme CSS in app.css', () => {
  const css = readFileSync(new URL('src/app.css', root), 'utf8');
  const theme = css.slice(css.indexOf('/* Age-band theme.'));

  it('stays within 3 KB', () => {
    expect(css).toContain('/* Age-band theme.');
    expect(new TextEncoder().encode(theme).length).toBeLessThanOrEqual(3 * KB);
  });

  it('carries no subject-specific art or colour', () => {
    expect(theme).not.toMatch(/url\(/);
    expect(theme).not.toMatch(/--(tile|spot)-(line|kid)\s*:|--subject-(tint|ink)\s*:/);
  });

  it('declares every custom property it reads, itself or in decor.css', () => {
    const used = new Set([...theme.matchAll(/var\((--[a-z-]+)/g)].map((m) => m[1]));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used)
      expect(defines(theme, name) || defines(decorCss, name), name).toBe(true);
  });

  it('hides decoration in print and forced colours, and never animates it', () => {
    expect(theme).toMatch(/@media print\s*{[^}]*\.decor-layer/);
    expect(theme).toMatch(/@media \(forced-colors: active\)\s*{[^}]*\.decor-layer/);
    expect(theme).not.toMatch(/animation|transition/);
  });
});
