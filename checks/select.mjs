// Запускать из приложения с Vite, Vue и Playwright. Пакет не ставит
// собственную копию Vue и для проверки использует зависимости потребителя.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { test } from 'node:test';

const require = createRequire(resolve('package.json'));
const { build } = require('vite');
const vue = require('@vitejs/plugin-vue');
const { chromium, expect } = require('@playwright/test');

test('KitSelect обновляет строку без смены ключа и поддерживает #selection', async (t) => {
	const built = await build({
		configFile: false,
		logLevel: 'error',
		plugins: [vue()],
		build: {
			write: false,
			lib: {
				entry: resolve(import.meta.dirname, '../src/components/KitSelect.vue'),
				name: 'KitSelect',
				formats: ['iife'],
			},
			rollupOptions: { external: ['vue'], output: { globals: { vue: 'Vue' } } },
		},
	});
	const { output } = Array.isArray(built) ? built[0] : built;
	const browser = await chromium.launch();
	t.after(() => browser.close());
	const page = await browser.newPage();
	await page.setContent('<div id="app"></div>');
	await page.addStyleTag({
		content: output.find((file) => file.fileName.endsWith('.css')).source,
	});
	await page.addScriptTag({
		path: require.resolve('vue/dist/vue.global.prod.js'),
	});
	await page.addScriptTag({
		content: output.find((file) => file.type === 'chunk').code,
	});
	await page.evaluate(() => {
		const { createApp, ref } = window.Vue;
		const options = ref([
			{ value: 1, label: 'A' },
			{ value: 2, label: 'B' },
		]);
		const selected = ref([1, 2]);
		window.options = options;
		createApp({
			components: { KitSelect: window.KitSelect },
			setup: () => ({ options, selected }),
			template: `
				<KitSelect v-model="selected" :options="options" multiple :max-tags="1">
					<template #selection="{ options }">
						<output>{{ options.map(o => o.label).join(', ') }}</output>
					</template>
				</KitSelect>
			`,
		}).mount('#app');
	});

	const field = page.getByRole('combobox');
	await field.press('Enter');
	const first = page.getByRole('option').first();
	await expect(first).toHaveAttribute('aria-selected', 'true');
	await page.evaluate(() => {
		const [a, b] = window.options.value;
		window.options.value = [{ ...a, disabled: true }, b];
	});
	await expect(first).toHaveAttribute('aria-disabled', 'true');
	await first.dispatchEvent('click');
	await expect(page.locator('output')).toHaveText('A, B');
	await page.evaluate(() => {
		window.options.value[0].label = 'AA';
	});
	await expect(first).toHaveText('AA');
	await expect(first).toHaveAttribute('title', 'AA');
	await page.evaluate(() => {
		window.options.value[0].disabled = false;
	});
	await expect(first).not.toHaveAttribute('aria-disabled', 'true');
	await first.click();
	await expect(page.locator('output')).toHaveText('B');
	await field.press('Escape');
	await expect(field).toBeFocused();
	await expect(page.getByRole('listbox')).toHaveCount(0);
});
