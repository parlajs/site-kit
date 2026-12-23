# AGENTS.md

Rules for agents in Parla's site kit, shared by `parla`, `parla-blood` and `parla-showcase`.

- **Run `pnpm validate` before handing work over.**
- **A change here reaches three sites**: check each, as each sets the custom properties a
  stylesheet reads.
- **Nothing site-specific**: a colour, link or label a site owns is a custom property or a prop.
- **Source only, no build**: sites import `src/` as it is, through Vite.
- **A comment states the reason**, in one line.
- **A commit is a one-line conventional subject**: no body, no co-author.
