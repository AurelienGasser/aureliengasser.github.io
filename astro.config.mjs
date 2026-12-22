import { defineConfig } from 'astro/config';
import expressiveCode from 'astro-expressive-code';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import rehypeFigureTitle from 'rehype-figure-title';

// rehype-figure-title builds the <figcaption> from an image's `title`
// attribute. Our posts carry their captions in `alt`, so copy it across.
function rehypeAltAsTitle() {
  return (tree) => {
    const walk = (node) => {
      if (node.tagName === 'img' && node.properties) {
        const { alt, title } = node.properties;
        if (!title && alt) node.properties.title = alt;
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

export default defineConfig({
  site: 'https://aureliengasser.github.io',
  trailingSlash: 'always',
  redirects: {
  },
  integrations: [
    expressiveCode({
      themes: ['github-light', 'tokyo-night'],
      themeCssSelector: (theme) =>
        theme.type === 'dark' ? '[data-theme="dark"]' : '[data-theme="light"]',
      useDarkModeMediaQuery: false,
      styleOverrides: {
        borderRadius: '0.5rem',
        codeFontFamily: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace",
        codeFontSize: '0.875rem',
        codeLineHeight: '1.6',
        uiFontFamily: "'Space Grotesk Variable', system-ui, sans-serif",
        frames: { shadowColor: 'transparent' },
      },
    }),
    mdx(),
    sitemap(),
  ],
  markdown: {
    rehypePlugins: [
      rehypeAltAsTitle,
      rehypeFigureTitle,
    ],
  },
});
