import { describe, expect, it } from 'vitest';

import { siteLinks } from '../src/sites.js';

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
