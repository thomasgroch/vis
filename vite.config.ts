import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';
import { execSync } from 'node:child_process';

const gitRevision = execSync('git rev-parse --short HEAD').toString().trim();

export default defineConfig(({ mode }) => {
  const isElectron = mode === 'electron';
  
  return {
    base: isElectron ? './' : '/vis',
    root: 'app',
    plugins: [
      vue(),
      ...(isElectron
        ? [
            electron([
              {
                // Main-Process entry file of the Electron App.
                entry: '../electron/main.ts',
                onstart(options) {
                  if (options.startup) {
                    options.startup();
                  }
                },
                vite: {
                  build: {
                    sourcemap: true,
                    minify: false,
                    outDir: '../dist-electron/main',
                  },
                },
              },
              {
                entry: '../electron/preload.ts',
                onstart(options) {
                  // Notify the Renderer-Process to reload the page when the Preload-Scripts build is complete,
                  // instead of restarting the entire Electron App.
                  options.reload();
                },
                vite: {
                  build: {
                    sourcemap: true,
                    minify: false,
                    outDir: '../dist-electron/preload',
                  },
                },
              },
            ]),
            renderer(),
          ]
        : []),
    ],
    worker: {
      format: 'es',
    },
    define: {
      __GIT_REVISION__: JSON.stringify(gitRevision),
      __IS_ELECTRON__: JSON.stringify(isElectron),
    },
    build: {
      outDir: '../dist',
      emptyOutDir: true,
    },
    clearScreen: false,
  };
});
