# @parlajs/site-kit

Styles, components and assets shared by Parla's sites: [parla](https://github.com/parlajs/parla),
[parla-blood](https://github.com/parlajs/parla-blood),
[parla-showcase](https://github.com/parlajs/parla-showcase) and
[blog](https://github.com/parlajs/blog). Not published to npm: a site
depends on it as `github:parlajs/site-kit`.

| Path                    |                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `src/card.css`          | The logo's bubble as a card: `.feature-card(s)`                                                                          |
| `src/site-links.css`    | The header's links to each site, as `.site-links`                                                                        |
| `src/SiteLinks.astro`   | The same as a component, for Starlight                                                                                   |
| `src/starlight.css`     | Starlight's theme, with both of the above; `customCss`                                                                   |
| `src/FeatureCard.astro` | A Starlight card: icon, title and text                                                                                   |
| `src/home.css`          | The docs' home pages: hero, buttons, steps and the typed call                                                            |
| `src/HomeBrand.astro`   | The home's logo as a button; the header's hides while it shows                                                           |
| `src/Speaks.astro`      | The hero's bubble, speaking each language; `drop` adds Parla for Blood's                                                 |
| `src/sites.js`          | Each site's address, deployed or in dev, and the header's links                                                          |
| `src/links.ts`          | rehype plugins: `baseLinks` adds a site's base, `localLinks` opens local sites in dev                                    |
| `src/expressiveCode.ts` | Starlight's code blocks                                                                                                  |
| `src/grammar/`          | Blood's TextMate grammar, from its repository (MIT)                                                                      |
| `src/logo/`             | The logo's words, their letters, and the header's brand                                                                  |
| `src/icons/`            | Framework and TypeScript icons (Simple Icons, CC0), Blood's drop from its logo (MIT), Starlight's GitHub and caret (MIT) |

A stylesheet reads its colours from custom properties the site sets, named at its top.
