<script setup lang="ts">
import { computed, useAttrs, useSlots, type Component } from 'vue';
import KitIconSpinner from '../icons/icon-spinner.vue';

/**
 * Кнопка дизайн-системы. Два независимых измерения:
 *  - variant — смысл действия (цвет),
 *  - appearance — вес оформления (заливка / контур / без рамки / ссылка).
 *
 * `type` здесь означает то же, что в HTML (button|submit|reset), а не вариант
 * оформления, как в Element Plus. Это сознательно: в проекте уже встречались
 * `<el-button type="submit">`, которые молча НЕ отправляли форму.
 *
 * Действие-переход («все отзывы», «к списку услуг») — это НЕ кнопка, а `<a>`:
 * иначе краулер туда не попадёт, а «открыть в новой вкладке» и копирование
 * адреса не сработают. Поэтому `href` переключает корневой элемент на `<a>`,
 * а `as` позволяет отдать его компоненту-ссылке приложения (`NuxtLink`,
 * `RouterLink`) — своего роутинга у пакета нет и быть не может.
 *
 * `appearance="link"` — псевдоссылка: `<button>` видом ссылки, выполняет код
 * и никуда не ведёт. С `href`/`as` не сочетается: переход видом ссылки —
 * `KitLink`.
 */
const props = withDefaults(
	defineProps<{
		variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
		appearance?: 'solid' | 'plain' | 'text' | 'link';
		/**
		 * small 24 · default 32 (40 на тач-экране) · large 40 · xl 48 px.
		 * xl — крупное главное действие: «Позвонить», вход через соцсети.
		 */
		size?: 'small' | 'default' | 'large' | 'xl';
		type?: 'button' | 'submit' | 'reset';
		/** Адрес перехода: корень становится `<a href>`. */
		href?: string;
		/**
		 * Чем рендерить корень вместо `<a>`: компонент-ссылка приложения.
		 * Его собственные пропы (`to` у NuxtLink) передаются как обычные
		 * атрибуты и доезжают через fallthrough.
		 */
		as?: string | Component;
		loading?: boolean;
		disabled?: boolean;
		round?: boolean;
		block?: boolean;
		/**
		 * Квадрат: ширина равна высоте. Кнопка из одной иконки квадратная сама;
		 * проп — для короткой подписи в один знак (буква алфавитного указателя).
		 */
		square?: boolean;
		/**
		 * start — кнопка-строка: подпись слева и переносится, высота растёт
		 * по содержимому (не меньше высоты размера). Для пунктов списка,
		 * строк-разделов и ссылок с длинной подписью.
		 */
		align?: 'center' | 'start';
		/**
		 * Кнопка парит над содержимым (поверх карты, у края экрана): крупная
		 * тень отделяет её от любого фона под ней.
		 */
		elevated?: boolean;
		/** Иконка перед текстом. Альтернатива — слот #icon. */
		icon?: Component;
		/** Иконка после текста: стрелка перехода. Слот — #icon-right. */
		iconRight?: Component;
	}>(),
	{
		variant: 'default',
		appearance: 'solid',
		size: 'default',
		type: 'button',
		href: undefined,
		as: undefined,
		loading: false,
		disabled: false,
		round: false,
		block: false,
		square: false,
		align: 'center',
		elevated: false,
		icon: undefined,
		iconRight: undefined,
	},
);

const isDisabled = computed(() => props.disabled || props.loading);

/*
 * Кнопка без подписи — иконка — квадратная: цель нажатия равна высоте
 * кнопки, а не ширине глифа. Раньше каждое приложение добивалось этого
 * своим `width: 40px; padding: 0` на месте.
 */
const slots = useSlots();
const isSquare = computed(() => props.square || !slots.default);

/**
 * Выключенная ссылка — это `<a>` БЕЗ адреса и без компонента-ссылки.
 *
 * Атрибута `disabled` у ссылки нет, а гасить переход своим обработчиком
 * ненадёжно: порядок с внутренним обработчиком `NuxtLink`/`RouterLink`
 * ничем не гарантирован, и клик мог бы пройти. Без `href` элемент инертен
 * по самой разметке — ни клика, ни фокуса, ни «открыть в новой вкладке».
 * Состояние при этом озвучивается `aria-disabled`.
 */
const tag = computed(() => {
	const linkTag = props.as ?? (props.href ? 'a' : 'button');
	if (linkTag === 'button') return 'button';
	return isDisabled.value ? 'a' : linkTag;
});
const isButton = computed(() => tag.value === 'button');

/*
 * Пропы компонента-ссылки (`to` у NuxtLink) приезжают сюда обычными
 * атрибутами. У выключенной ссылки корень — простой `<a>`, и `to` на нём
 * осел бы в DOM невалидным атрибутом (`to="[object Object]"`), поэтому его
 * здесь отбрасываем.
 */
defineOptions({ inheritAttrs: false });

const attrs = useAttrs();
const rootAttrs = computed(() => {
	if (isButton.value || !isDisabled.value) return attrs;
	const { to: _to, ...rest } = attrs;
	return rest;
});
</script>

<template>
	<component
		:is="tag"
		v-bind="rootAttrs"
		class="kit-button"
		:class="[
			`kit-button--variant-${variant}`,
			`kit-button--${appearance}`,
			`kit-button--size-${size}`,
			{
				'kit-button--align-start': align === 'start',
				'is-round': round,
				'is-block': block,
				'is-elevated': elevated,
				'is-square': isSquare,
				'is-disabled': isDisabled,
			},
		]"
		:type="isButton ? type : undefined"
		:href="isButton || isDisabled ? undefined : href"
		:disabled="isButton ? isDisabled : undefined"
		:aria-disabled="!isButton && isDisabled ? 'true' : undefined"
		:aria-busy="loading || undefined"
	>
		<span v-if="loading" class="kit-button__icon">
			<KitIconSpinner />
		</span>
		<span v-else-if="icon || $slots.icon" class="kit-button__icon">
			<slot name="icon"><component :is="icon" /></slot>
		</span>
		<span v-if="$slots.default" class="kit-button__label"><slot /></span>
		<span
			v-if="iconRight || $slots['icon-right']"
			class="kit-button__icon kit-button__icon--right"
		>
			<slot name="icon-right"><component :is="iconRight" /></slot>
		</span>
	</component>
</template>

<style scoped>
/*
 * Цвета варианта живут в четырёх переменных --btn-*, а правила оформления
 * (solid/plain/text/link) написаны один раз поверх них. Добавить вариант =
 * добавить один блок переменных, а не четыре набора правил.
 */
.kit-button {
	--kit-button-fill: var(--kit-color-bg-primary);
	--kit-button-fill-hover: var(--kit-color-bg-secondary);
	--kit-button-fill-active: var(--kit-color-bg-tertiary);
	--kit-button-accent: var(--kit-color-text-secondary);
	/* Бледная подложка варианта: ховер контурных и текстовых кнопок */
	--kit-button-tint: var(--kit-color-bg-tertiary);

	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--kit-spacing-sm);
	box-sizing: border-box;
	border: var(--kit-border-width-thin) solid transparent;
	border-radius: var(--kit-border-radius-md);
	font-family: inherit;
	font-weight: var(--kit-font-weight-medium);
	line-height: 1;
	white-space: nowrap;
	text-decoration: none;
	cursor: pointer;
	transition:
		background-color var(--kit-transition-base),
		border-color var(--kit-transition-base),
		color var(--kit-transition-base),
		box-shadow var(--kit-transition-base);
}

.kit-button--variant-primary {
	--kit-button-fill: var(--kit-color-primary-solid);
	--kit-button-fill-hover: var(--kit-color-primary-solid-hover);
	--kit-button-fill-active: var(--kit-color-primary-solid-active);
	--kit-button-accent: var(--kit-color-primary);
	--kit-button-tint: var(--kit-color-primary-bg);
}

.kit-button--variant-success {
	--kit-button-fill: var(--kit-color-success-solid);
	--kit-button-fill-hover: var(--kit-color-success-solid-hover);
	--kit-button-fill-active: var(--kit-color-success-solid-active);
	--kit-button-accent: var(--kit-color-success-solid);
	--kit-button-tint: var(--kit-color-success-bg);
}

.kit-button--variant-warning {
	--kit-button-fill: var(--kit-color-warning-solid);
	--kit-button-fill-hover: var(--kit-color-warning-solid-hover);
	--kit-button-fill-active: var(--kit-color-warning-solid-active);
	--kit-button-accent: var(--kit-color-warning-solid);
	--kit-button-tint: var(--kit-color-warning-bg);
}

.kit-button--variant-danger {
	--kit-button-fill: var(--kit-color-danger-solid);
	--kit-button-fill-hover: var(--kit-color-danger-solid-hover);
	--kit-button-fill-active: var(--kit-color-danger-solid-active);
	--kit-button-accent: var(--kit-color-danger-solid);
	--kit-button-tint: var(--kit-color-danger-bg);
}

/* Обводка снаружи рамки: на сплошной заливке контур внутри неразличим */
.kit-button:focus-visible {
	outline: 2px solid var(--kit-color-primary);
	outline-offset: 2px;
}

/* У `<a>` атрибута `disabled` нет — состояние несёт класс (см. onClick) */
.kit-button:disabled,
.kit-button.is-disabled {
	cursor: not-allowed;
	opacity: 0.55;
}

.kit-button.is-block {
	display: flex;
	width: 100%;
}

.kit-button.is-square {
	aspect-ratio: 1;
	padding-inline: 0;
}

.kit-button.is-round {
	border-radius: var(--kit-border-radius-pill);
}

/* Нажатие гасит тень, как у solid: правило :active сильнее */
.kit-button.is-elevated {
	box-shadow: var(--kit-shadow-lg);
}

.kit-button__icon {
	display: inline-flex;
	align-items: center;
	font-size: 1.15em;
}

/*
 * Стрелка перехода подаётся вперёд на ховере — только у безрамочных весов:
 * у залитой кнопки сдвиг внутри прямоугольника читается как дрожание.
 */
.kit-button--text .kit-button__icon--right,
.kit-button--link .kit-button__icon--right {
	transition: transform var(--kit-transition-base);
}

.kit-button--text:hover:not(:disabled, .is-disabled) .kit-button__icon--right,
.kit-button--link:hover:not(:disabled, .is-disabled) .kit-button__icon--right {
	transform: translateX(2px);
}

@media (prefers-reduced-motion: reduce) {
	.kit-button__icon--right {
		transition: none;
		transform: none !important;
	}
}

/*
 * === Размеры: метрики Element Plus, чтобы миграция не двигала вёрстку ===
 * Высота живёт в --kit-button-height: её же берёт min-height кнопки-строки.
 */
.kit-button--size-small {
	--kit-button-height: 24px;
	height: var(--kit-button-height);
	padding: 0 11px;
	font-size: var(--kit-font-size-xs);
	border-radius: var(--kit-border-radius-sm);
}

.kit-button--size-default {
	--kit-button-height: 32px;
	height: var(--kit-button-height);
	padding: 0 15px;
	font-size: var(--kit-font-size-sm);
}

.kit-button--size-large {
	--kit-button-height: 40px;
	height: var(--kit-button-height);
	padding: 0 19px;
	font-size: var(--kit-font-size-sm);
}

.kit-button--size-xl {
	--kit-button-height: 48px;
	height: var(--kit-button-height);
	padding: 0 var(--kit-spacing-xl);
	font-size: var(--kit-font-size-base);
}

/*
 * Пальцем в 32 px не попасть: на тач-экране обычная кнопка — 40 px, как
 * large. Мышь (pointer: fine) оставляет плотные 32.
 */
@media (pointer: coarse) {
	.kit-button--size-default {
		--kit-button-height: 40px;
	}
}

/* === appearance: solid — залитая кнопка === */
.kit-button--solid {
	background-color: var(--kit-button-fill);
	border-color: var(--kit-button-fill);
	color: var(--kit-color-text-on-solid);
	/* Едва заметная контактная тень отделяет кнопку от карточки того же
	   тона; у text/link её нет — они часть текста, а не объект */
	box-shadow: var(--kit-shadow-xs);
}

.kit-button--solid:hover:not(:disabled, .is-disabled) {
	background-color: var(--kit-button-fill-hover);
	border-color: var(--kit-button-fill-hover);
}

.kit-button--solid:active:not(:disabled, .is-disabled) {
	background-color: var(--kit-button-fill-active);
	border-color: var(--kit-button-fill-active);
	box-shadow: none;
}

/*
 * variant="default" не имеет своего цвета, поэтому его сплошной вид — это
 * белая кнопка с рамкой. Ховер нейтральный (на полтона темнее), а не
 * индиго, как у Element Plus: второстепенная кнопка не должна при наведении
 * притворяться главной.
 */
.kit-button--solid.kit-button--variant-default,
.kit-button--plain.kit-button--variant-default {
	background-color: var(--kit-color-bg-primary);
	border-color: var(--kit-color-border-primary);
	color: var(--kit-color-text-secondary);
}

.kit-button--solid.kit-button--variant-default:hover:not(
		:disabled,
		.is-disabled
	),
.kit-button--plain.kit-button--variant-default:hover:not(
		:disabled,
		.is-disabled
	) {
	background-color: var(--kit-color-bg-secondary);
	border-color: var(--kit-color-text-light);
	color: var(--kit-color-text-heading);
}

.kit-button--solid.kit-button--variant-default:active:not(
		:disabled,
		.is-disabled
	),
.kit-button--plain.kit-button--variant-default:active:not(
		:disabled,
		.is-disabled
	) {
	background-color: var(--kit-color-bg-tertiary);
	border-color: var(--kit-color-text-light);
	color: var(--kit-color-text-heading);
}

/*
 * === appearance: plain — контур, при наведении подсвечивается бледной
 * подложкой своего цвета. Полная заливка на ховере (манера Element Plus)
 * превращала контурную кнопку в сплошную — два веса становились
 * неразличимы ровно в момент, когда пользователь на них смотрит.
 */
.kit-button--plain {
	background-color: var(--kit-color-bg-primary);
	border-color: var(--kit-button-accent);
	color: var(--kit-button-accent);
}

.kit-button--plain:hover:not(:disabled, .is-disabled) {
	background-color: var(--kit-button-tint);
}

.kit-button--plain:active:not(:disabled, .is-disabled) {
	background-color: var(--kit-button-tint);
	border-color: var(--kit-button-fill-active);
	color: var(--kit-button-fill-active);
}

/*
 * === appearance: text — без рамки и фона ===
 * Боковой отступ 8 px на всех размерах: подпись стоит почти вровень с
 * текстом колонки, а подложка ховера облегает её. Отступ залитой кнопки
 * (15/19 px) у текстовой читался как сдвиг внутрь.
 */
.kit-button--text {
	padding-inline: var(--kit-spacing-sm);
	background-color: transparent;
	border-color: transparent;
	color: var(--kit-button-accent);
}

.kit-button--text:hover:not(:disabled, .is-disabled) {
	background-color: var(--kit-button-tint);
}

.kit-button--text:active:not(:disabled, .is-disabled) {
	color: var(--kit-button-fill-active);
}

/* У default fill-active — светлая подложка (bg-tertiary), а не тёмный тон
   цвета: текст на нажатии почти исчезал. Темнеет, как у plain default. */
.kit-button--text.kit-button--variant-default:active:not(
		:disabled,
		.is-disabled
	) {
	color: var(--kit-color-text-heading);
}

/*
 * Текущий пункт — раздел в меню шапки, вкладка, выбранный пункт меню:
 * бледная подложка и тёмный акцент. Состояние берётся из aria-current,
 * поэтому вид и озвучка не расходятся. Переключатели (aria-pressed) так
 * не красятся: «Скрыть карту» нажата почти всегда.
 */
.kit-button--text[aria-current]:not([aria-current='false']) {
	background-color: var(--kit-color-primary-bg);
	color: var(--kit-color-primary-dark);
}

/* === Кнопка-строка (align="start") === */
.kit-button--align-start {
	justify-content: flex-start;
	height: auto;
	min-height: var(--kit-button-height);
	padding-block: var(--kit-spacing-sm);
	line-height: 1.3;
	white-space: normal;
	text-align: start;
}

/* Подпись занимает строку: содержимое слота может разнести края (заголовок
   слева, шеврон справа) и сжаться с переносом, а не вылезти за кнопку */
.kit-button--align-start .kit-button__label {
	flex: 1 1 auto;
	min-width: 0;
}

/* === appearance: link — ведёт себя как ссылка в тексте === */
.kit-button--link {
	height: auto;
	padding: 2px;
	background-color: transparent;
	border-color: transparent;
	color: var(--kit-button-accent);
}

.kit-button--link:hover:not(:disabled, .is-disabled) {
	text-decoration: underline;
}
</style>
