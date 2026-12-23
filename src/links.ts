import { siteLinks } from './sites.js';
import type { Site } from './sites.js';

interface Attribute {
  readonly type: string;
  readonly name?: string;
  value?: unknown;
}

interface Node {
  readonly type: string;
  readonly tagName?: string;
  readonly properties?: { href?: unknown };
  readonly attributes?: ReadonlyArray<Attribute>;
  readonly children?: ReadonlyArray<Node>;
}

/** A rehype plugin that rewrites links, and a component's `href`. */
const rewriting =
  (rewrite: (href: string) => string) =>
  (tree: Node): void => {
    const walk = (node: Node): void => {
      if (node.tagName === 'a' && typeof node.properties?.href === 'string') {
        node.properties.href = rewrite(node.properties.href);
      }
      for (const attribute of node.attributes ?? []) {
        if (attribute.name === 'href' && typeof attribute.value === 'string') {
          attribute.value = rewrite(attribute.value);
        }
      }
      for (const child of node.children ?? []) {
        walk(child);
      }
    };
    walk(tree);
  };

/** Astro leaves `/core/loading` in Markdown as is: this adds the base, before the links validator reads it. */
export const baseLinks = ({ base }: { base: string }): ((tree: Node) => void) =>
  rewriting((href) => (/^\/(?!\/)/.test(href) ? `${base}${href}` : href));

/** Pages link the deployed sites: in dev, this opens their local servers instead. */
export const localLinks = ({ dev }: { dev: boolean }): ((tree: Node) => void) => {
  const deployed = Object.entries(siteLinks({ dev: false })) as Array<[Site, string]>;
  const here = siteLinks({ dev });
  return rewriting((href) => {
    const [site, url] = deployed.find(([, address]) => href.startsWith(address)) ?? [];
    return site && url ? `${here[site]}${href.slice(url.length)}` : href;
  });
};
