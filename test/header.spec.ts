import { chromium } from 'playwright';
import type { Browser, Page } from 'playwright';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

interface Header {
  readonly shown: Array<string>;
  readonly links: Array<Box>;
  readonly language: Box | undefined;
  readonly github: Box | undefined;
  readonly title: Box;
  readonly search: Box;
  readonly overflow: boolean;
}

interface Menu {
  readonly languages: Array<string>;
  readonly marked: Array<string>;
  readonly box: Box;
}

const sections = ['Docs', 'Showcase', 'Blog'];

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

  const open = async (width: number, sidebar: boolean): Promise<Page> => {
    const page = await browser.newPage({ viewport: { width, height: 600 } });
    const base = server.resolvedUrls?.local[0] ?? '';
    await page.goto(`${base}test/fixtures/header.html${sidebar ? '?sidebar' : ''}`);
    return page;
  };

  const header = async (width: number, sidebar: boolean): Promise<Header> => {
    const page = await open(width, sidebar);
    const measured = await page.evaluate(() => {
      // oxlint-disable-next-line unicorn/consistent-function-scoping -- only this callback reaches the page
      const box = (element: Element | null): Box => {
        const { left, right, top, bottom } = element?.getBoundingClientRect() ?? new DOMRect();
        return { left, right, top, bottom };
      };
      const links = [...document.querySelectorAll('.site-links a')].filter((link) =>
        link.checkVisibility(),
      );
      const shown = (selector: string): Box | undefined => {
        const element = document.querySelector(selector);
        return element?.checkVisibility() ? box(element) : undefined;
      };
      return {
        shown: links.map((link) => link.textContent.trim()),
        links: links.map((link) => box(link)),
        language: shown('.site-language'),
        github: shown('.site-github'),
        title: box(document.querySelector('.site-title img')),
        search: box(document.querySelector('site-search')),
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    await page.close();
    return measured;
  };

  const menu = async (width: number): Promise<Menu> => {
    const page = await open(width, false);
    await page.click('.site-language button');
    const measured = await page.evaluate(() => {
      const list = document.querySelector('.site-language [popover]');
      const links = [...(list?.querySelectorAll('a') ?? [])].filter((link) =>
        link.checkVisibility(),
      );
      const { left, right, top, bottom } = list?.getBoundingClientRect() ?? new DOMRect();
      return {
        languages: links.map((link) => link.textContent.trim()),
        marked: links.filter((link) => link.ariaCurrent).map((link) => link.textContent.trim()),
        box: { left, right, top, bottom },
      };
    });
    await page.close();
    return measured;
  };

  const logo = async (away: boolean): Promise<boolean> => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 600 } });
    const base = server.resolvedUrls?.local[0] ?? '';
    await page.goto(`${base}test/fixtures/header.html?home`);
    if (away) {
      await page.evaluate(() => {
        document.documentElement.toggleAttribute('data-home-brand-away', true);
      });
    }
    const title = page.locator('.site-title');
    await (away ? title.waitFor({ state: 'visible' }) : title.waitFor({ state: 'hidden' }));
    const shown = await title.isVisible();
    await page.close();
    return shown;
  };

  describe('without a sidebar', () => {
    // No menu holds them there.
    it.each([360, 390, 790])(
      'shows the sections and the language at %ipx, between the logo and the search',
      async (width) => {
        const { shown, links, language, title, search, overflow } = await header(width, false);
        expect(shown).toStrictEqual(sections);
        expect(links[0]?.left).toBeGreaterThan(title.right);
        expect(language?.left).toBeGreaterThanOrEqual(links.at(-1)?.right ?? Infinity);
        expect(language?.right).toBeLessThan(search.left);
        expect(overflow).toBe(false);
      },
    );

    // It shrinks to make room for both languages, keeping most of its size at most phones' width.
    it('keeps the logo near its size at 390px', async () => {
      const { title } = await header(390, false);
      expect(title.right - title.left).toBeGreaterThan(72);
    });

    // A visitor who came for one language finds the other.
    it.each([360, 390])('shows both languages at %ipx, without a menu', async (width) => {
      const page = await open(width, false);
      const shown = await page.evaluate(() =>
        [...document.querySelectorAll('.site-language :is(button, a)')]
          .filter((element) => element.checkVisibility())
          .map(
            (element) => `${element.textContent.trim()}${element.ariaCurrent ? ' (current)' : ''}`,
          ),
      );
      await page.close();
      expect(shown).toStrictEqual(['TypeScript (current)', 'Blood']);
    });

    // Room goes to the sections; the docs' menus link the repository.
    it('leaves GitHub out on a phone', async () => {
      const { github } = await header(390, false);
      expect(github).toBeUndefined();
    });

    it.each([800, 1280])('shows the sections, the language, then GitHub at %ipx', async (width) => {
      const { shown, language, github } = await header(width, false);
      expect(shown).toStrictEqual(sections);
      expect(github?.left).toBeGreaterThan(language?.right ?? Infinity);
    });
  });

  describe('beside a sidebar', () => {
    // Its menu, or the sidebar itself, holds them.
    it.each([360, 800, 1024])('shows no link at %ipx', async (width) => {
      const { shown } = await header(width, true);
      expect(shown).toStrictEqual([]);
    });

    it('keeps the language and GitHub where the links leave', async () => {
      const { language, github } = await header(800, true);
      expect(github?.left).toBeGreaterThan(language?.right ?? Infinity);
    });

    it('shows the sections from 65rem', async () => {
      const { shown } = await header(1040, true);
      expect(shown).toStrictEqual(sections);
    });
  });

  describe('on a home page', () => {
    // Before its script runs, so it never flashes as the page loads.
    it('hides the header logo while the home logo shows', async () => {
      await expect(logo(false)).resolves.toBe(false);
    });

    it('shows the header logo once the home logo scrolls away', async () => {
      await expect(logo(true)).resolves.toBe(true);
    });
  });

  describe('the language menu', () => {
    it.each([480, 1280])('lists both languages at %ipx, within the page', async (width) => {
      const { languages, marked, box } = await menu(width);
      expect(languages).toStrictEqual(['TypeScript', 'Blood']);
      expect(marked).toStrictEqual(['TypeScript']);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    });

    // Without anchors it would sit in the middle of the page.
    it('opens below its button', async () => {
      const { box } = await menu(1280);
      expect(box.top).toBeLessThan(100);
    });
  });
});
