/** Starlight's `expressiveCode`: code on the page's own background. */
export const expressiveCode = {
  themes: ['github-dark-dimmed' as const, 'github-light' as const],
  styleOverrides: {
    codeBackground: 'var(--sl-color-black)',
    borderColor: 'var(--sl-color-gray-5)',
    borderRadius: '0.75rem',
    frames: { shadowColor: 'transparent', editorTabBarBackground: 'var(--sl-color-gray-7)' },
  },
};
