import { chromium } from 'playwright';
import type { Browser } from 'playwright';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

interface Box {
  readonly left: number;
  readonly right: number;
}

interface Header {
  readonly shown: Array<string>;
  readonly links: Array<Box>;
  readonly title: Box;
  readonly search: Box;
  readonly overflow: boolean;
}

const sections = ['Docs', 'Showcase', 'Blog'];
const all = [...sections, 'TypeScript', 'Blood', 'GitHub'];

describe('the header', () => {
  let server: ViteDevServer;
  let browser: Browser;

  beforeAll(async () => {
    // As the sites load `src/`: through Vite, which resolves the stylesheets' imports.
    server = await createServer({
      root: new URL('..', import.meta.url).pathname,
      logLevel: 'silent',
      server: { port: 0 },
    });
    await server.listen();
    browser = await chromium.launch();
  });

  afterAll(async () => {
    await browser.close();
    await server.close();
  });

  const header = async (width: number, sidebar: boolean): Promise<Header> => {
    const page = await browser.newPage({ viewport: { width, height: 400 } });
    const base = server.resolvedUrls?.local[0] ?? '';
    await page.goto(`${base}test/fixtures/header.html${sidebar ? '?sidebar' : ''}`);
    const measured = await page.evaluate(() => {
      // oxlint-disable-next-line unicorn/consistent-function-scoping -- only this callback reaches the page
      const box = (element: Element | null): Box => {
        const { left, right } = element?.getBoundingClientRect() ?? { left: 0, right: 0 };
        return { left, right };
      };
      const links = [...document.querySelectorAll('.site-links a')].filter((link) =>
        link.checkVisibility(),
      );
      return {
        shown: links.map(
          (link) => link.textContent.trim() || (link.getAttribute('aria-label') ?? ''),
        ),
        links: links.map((link) => box(link)),
        title: box(document.querySelector('.site-title')),
        search: box(document.querySelector('site-search')),
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    await page.close();
    return measured;
  };

  describe('without a sidebar', () => {
    // No menu holds them there.
    it.each([360, 390, 790])(
      'shows the sections at %ipx, between the logo and the search',
      async (width) => {
        const { shown, links, title, search, overflow } = await header(width, false);
        expect(shown).toStrictEqual(sections);
        expect(links[0]?.left).toBeGreaterThan(title.right);
        expect(links.at(-1)?.right).toBeLessThan(search.left);
        expect(overflow).toBe(false);
      },
    );

    it('keeps the whole logo at 360px', async () => {
      const { title } = await header(360, false);
      expect(title.right - title.left).toBe(92);
    });

    it.each([800, 1280])('shows every link at %ipx', async (width) => {
      const { shown } = await header(width, false);
      expect(shown).toStrictEqual(all);
    });
  });

  describe('beside a sidebar', () => {
    // Its menu, or the sidebar itself, holds them.
    it.each([360, 800, 1024])('shows no link at %ipx', async (width) => {
      const { shown } = await header(width, true);
      expect(shown).toStrictEqual([]);
    });

    it('shows every link from 65rem', async () => {
      const { shown } = await header(1040, true);
      expect(shown).toStrictEqual(all);
    });
  });
});
