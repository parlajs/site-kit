import { describe, expect, it } from 'vitest';

import { headerLinks, siteLinks } from '../src/sites.js';
import type { HeaderLinks, Site } from '../src/sites.js';

const header = (site: Site): HeaderLinks =>
  headerLinks({ site, own: '/own/', section: 'docs', dev: false });
const hrefs = (links: HeaderLinks['sections']): Array<string> => links.map(({ href }) => href);
const marked = (links: HeaderLinks['sections']): Array<string> =>
  links.filter(({ current }) => current).map(({ label }) => label);

describe(siteLinks, () => {
  // A site appends its paths to these, as `${parla}blog/`.
  it.each(Object.entries(siteLinks({ dev: false })))('gives %s as an https folder', (_, url) => {
    expect(url).toMatch(/^https:\/\/[^/]+\/(?:[\w-]+\/)*$/);
  });

  it.each(Object.entries(siteLinks({ dev: true })))('gives %s as a local folder', (_, url) => {
    expect(url).toMatch(/^http:\/\/localhost:\d+\/(?:[\w-]+\/)*$/);
  });

  it('gives local sites on the host asked for, each on its own port', () => {
    const urls = Object.values(siteLinks({ dev: true, hostname: '192.0.2.1' }));
    expect(urls.map((url) => new URL(url).hostname)).toStrictEqual(urls.map(() => '192.0.2.1'));
    expect(new Set(urls.map((url) => new URL(url).port)).size).toBe(urls.length);
  });
});

describe(headerLinks, () => {
  it("opens a language's own docs and showcase, and the one blog", () => {
    expect(hrefs(header('blood').sections)).toStrictEqual([
      '/own/introduction/',
      '/own/showcase/',
      'https://parlajs.github.io/blog/posts/',
    ]);
    expect(hrefs(header('blog').sections)).toStrictEqual([
      'https://parlajs.github.io/parla/introduction/',
      'https://parlajs.github.io/parla-showcase/',
      '/own/posts/',
    ]);
  });

  it.each([
    ['parla', ['TypeScript']],
    ['showcase', ['TypeScript']],
    ['blood', ['Blood']],
    ['blog', []],
  ] as const)('marks the language %s is about', (site, languages) => {
    expect(marked(header(site).languages)).toStrictEqual(languages);
    expect(marked(header(site).sections)).toStrictEqual(['Docs']);
  });
});
