import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      // Ignore stray/locked media files in the project root (e.g. Advertise.mp4),
      // which otherwise crash the watcher with EBUSY while open in another program.
      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : { ignored: ['**/Advertise.mp4', '**/*.mov', '**/~$*'] },
    },
  };
});
