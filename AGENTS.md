# AGENTS.md

Rules for agents in Parla's site kit, shared by `parla`, `parla-blood`, `parla-showcase` and `blog`.

- **Run `pnpm validate` before handing work over.**
- **A change here reaches four sites**: check each, as each sets the custom properties a
  stylesheet reads.
- **Nothing site-specific**: a colour, link or label a site owns is a custom property or a prop.
  The header is the exception: `headerLinks` holds it, so that every site has the same.
- **Source only, no build**: sites import `src/` as it is, through Vite.
- **A comment states the reason**, in one line.
- **A commit is a one-line conventional subject**: no body, no co-author.
