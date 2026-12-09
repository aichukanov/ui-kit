<script setup lang="ts">
import { computed, type Component } from 'vue';

/**
 * Метка: статус, категория, признак.
 *
 * Метка-переход («Осторожно» → раздел репутации) — `href` или `as`
 * (NuxtLink, RouterLink), как у KitButton и KitLink: корень становится
 * ссылкой, курсор, подчёркивание при наведении и фокус задаёт пакет.
 * Метка-действие (снять фильтр) — это кнопка: KitButton.
 *
 * truncate — длинная подпись обрезается многоточием по ширине контейнера.
 * Не по умолчанию: подпись тогда уходит в отдельную обёртку, и соседнее
 * содержимое слота (кнопка-крестик в метке фильтра) оказалось бы внутри
 * обрезаемого текста.
 */
const props = withDefaults(
	defineProps<{
		variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
		/** light — бледная заливка, solid — сплошная, plain — только контур. */
		appearance?: 'light' | 'solid' | 'plain';
		size?: 'small' | 'default' | 'large';
		round?: boolean;
		/** Обрезать длинную подпись многоточием. */
		truncate?: boolean;
		/** Адрес перехода: корень становится `<a href>`. */
		href?: string;
		/** Компонент-ссылка приложения; его `to` доезжает атрибутом. */
		as?: string | Component;
	}>(),
	{
		variant: 'default',
		appearance: 'light',
		size: 'default',
		round: false,
		truncate: false,
		href: undefined,
		as: undefined,
	},
);

const tag = computed(() => props.as ?? (props.href ? 'a' : 'span'));
const isLink = computed(() => tag.value !== 'span');
</script>

<template>
	<component
		:is="tag"
		:href="href"
		class="kit-tag"
		:class="[
			`kit-tag--variant-${variant}`,
			`kit-tag--${appearance}`,
			`kit-tag--size-${size}`,
			{
				'is-round': round,
				'kit-tag--link': isLink,
				'kit-tag--truncate': truncate,
			},
		]"
	>
		<span v-if="truncate" class="kit-tag__label"><slot /></span>
		<slot v-else />
	</component>
</template>

<style scoped>
/*
 * --kit-tag-fg берётся из *-solid, а не из базового --color-*: на бледной заливке
 * базовый success даёт 2.4:1, warning 2.1:1, danger 3.4:1 — ниже нормы AA
 * для мелкого текста. Element Plus красил именно базовым.
 */
.kit-tag {
	--kit-tag-fg: var(--kit-color-text-secondary);
	--kit-tag-bg: var(--kit-color-bg-tertiary);
	--kit-tag-border: var(--kit-color-border-secondary);
	--kit-tag-solid: var(--kit-color-text-secondary);

	display: inline-flex;
	align-items: center;
	gap: var(--kit-spacing-xs);
	box-sizing: border-box;
	border: var(--kit-border-width-thin) solid transparent;
	border-radius: var(--kit-border-radius-sm);
	font-weight: var(--kit-font-weight-medium);
	line-height: 1;
	white-space: nowrap;
}

.kit-tag--variant-primary {
	--kit-tag-fg: var(--kit-color-primary);
	--kit-tag-bg: var(--kit-color-primary-bg);
	--kit-tag-border: var(--kit-color-border-accent);
	--kit-tag-solid: var(--kit-color-primary-solid);
}

.kit-tag--variant-success {
	--kit-tag-fg: var(--kit-color-success-solid);
	--kit-tag-bg: var(--kit-color-success-bg);
	--kit-tag-border: var(--kit-color-success-border);
	--kit-tag-solid: var(--kit-color-success-solid);
}

.kit-tag--variant-warning {
	--kit-tag-fg: var(--kit-color-warning-solid);
	--kit-tag-bg: var(--kit-color-warning-bg);
	--kit-tag-border: var(--kit-color-warning-border);
	--kit-tag-solid: var(--kit-color-warning-solid);
}

.kit-tag--variant-danger {
	--kit-tag-fg: var(--kit-color-danger-solid);
	--kit-tag-bg: var(--kit-color-danger-bg);
	--kit-tag-border: var(--kit-color-danger-border);
	--kit-tag-solid: var(--kit-color-danger-solid);
}

/* === Размеры: метрики Element Plus === */
.kit-tag--size-small {
	height: 20px;
	padding: 0 var(--kit-spacing-sm);
	font-size: var(--kit-font-size-xs);
}

.kit-tag--size-default {
	height: 24px;
	padding: 0 var(--kit-spacing-md);
	font-size: var(--kit-font-size-xs);
}

.kit-tag--size-large {
	height: 32px;
	padding: 0 var(--kit-spacing-md);
	font-size: var(--kit-font-size-sm);
}

/*
 * Обрезка: у inline-flex голый текст — анонимный флекс-элемент, и
 * text-overflow на корне не срабатывает; поэтому подпись в своей обёртке.
 */
.kit-tag--truncate {
	max-width: 100%;
}

.kit-tag__label {
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	/* line-height 1 корня срезал бы выносные элементы букв */
	line-height: 1.2;
}

/* Метка-переход: подчёркивание на наведении — отклик нажимаемого */
.kit-tag--link {
	text-decoration: none;
	text-underline-offset: 0.15em;
	cursor: pointer;
}

.kit-tag--link:hover {
	text-decoration: underline;
}

.kit-tag--link:focus-visible {
	outline: 2px solid var(--kit-color-primary);
	outline-offset: 2px;
}

.kit-tag.is-round {
	border-radius: var(--kit-border-radius-pill);
}

/*
 * === appearance ===
 * light — без рамки: заливка сама очерчивает метку, а рамка поверх бледной
 * заливки (манера Element Plus) утяжеляла её и рябила в ряду из нескольких
 * меток. --kit-tag-border остаётся для plain.
 */
.kit-tag--light {
	background-color: var(--kit-tag-bg);
	color: var(--kit-tag-fg);
}

.kit-tag--solid {
	background-color: var(--kit-tag-solid);
	border-color: var(--kit-tag-solid);
	color: var(--kit-color-text-on-solid);
}

.kit-tag--plain {
	background-color: transparent;
	border-color: var(--kit-tag-fg);
	color: var(--kit-tag-fg);
}
</style>
