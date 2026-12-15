<script setup lang="ts">
import { computed, ref, useAttrs, useId, type StyleValue } from 'vue';
import KitIconClose from '../icons/icon-close.vue';
import KitButton from './KitButton.vue';

/**
 * Текстовое поле: однострочное или многострочное (`rows`), с
 * автоподгонкой высоты (`maxRows`), префиксом, крестиком очистки и
 * счётчиком символов. Подписи (`clearLabel`) — пропсами: строк на языке
 * в пакете нет. Нативные атрибуты (`placeholder`, `type`, `name`…)
 * доезжают до самого поля, `class` и `style` — до обёртки.
 */
defineOptions({ inheritAttrs: false });

const props = defineProps<{
	rows?: number;
	maxRows?: number;
	maxlength?: number;
	showCount?: boolean;
	clearLabel?: string;
	size?: 'default' | 'large';
	disabled?: boolean;
	readonly?: boolean;
}>();
const value = defineModel<string>({ required: true });
const field = ref<HTMLInputElement | HTMLTextAreaElement>();
const attrs = useAttrs();
const countId = useId();
const hasCount = computed(() => props.showCount && props.maxlength != null);

function fieldAttrs() {
	const {
		'class': _class,
		'style': _style,
		'aria-describedby': description,
		...native
	} = attrs;
	return {
		...native,
		'aria-describedby':
			[description, hasCount.value ? countId : null]
				.filter(Boolean)
				.join(' ') || undefined,
	};
}

function focus(options?: FocusOptions) {
	field.value?.focus(options);
}

function clear() {
	value.value = '';
	focus();
}

defineExpose({ focus });
</script>

<template>
	<div
		class="kit-text-field"
		:class="[$attrs.class, { 'kit-text-field--large': size === 'large' }]"
		:style="$attrs.style as StyleValue"
	>
		<div class="kit-text-field__control">
			<span
				v-if="$slots.prefix"
				class="kit-text-field__prefix"
				aria-hidden="true"
			>
				<slot name="prefix" />
			</span>
			<textarea
				v-if="rows"
				ref="field"
				v-model="value"
				v-bind="fieldAttrs()"
				class="kit-text-field__input kit-text-field__textarea"
				:class="{ 'kit-text-field__textarea--grow': maxRows }"
				:rows="rows"
				:maxlength="maxlength"
				:disabled="disabled"
				:readonly="readonly"
			/>
			<input
				v-else
				ref="field"
				v-model="value"
				v-bind="fieldAttrs()"
				class="kit-text-field__input"
				:maxlength="maxlength"
				:disabled="disabled"
				:readonly="readonly"
			/>
			<KitButton
				v-if="clearLabel && value && !disabled && !readonly"
				size="small"
				appearance="text"
				class="kit-text-field__clear"
				:aria-label="clearLabel"
				:icon="KitIconClose"
				@click="clear"
			/>
		</div>
		<span v-if="hasCount" :id="countId" class="kit-text-field__count">
			{{ value.length }} / {{ maxlength }}
		</span>
	</div>
</template>

<style scoped>
.kit-text-field {
	min-width: 0;
}

.kit-text-field__control {
	display: flex;
	align-items: center;
	min-width: 0;
	gap: var(--kit-spacing-xs);
	border: var(--kit-border-width-thin) solid var(--kit-color-text-muted);
	border-radius: var(--kit-border-radius-md);
	background-color: var(--kit-color-bg-primary);
}

.kit-text-field__control:focus-within {
	box-shadow: var(--kit-focus-ring);
	border-color: var(--kit-color-primary);
}

.kit-text-field__control:has(:disabled) {
	background-color: var(--kit-color-bg-secondary);
}

.kit-text-field__prefix {
	display: inline-flex;
	align-items: center;
	margin-inline-start: var(--kit-spacing-md);
	color: var(--kit-color-text-muted);
}

.kit-text-field__input {
	--kit-text-field-padding: var(--kit-spacing-xs);
	flex: 1;
	box-sizing: border-box;
	width: 100%;
	min-width: 0;
	--kit-text-field-min-height: calc(
		var(--kit-control-height-default) - 2 * var(--kit-border-width-thin)
	);
	min-height: var(--kit-text-field-min-height);
	padding: var(--kit-text-field-padding) var(--kit-spacing-md);
	border: 0;
	border-radius: inherit;
	background-color: transparent;
	color: var(--kit-color-text-primary);
	font-family: inherit;
	font-size: var(--kit-field-font-size);
	line-height: 1.25;
}

.kit-text-field__input:focus {
	outline: 0;
}

.kit-text-field__input::placeholder {
	color: var(--kit-color-text-placeholder);
	opacity: 1;
}

.kit-text-field__prefix + .kit-text-field__input {
	padding-inline-start: 0;
}

.kit-text-field--large .kit-text-field__input {
	--kit-text-field-min-height: calc(
		var(--kit-control-height-large) - 2 * var(--kit-border-width-thin)
	);
}

.kit-text-field__textarea {
	font-size: var(--kit-font-size-base);
	line-height: 1.5;
	resize: vertical;
}

.kit-text-field__textarea--grow {
	field-sizing: content;
	/* Vue задаёт переменные v-bind на корне. Отступы и lh вычисляем
	   на самом поле, где заданы padding и line-height. */
	min-height: max(
		var(--kit-text-field-min-height),
		calc(v-bind('props.rows') * 1lh + 2 * var(--kit-text-field-padding))
	);
	max-height: calc(
		v-bind('props.maxRows') * 1lh + 2 * var(--kit-text-field-padding)
	);
}

.kit-text-field__clear {
	margin-inline-end: var(--kit-spacing-xs);
}

.kit-text-field__count {
	display: block;
	margin-top: var(--kit-spacing-xs);
	color: var(--kit-color-text-muted);
	font-size: var(--kit-font-size-xs);
	text-align: end;
}
</style>
