import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	build: {
		sourcemap: true
	},
	server: {
		sourcemapIgnoreList: false
	},
	assetsInclude: ['**/*.ttf', '**/*.woff', '**/*.woff2']
});
