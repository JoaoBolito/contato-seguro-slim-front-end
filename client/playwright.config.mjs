import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',
    workers: 1,
    timeout: 120000,
    expect: { timeout: 25000 },
    use: {
        baseURL: process.env.CS_PREVIEW === 'local' ? 'http://127.0.0.1:15101' : 'https://localhost:15100',
        ignoreHTTPSErrors: true,
        viewport: { width: 1366, height: 768 },
        locale: 'pt-BR',
        reducedMotion: 'reduce',
    },
});
