# @parlajs/site-kit

Styles, components and assets shared by Parla's sites: [parla](https://github.com/parlajs/parla),
[parla-blood](https://github.com/parlajs/parla-blood) and
[parla-showcase](https://github.com/parlajs/parla-showcase). Not published to npm: a site
depends on it as `github:parlajs/site-kit`.

| Path                    |                                                         |
| ----------------------- | ------------------------------------------------------- |
| `src/card.css`          | The logo's bubble as a card: `.feature-card(s)`         |
| `src/site-links.css`    | The header's links to each site                         |
| `src/starlight.css`     | Starlight's theme, with both of the above; `customCss`  |
| `src/FeatureCard.astro` | A Starlight card: icon, title and text                  |
| `src/sites.js`          | Each site's address, deployed or in dev, for its links  |
| `src/baseLinks.ts`      | rehype plugin: prefixes a site's `base` to its links    |
| `src/logo/`             | The logo's words, their letters, and the header's brand |
| `src/icons/`            | Framework icons (Simple Icons, CC0)                     |

A stylesheet reads its colours from custom properties the site sets, named at its top.
