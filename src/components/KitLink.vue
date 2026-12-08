<script setup lang="ts">
import type { Component } from 'vue';

/**
 * Ссылка в тексте. Цвет, подчёркивание, ховер и фокус живут здесь, а не
 * копией `a { color: … }` в каждом компоненте приложения: глобального цвета
 * ссылок нет, и ссылка, которой стиль забыли, становилась браузерно-синей,
 * а после перехода — фиолетовой.
 *
 * Измерения — по словарю пакета:
 *  - variant — цвет: primary (акцент) или default (вторичный текст,
 *    например «Договор до …» рядом с основной ссылкой),
 *  - size — default: ссылка в строке текста, переносится вместе с ним;
 *    large: ссылка отдельной строкой с целью нажатия 40 px, как у
 *    KitButton size="large".
 *
 * Переход по роутеру — через `as` (NuxtLink, RouterLink), как у KitButton:
 * своего роутинга у пакета нет. Действие без перехода — KitButton, не ссылка.
 */
withDefaults(
	defineProps<{
		variant?: 'default' | 'primary';
		size?: 'default' | 'large';
		href?: string;
		/** Компонент-ссылка приложения; его `to` доезжает атрибутом. */
		as?: string | Component;
	}>(),
	{ variant: 'primary', size: 'default', href: undefined, as: 'a' },
);
</script>

<template>
	<component
		:is="as"
		:href="href"
		class="kit-link"
		:class="[`kit-link--variant-${variant}`, `kit-link--size-${size}`]"
	>
		<slot />
	</component>
</template>

<style scoped>
.kit-link {
	/* 6.29:1 на bg-primary; ховер primary-dark — 9.93:1 */
	--kit-link-color: var(--kit-color-primary);
	--kit-link-color-hover: var(--kit-color-primary-dark);

	color: var(--kit-link-color);
	text-decoration: underline;
	text-underline-offset: 0.15em;
	border-radius: var(--kit-border-radius-sm);
	transition: color var(--kit-transition-fast);
}

/* Вторичный текст 7.58:1; на ховере ссылка проявляет акцент */
.kit-link--variant-default {
	--kit-link-color: var(--kit-color-text-secondary);
	--kit-link-color-hover: var(--kit-color-primary);
}

/* Посещённая ссылка цвет не меняет: иначе вернётся браузерный фиолетовый */
.kit-link:visited {
	color: var(--kit-link-color);
}

.kit-link:hover {
	color: var(--kit-link-color-hover);
}

.kit-link:focus-visible {
	outline: 2px solid var(--kit-color-primary);
	outline-offset: 2px;
}

.kit-link--size-large {
	display: inline-flex;
	align-items: center;
	box-sizing: border-box;
	min-height: 40px;
}
</style>
