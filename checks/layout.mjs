import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { test } from 'node:test';

const require = createRequire(resolve('package.json'));
const { build } = require('vite');
const vue = require('@vitejs/plugin-vue');
const { chromium, expect } = require('@playwright/test');

test('Размеры контролов, перенос заголовка и узкая пагинация', async (t) => {
	const root = resolve(import.meta.dirname, '../src');
	const built = await build({
		configFile: false,
		logLevel: 'error',
		plugins: [vue()],
		build: {
			write: false,
			lib: { entry: resolve(root, 'index.ts'), name: 'Kit', formats: ['iife'] },
			rollupOptions: { external: ['vue'], output: { globals: { vue: 'Vue' } } },
		},
	});
	const { output } = Array.isArray(built) ? built[0] : built;
	const browser = await chromium.launch();
	t.after(() => browser.close());
	for (const hasTouch of [false, true]) {
		const page = await browser.newPage({
			viewport: { width: hasTouch ? 320 : 900, height: 800 },
			hasTouch,
		});
		await page.setContent(
			'<html lang="ru"><body><div id="app"></div></body></html>',
		);
		await page.addStyleTag({
			content: await readFile(resolve(root, 'styles/tokens.css'), 'utf8'),
		});
		await page.addStyleTag({
			content: output.find(
				(file) => file.type === 'asset' && file.fileName.endsWith('.css'),
			).source,
		});
		await page.addScriptTag({
			path: require.resolve('vue/dist/vue.global.prod.js'),
		});
		await page.addScriptTag({
			content: output.find((file) => file.type === 'chunk').code,
		});
		await page.evaluate(() => {
			const {
				KitTextField,
				KitSelect,
				KitButton,
				KitPagination,
				KitLink,
				KitActionMenu,
			} = window.Kit;
			window.Vue.createApp({
				components: {
					KitTextField,
					KitSelect,
					KitButton,
					KitPagination,
					KitLink,
					KitActionMenu,
				},
				data: () => ({
					options: [{ label: 'Подгорица', value: 1 }],
					selected: [1],
					disabled: false,
					query: '',
				}),
				template: `
					<div id="controls">
						<KitTextField v-model="query" />
						<KitSelect multiple :options="options" v-model="selected" :disabled="disabled" />
						<KitButton @click="disabled=true">Заблокировать</KitButton>
					</div>
					<KitPagination :total="50" :current-page="1" />
					<KitLink variant="heading" href="#" style="width: 9em">
						Аланинаминотрансфераза<template #icon>→</template>
					</KitLink>
					<KitActionMenu block :options="options" :label="'Меню'.repeat(50)" />
				`,
			}).mount('#app');
		});
		const controls = page.locator('#controls');
		const heights = () =>
			controls.evaluate((el) =>
				Array.from(
					el.children,
					(child) => child.getBoundingClientRect().height,
				),
			);
		const height = hasTouch ? 40 : 32;
		expect(await heights()).toEqual([height, height, height]);
		await controls.getByRole('textbox').fill('Название');
		await controls.getByRole('button', { name: 'Заблокировать' }).click();
		await expect(controls.getByRole('combobox')).toBeDisabled();
		await expect(controls.locator('.kit-select__tag-remove')).toHaveCount(0);
		expect(await heights()).toEqual([height, height, height]);
		const overflow = await page
			.locator('.kit-pagination')
			.evaluate((el) => el.scrollWidth - el.clientWidth);
		expect(overflow).toBe(0);
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth - innerWidth,
			),
		).toBe(0);
		const together = await page
			.locator('.kit-link__arrow')
			.evaluate((arrow) => {
				const text = document.createRange();
				text.selectNodeContents(arrow.parentNode);
				text.setEndBefore(arrow);
				const last = Array.from(text.getClientRects()).at(-1);
				const icon = arrow.getBoundingClientRect();
				return last.bottom > icon.top && last.top < icon.bottom;
			});
		expect(together).toBe(true);
		await page.close();
	}
});
