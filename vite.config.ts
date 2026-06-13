import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
  plugins: [sveltekit()],
  // The Typst worker uses dynamic imports (code-splitting), which require an
  // ES-module worker. The worker is already created with { type: 'module' }.
  worker: {
    format: 'es'
  }
});
