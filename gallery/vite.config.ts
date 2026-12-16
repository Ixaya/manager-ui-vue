import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'node:path';

/**
 * The gallery: the "Storybook or equivalent" the card asks for.
 *
 * It is a real page, built from the same components that ship, with every
 * variant, every one of the four states, a light/dark switch and the token table.
 * A static build of it is what gets published.
 */
export default defineConfig({
  root: resolve(__dirname),
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      // Longest key first: `@ixaya/manager-ui-vue/css` must not be rewritten to
      // `src/index.ts/css` by the entry alias below.
      '@ixaya/manager-ui-vue/css': resolve(__dirname, '../src/styles/parts.css'),
      '@ixaya/manager-ui-vue': resolve(__dirname, '../src/index.ts'),
    },
  },
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
  },
});
