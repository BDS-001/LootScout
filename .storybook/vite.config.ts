import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			'webextension-polyfill': fileURLToPath(new URL('./browserStub.ts', import.meta.url)),
		},
	},
});
