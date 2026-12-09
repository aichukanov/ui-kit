<script setup lang="ts">
import type { Component } from 'vue';

/**
 * Настоящий переход видом ссылки: `<a href>`. Действие без перехода —
 * `KitButton appearance="link"` (псевдоссылка, `<button>`).
 *
 * Цвет, подчёркивание, ховер и фокус живут здесь, а не копией
 * `a { color: … }` в каждом компоненте приложения: глобального цвета
 * ссылок нет, и ссылка, которой стиль забыли, становилась браузерно-синей,
 * а после перехода — фиолетовой.
 *
 * Измерения — по словарю пакета:
 *  - variant — цвет: primary (акцент) или default (вторичный текст,
 *    например «Договор до …» рядом с основной ссылкой),
 *  - size — default: ссылка в строке текста, шрифт и вес берёт от него;
 *    large: ссылка отдельной строкой рядом с кнопками — метрики
 *    KitButton size="large" (шрифт sm, вес medium, цель нажатия 40 px).
 *
 * Вид ссылки целиком задаёт пакет: приложение не правит ей шрифт, вес и
 * цвет. Выглядит плохо — правится здесь.
 *
 * Иконка перед текстом — проп `icon` или слот `#icon`, как у KitButton.
 * Только у ссылки, стоящей отдельно: внутри предложения иконка ломает
 * межстрочный интервал. Ссылка с иконкой не переносится вместе с текстом
 * (inline-flex), иконка не подчёркивается и скрыта от скринридера.
 *
 * standalone — ссылка стоит отдельно (строка списка, заголовок пункта), а не
 * внутри предложения: цель нажатия не меньше 24 px (WCAG 2.5.8). Ссылке в
 * тексте это не нужно — её высоту задаёт строка, и норма её освобождает.
 *
 * Переход по роутеру — через `as` (NuxtLink, RouterLink), как у KitButton:
 * своего роутинга у пакета нет.
 */
withDefaults(
	defineProps<{
		variant?: 'default' | 'primary';
		size?: 'default' | 'large';
		/** Ссылка вне предложения: высота не меньше 24 px. */
		standalone?: boolean;
		href?: string;
		/** Компонент-ссылка приложения; его `to` доезжает атрибутом. */
		as?: string | Component;
		/** Иконка перед текстом. Альтернатива — слот #icon. */
		icon?: Component;
	}>(),
	{
		variant: 'primary',
		size: 'default',
		standalone: false,
		href: undefined,
		as: 'a',
		icon: undefined,
	},
);
</script>

<template>
	<component
		:is="as"
		:href="href"
		class="kit-link"
		:class="[
			`kit-link--variant-${variant}`,
			`kit-link--size-${size}`,
			{
				'kit-link--with-icon': icon || $slots.icon,
				'kit-link--standalone': standalone,
			},
		]"
	>
		<span v-if="icon || $slots.icon" class="kit-link__icon" aria-hidden="true">
			<slot name="icon"><component :is="icon" /></slot>
		</span>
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

/*
 * large — ссылка отдельной строкой рядом с кнопками: метрики KitButton
 * size="large" (шрифт sm, вес medium, высота 40 px), чтобы сайту не
 * подгонять их самому. Высота набирается отступами, а не центровкой:
 * текст в две строки растёт вниз, сохраняя поля сверху и снизу.
 */
.kit-link--size-large {
	display: inline-flex;
	align-items: flex-start;
	box-sizing: border-box;
	min-height: 40px;
	padding-block: max(0px, calc((40px - 1lh) / 2));
	font-size: var(--kit-font-size-sm);
	font-weight: var(--kit-font-weight-medium);
}

/*
 * Отдельная ссылка — 24 px по WCAG 2.5.8. Текст по центру высоты: в две
 * строки ссылка просто растёт. large и так выше.
 */
.kit-link--standalone {
	display: inline-flex;
	align-items: center;
	box-sizing: border-box;
	min-height: 24px;
}

/*
 * Промежуток — отступом, а не пробелом: пробел подчёркивался бы. Иконка
 * стоит по первой строке текста: обёртка высотой в строку (1lh), иконка
 * в ней по центру — длинная ссылка переносится, а иконка не съезжает
 * к середине абзаца.
 */
.kit-link--with-icon {
	display: inline-flex;
	align-items: flex-start;
	gap: var(--kit-spacing-xs);
}

.kit-link__icon {
	display: inline-flex;
	align-items: center;
	flex-shrink: 0;
	height: 1lh;
}

/*
 * Размер иконки задаёт ссылка, а не иконка: у наборов иконок в приложениях
 * свои размеры по умолчанию (в docta — 24 px), и без этого иконка не
 * совпадала бы с текстом. CSS сильнее атрибутов width/height у svg.
 * Размер — на самой svg, а не font-size обёртки: иначе 1lh обёртки
 * считался бы от увеличенного шрифта и иконка уезжала бы с линии текста.
 * :deep, а не :slotted — корень компонента-иконки в слоте метки слота не
 * получает, и :slotted(svg) его не находит (проверено на docta).
 * Селектор ограничен собственной обёрткой кита.
 */
.kit-link__icon > :deep(svg) {
	width: 1.15em;
	height: 1.15em;
}
</style>
