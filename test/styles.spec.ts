import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const read = (name: string): string =>
  readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8');

const names = (css: string, pattern: RegExp): Set<string> =>
  new Set([...css.matchAll(pattern)].map(({ groups }) => groups?.name ?? ''));

const registered = (css: string): Set<string> =>
  names(css, /@property (?<name>--[\w-]+) \{\s*syntax: '<color>'/g);
const uses = (css: string): Set<string> => names(css, /var\((?<name>--[\w-]+)/g);
const sets = (css: string): Set<string> => names(css, /^\s*(?<name>--[\w-]+):/gm);

describe('card.css', () => {
  const card = read('card.css');

  // Safari draws an unregistered light-dark() in a gradient in its light colour.
  it('registers every colour its gradients read', () => {
    const gradients = card.match(/linear-gradient\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g) ?? [];
    const colours = new Set(gradients.flatMap((gradient) => [...uses(gradient)]));
    expect(colours.size).toBeGreaterThan(0);
    expect([...colours].filter((name) => !registered(card).has(name))).toStrictEqual([]);
  });
});

describe('starlight.css', () => {
  it('keeps Safari from darkening the light theme', () => {
    expect(read('starlight.css')).toMatch(
      /:root\[data-theme='light'\] \{[^}]*color-scheme: light only;/,
    );
  });

  const starlight = sets(read('starlight.css'));
  // A fallback covers the first; each site marks its own section; the component sets the anchor.
  const optional = new Set(['--feature-card-min', '--site-links-mark', '--site-language']);

  it.each(['card.css', 'site-links.css'])('sets every colour %s leaves to the site', (name) => {
    const css = read(name);
    const own = sets(css);
    const needed = [...uses(css)].filter((used) => !own.has(used) && !optional.has(used));
    expect(needed.length).toBeGreaterThan(0);
    expect(needed.filter((used) => !starlight.has(used))).toStrictEqual([]);
  });
});

describe('home.css', () => {
  const home = read('home.css');

  it('reads no colour that neither the theme nor a site sets', () => {
    const known = new Set([
      ...sets(home),
      ...sets(read('starlight.css')),
      // Starlight's own, the cycle Speaks.astro sets, and the drop's colour, a site's
      '--sl-text-lg',
      '--cycle',
      '--speaks-drop',
    ]);
    expect([...uses(home)].filter((used) => !known.has(used))).toStrictEqual([]);
  });

  it('leaves to the site only the keyframes that count its letters', () => {
    const played = names(home, /animation: (?<name>[\w-]+)/g);
    const defined = names(home, /@keyframes (?<name>[\w-]+)/g);
    // `home-say` counts the words, so Speaks.astro writes it.
    expect([...played].filter((name) => !defined.has(name)).toSorted()).toStrictEqual([
      'home-say',
      'home-tail',
      'home-typing',
    ]);
  });
});
