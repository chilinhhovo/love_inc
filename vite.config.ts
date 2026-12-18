import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

export default defineConfig({
	plugins: [
		sveltekit({
			// Fully static output: the experience runs offline on an exhibition kiosk
			// or from any static host. No server, no database, no external services.
			adapter: adapter({ fallback: '404.html' }),
			paths: { base }
		})
	]
});
