import basicSssl from '@vitejs/plugin-basic-ssl';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

/** @see https://vitejs.dev/config */
export default defineConfig({
    plugins: [react(), tsconfigPaths(), basicSssl()],
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    framework: ['react', 'react-dom', 'react-dom/client', 'react-router'],
                },
            },
        },
    },
    server: {
        watch: {
            usePolling: true,
            interval: 350,
            ignored: ['**/.pnpm-store/**', '**/test-results/**', '**/playwright-report/**'],
        },
        host: true,
        /** @see https://v4.vitejs.dev/config/server-options.html#server-https */
        https: true,
        strictPort: true,
        port: 5173,
    },
});
