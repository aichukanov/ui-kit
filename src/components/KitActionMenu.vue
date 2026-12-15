<script setup lang="ts" generic="Value extends string">
import { ref, useId, watchPostEffect, type Component } from 'vue';
import { anchorFloating } from '../floating';
import KitIconChevronDown from '../icons/icon-chevron-down.vue';
import KitButton from './KitButton.vue';

/**
 * Кнопка с меню выбора одного действия или раздела. Панель — нативный
 * popover (закрытие по Escape и нажатию мимо даёт браузер), клавиатура —
 * по шаблону menu: стрелки, Home/End, Tab закрывает.
 */
defineProps<{
	label: string;
	options: { value: Value; label: string; icon?: Component }[];
	selected?: Value;
	appearance?: 'solid' | 'plain' | 'text' | 'link';
	variant?: 'default' | 'primary';
	size?: 'small' | 'default' | 'large';
	triggerClass?: string;
	block?: boolean;
}>();
const emit = defineEmits<{ select: [value: Value] }>();
const id = useId();
const root = ref<HTMLElement>();
const panel = ref<HTMLElement>();
const open = ref(false);
let firstFocus: 'first' | 'last' = 'first';

const items = () =>
	Array.from(
		panel.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
	);
const trigger = () => root.value?.querySelector<HTMLButtonElement>('button');

function onTriggerKey(event: KeyboardEvent) {
	const button = trigger();
	if (!button || !panel.value || open.value) return;
	event.preventDefault();
	firstFocus = event.key === 'ArrowUp' ? 'last' : 'first';
	panel.value.showPopover({ source: button });
}

function onToggle(event: ToggleEvent) {
	open.value = event.newState === 'open';
	if (open.value) {
		const buttons = items();
		buttons.at(firstFocus === 'first' ? 0 : -1)?.focus({ preventScroll: true });
	}
	firstFocus = 'first';
}

function onMenuKey(event: KeyboardEvent) {
	const buttons = items();
	const index = buttons.indexOf(document.activeElement as HTMLElement);
	let next: number;
	switch (event.key) {
		case 'ArrowDown':
			next = (index + 1) % buttons.length;
			break;
		case 'ArrowUp':
			next = (index + buttons.length - 1) % buttons.length;
			break;
		case 'Home':
			next = 0;
			break;
		case 'End':
			next = buttons.length - 1;
			break;
		case 'Tab':
			panel.value?.hidePopover();
			return;
		default:
			return;
	}
	event.preventDefault();
	buttons[next]?.focus();
}

function select(value: Value) {
	panel.value?.hidePopover();
	trigger()?.focus({ preventScroll: true });
	emit('select', value);
}

watchPostEffect((onCleanup) => {
	const floating = panel.value;
	const button = trigger();
	if (!open.value || !floating || !button) return;
	onCleanup(
		anchorFloating(button, floating, {
			placement: 'bottom-start',
			gap: 4,
			fit: 'all',
		}),
	);
});
</script>

<template>
	<div
		ref="root"
		class="kit-action-menu"
		:class="{ 'kit-action-menu--block': block }"
	>
		<KitButton
			class="kit-action-menu__trigger"
			:class="triggerClass"
			:appearance="appearance"
			:variant="variant"
			:size="size"
			:block="block"
			:popovertarget="id"
			:aria-controls="id"
			:aria-expanded="open"
			aria-haspopup="menu"
			@keydown.up.down="onTriggerKey"
		>
			<span class="kit-action-menu__label">
				<span class="kit-action-menu__text">{{ label }}</span>
				<KitIconChevronDown class="kit-action-menu__chevron" />
			</span>
		</KitButton>
		<div
			:id="id"
			ref="panel"
			class="kit-action-menu__panel"
			popover="auto"
			role="menu"
			:aria-label="label"
			@toggle="onToggle"
			@keydown="onMenuKey"
		>
			<KitButton
				v-for="item in options"
				:key="item.value"
				:variant="selected === item.value ? 'primary' : 'default'"
				appearance="text"
				block
				align="start"
				:icon="item.icon"
				class="kit-action-menu__item"
				role="menuitem"
				:aria-current="selected === item.value || undefined"
				tabindex="-1"
				@click="select(item.value)"
			>
				{{ item.label }}
			</KitButton>
		</div>
	</div>
</template>

<style scoped>
.kit-action-menu {
	display: inline-flex;
	max-width: 100%;
	min-width: 0;
}

.kit-action-menu--block {
	display: block;
}

.kit-action-menu__label {
	display: inline-flex;
	max-width: 100%;
	align-items: center;
	gap: var(--kit-spacing-sm);
}

.kit-action-menu__text {
	overflow: hidden;
	text-overflow: ellipsis;
}

.kit-action-menu__chevron {
	flex: none;
}

/* Выше специфичность, чем у .kit-button.is-block независимо от порядка CSS. */
.kit-action-menu > .kit-action-menu__trigger {
	display: inline-grid;
	max-width: 100%;
	grid-template-columns: minmax(0, 1fr);
}

.kit-action-menu--block .kit-action-menu__label {
	display: flex;
	justify-content: space-between;
}

/* Спрятана, пока anchorFloating не поставит её к кнопке */
.kit-action-menu__panel {
	position: fixed;
	inset: auto;
	margin: 0;
	width: max-content;
	overflow: auto;
	box-sizing: border-box;
	padding: var(--kit-spacing-xs);
	border: var(--kit-border-width-thin) solid var(--kit-color-border-primary);
	border-radius: var(--kit-border-radius-md);
	background: var(--kit-color-bg-primary);
	box-shadow: var(--kit-shadow-md);
	visibility: hidden;
}
</style>
