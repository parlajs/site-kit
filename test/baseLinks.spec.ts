import { describe, expect, it } from 'vitest';

import { baseLinks } from '../src/baseLinks.ts';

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
