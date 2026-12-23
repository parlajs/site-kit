// JavaScript: Node imports it through parla's `site.ts`, and strips no types under `node_modules`.

const deployed = {
  parla: 'https://parlajs.github.io/parla/',
  blood: 'https://parlajs.github.io/parla-blood/',
  showcase: 'https://parlajs.github.io/parla-showcase/',
};

/** Each site's address, so their headers and sidebars link one another: in dev, its local server's. */
export const siteLinks = ({ dev, hostname = 'localhost' }) =>
  dev
    ? {
        parla: `http://${hostname}:4321/parla/`,
        blood: `http://${hostname}:4322/parla-blood/`,
        showcase: `http://${hostname}:5173/`,
      }
    : deployed;
