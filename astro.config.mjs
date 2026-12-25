import { defineConfig } from 'astro/config';
import expressiveCode from 'astro-expressive-code';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import rehypeFigureTitle from 'rehype-figure-title';

// rehype-figure-title builds the <figcaption> from an image's `title`
// attribute. Our posts carry their captions in `alt`, so copy it across.
// It also reads `alt` after a `|` as the figure's class list, so strip that
// part off before it becomes the caption text.
function rehypeAltAsTitle() {
  return (tree) => {
    const walk = (node) => {
      if (node.tagName === 'img' && node.properties) {
        const { alt, title } = node.properties;
        if (!title && alt) {
          const caption = alt.split('|')[0].trim();
          if (caption) node.properties.title = caption;
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// Videos use the same markdown syntax as images: ![Caption|w-50](/clip.mp4).
// rehype-figure-title has already wrapped them in a <figure> with a
// <figcaption> by this point, so just swap the <img> for a <video>.
const VIDEO_EXT = /\.(mp4|webm|ogv|mov|m4v)$/i;

function rehypeVideoFigures() {
  return (tree) => {
    const walk = (node) => {
      if (node.tagName === 'img' && VIDEO_EXT.test(node.properties?.src ?? '')) {
        node.tagName = 'video';
        node.properties = {
          src: node.properties.src + '#t=0.1',
          controls: true,
          preload: 'metadata',
          playsInline: true,
        };
        node.children = [];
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
      rehypeVideoFigures,
    ],
  },
});
