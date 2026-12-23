import { describe, expect, it } from 'vitest';

import { baseLinks, localLinks } from '../src/links.ts';

interface Link {
  readonly type: string;
  readonly tagName: string;
  readonly properties: { href: unknown };
}

interface Component {
  readonly type: string;
  readonly attributes: ReadonlyArray<{
    readonly type: string;
    readonly name: string;
    value: unknown;
  }>;
}

const link = (href: string): Link => ({ type: 'element', tagName: 'a', properties: { href } });
const component = (href: string): Component => ({
  type: 'mdxJsxFlowElement',
  attributes: [{ type: 'mdxJsxAttribute', name: 'href', value: href }],
});

const rewritten = (href: string, dev: boolean): unknown => {
  const anchor = link(href);
  localLinks({ dev })({ type: 'root', children: [anchor] });
  return anchor.properties.href;
};

describe(baseLinks, () => {
  it('adds the base to a local link and a component href, at any depth', () => {
    const anchor = link('/core/loading/');
    const card = component('/guide/');
    baseLinks({ base: '/parla' })({
      type: 'root',
      children: [{ type: 'element', children: [anchor, card] }],
    });
    expect(anchor.properties.href).toBe('/parla/core/loading/');
    expect(card.attributes[0]?.value).toBe('/parla/guide/');
  });

  it.each(['https://example.com/', '//example.com/', '#anchor', 'relative/', '../up/'])(
    'leaves %s as it is',
    (href) => {
      const anchor = link(href);
      const card = component(href);
      baseLinks({ base: '/parla' })({ type: 'root', children: [anchor, card] });
      expect(anchor.properties.href).toBe(href);
      expect(card.attributes[0]?.value).toBe(href);
    },
  );
});

describe(localLinks, () => {
  const page = 'https://parlajs.github.io/parla/core/loading/#top';

  it("opens another site's page on its local server, in dev alone", () => {
    expect(rewritten(page, true)).toBe('http://localhost:4321/parla/core/loading/#top');
    expect(rewritten(page, false)).toBe(page);
  });

  it('leaves the rest of the web', () => {
    expect(rewritten('https://parlajs.github.io/other/', true)).toBe(
      'https://parlajs.github.io/other/',
    );
  });
});
