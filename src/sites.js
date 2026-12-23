// JavaScript: Node imports it through parla's `site.ts`, and strips no types under `node_modules`.

const deployed = {
  parla: 'https://parlajs.github.io/parla/',
  blood: 'https://parlajs.github.io/parla-blood/',
  showcase: 'https://parlajs.github.io/parla-showcase/',
  blog: 'https://parlajs.github.io/blog/',
};

const repos = {
  parla: 'https://github.com/parlajs/parla',
  blood: 'https://github.com/parlajs/parla-blood',
  showcase: 'https://github.com/parlajs/parla-showcase',
  blog: 'https://github.com/parlajs/blog',
};

/** Each site's address, so their headers and sidebars link one another: in dev, its local server's. */
export const siteLinks = ({ dev, hostname = 'localhost' }) =>
  dev
    ? {
        parla: `http://${hostname}:4321/parla/`,
        blood: `http://${hostname}:4322/parla-blood/`,
        showcase: `http://${hostname}:5173/`,
        blog: `http://${hostname}:4323/blog/`,
      }
    : deployed;

/**
 * The header's links, the same on every site: only what is marked, and whose docs they open, change.
 *
 * @param {{ site: 'parla' | 'blood' | 'showcase' | 'blog', section?: string, own: string, dev: boolean, hostname?: string }} options
 */
export const headerLinks = ({ site, section, own, ...where }) => {
  const { parla, blood, showcase, blog } = { ...siteLinks(where), [site]: own };
  const inBlood = site === 'blood';
  return {
    sections: [
      {
        label: 'Docs',
        href: `${inBlood ? blood : parla}introduction/`,
        current: section === 'docs',
      },
      {
        label: 'Showcase',
        href: inBlood ? `${blood}showcase/` : showcase,
        current: section === 'showcase',
      },
      { label: 'Blog', href: `${blog}posts/`, current: section === 'blog' },
    ],
    // The blog is about both.
    languages: [
      { label: 'TypeScript', href: parla, current: !inBlood && site !== 'blog' },
      { label: 'Blood', href: blood, current: inBlood },
    ],
    repo: repos[site],
  };
};
