<script setup lang="ts">
import {
	computed,
	mergeProps,
	onBeforeUnmount,
	ref,
	shallowRef,
	useId,
	watch,
	watchEffect,
} from 'vue';
import { anchorFloating, type FloatingPlacement } from '../floating';

/**
 * Подсказка к элементу. Триггер — свой элемент приложения: слот отдаёт
 * `triggerAttrs` (обработчики и `aria-describedby`), их вешают на него:
 *
 *   <KitTooltip content="…" v-slot="{ triggerAttrs }">
 *     <button v-bind="triggerAttrs">…</button>
 *   </KitTooltip>
 *
 * Открывается наведением мыши, фокусом с клавиатуры и нажатием (на тач-
 * экране наведения нет — нажатие закрепляет подсказку). Escape и нажатие
 * мимо закрывают. Пока закрыта, текст лежит скрытым узлом с тем же id —
 * скринридер читает описание и без открытия.
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		content?: string;
		/** Текстовое описание для скринридера, когда содержимое — слот #content. */
		description?: string;
		placement?: FloatingPlacement;
		effect?: 'light' | 'dark';
		showAfter?: number;
		disabled?: boolean;
	}>(),
	{
		content: undefined,
		description: undefined,
		placement: 'top',
		effect: 'light',
		showAfter: 150,
	},
);

const id = useId();
const panel = ref<HTMLElement>();
const anchor = shallowRef<Element>();
const isOpen = ref(false);
let timeout: ReturnType<typeof setTimeout> | undefined;
let overTrigger = false;
let overPanel = false;
let focused = false;
let pinned = false;

function close() {
	clearTimeout(timeout);
	isOpen.value = false;
	pinned = false;
	overPanel = false;
}

function open(target: EventTarget | null, delay = 0) {
	clearTimeout(timeout);
	if (props.disabled || !(target instanceof Element)) return;
	anchor.value = target;
	if (isOpen.value) return;

	if (delay > 0) timeout = setTimeout(() => (isOpen.value = true), delay);
	else isOpen.value = true;
}

function closeAfterLeave() {
	clearTimeout(timeout);
	if (!overTrigger && !overPanel && !focused && !pinned) {
		// Зазор между кнопкой и панелью — часть пути курсора к панели
		timeout = setTimeout(close, 150);
	}
}

const triggerAttrs = computed(() => ({
	'aria-describedby': props.disabled ? undefined : id,
	'onPointerenter'(event: PointerEvent) {
		if (event.pointerType === 'touch') return;
		overTrigger = true;
		open(event.currentTarget, props.showAfter);
	},
	'onPointerleave'() {
		overTrigger = false;
		closeAfterLeave();
	},
	'onFocus'(event: FocusEvent) {
		const target = event.currentTarget;
		if (target instanceof Element && target.matches(':focus-visible')) {
			focused = true;
			open(target);
		}
	},
	'onBlur'() {
		focused = false;
		pinned = false;
		closeAfterLeave();
	},
	'onClick'(event: MouseEvent) {
		const target = event.currentTarget;
		if (
			props.disabled ||
			!(target instanceof Element) ||
			target.closest('a[href]')
		)
			return;
		if (pinned) close();
		else {
			pinned = true;
			open(target);
		}
	},
}));

function keepOpen() {
	overPanel = true;
	clearTimeout(timeout);
}

function onPanelLeave() {
	overPanel = false;
	closeAfterLeave();
}

watchEffect((onCleanup) => {
	if (!isOpen.value || !anchor.value || !panel.value) return;

	const reference = anchor.value;
	const floating = panel.value;
	const stopPosition = anchorFloating(reference, floating, {
		placement: props.placement,
		gap: 8,
	});

	const onKeydown = (event: KeyboardEvent) => {
		if (event.key !== 'Escape') return;
		event.preventDefault();
		event.stopPropagation();
		close();
	};
	const onOutsidePointer = (event: PointerEvent) => {
		if (
			event.target instanceof Node &&
			!reference.contains(event.target) &&
			!floating.contains(event.target)
		)
			close();
	};

	document.addEventListener('keydown', onKeydown, true);
	document.addEventListener('pointerdown', onOutsidePointer, true);
	onCleanup(() => {
		stopPosition();
		document.removeEventListener('keydown', onKeydown, true);
		document.removeEventListener('pointerdown', onOutsidePointer, true);
	});
});

watch(
	() => props.disabled,
	(disabled) => {
		if (disabled) close();
	},
);
onBeforeUnmount(close);
</script>

<template>
	<slot :triggerAttrs="mergeProps($attrs, triggerAttrs)" />
	<Teleport v-if="isOpen" to="body">
		<div
			:id="id"
			ref="panel"
			role="tooltip"
			class="kit-tooltip"
			:class="{ 'kit-tooltip--dark': effect === 'dark' }"
			@pointerenter="keepOpen"
			@pointerleave="onPanelLeave"
		>
			<slot name="content">{{ content }}</slot>
		</div>
	</Teleport>
	<span v-else-if="!disabled" :id="id" hidden>{{
		description ?? content
	}}</span>
</template>

<style scoped>
/* Спрятана, пока anchorFloating не поставит её к кнопке */
.kit-tooltip {
	position: fixed;
	top: 0;
	left: 0;
	z-index: var(--kit-z-tooltip);
	visibility: hidden;
	box-sizing: border-box;
	width: max-content;
	max-width: min(28rem, calc(100vw - var(--kit-spacing-lg)));
	padding: var(--kit-spacing-xs) var(--kit-spacing-sm);
	border: var(--kit-border-width-thin) solid var(--kit-color-border-secondary);
	border-radius: var(--kit-border-radius-sm);
	background: var(--kit-color-bg-primary);
	color: var(--kit-color-text-heading);
	box-shadow: var(--kit-shadow-md);
	font-size: var(--kit-font-size-sm);
	line-height: 1.4;
	overflow-wrap: anywhere;
}

.kit-tooltip--dark {
	background: var(--kit-color-text-heading);
	border-color: var(--kit-color-text-heading);
	color: var(--kit-color-text-on-solid);
}
</style>
