// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  vite: {
    build: {
      // Keeps CSS and JavaScript readable for older iPhones.
      target: ["safari13", "chrome80", "firefox78", "edge88"],
      cssTarget: ["safari13", "chrome80", "firefox78", "edge88"],
    },
  },
});
