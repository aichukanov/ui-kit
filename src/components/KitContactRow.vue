<script setup lang="ts">
import { computed, type Component } from 'vue';
import KitLink from './KitLink.vue';

const props = defineProps<{
	icon: Component;
	text: string;
	title?: string;
	href?: string;
	note?: string;
	nofollow?: boolean;
}>();

const emit = defineEmits<{ activate: [] }>();

const external = computed(() => /^(?:https?:)?\/\//i.test(props.href ?? ''));
</script>

<template>
	<div class="kit-contact-row">
		<component
			:is="href ? KitLink : 'span'"
			class="kit-contact-row__main"
			:class="{ 'kit-contact-row__main--noted': note }"
			:href="href"
			:title="title"
			:target="external ? '_blank' : undefined"
			:rel="
				external
					? nofollow
						? 'nofollow noopener noreferrer'
						: 'noopener noreferrer'
					: undefined
			"
			@click="href && emit('activate')"
		>
			<component
				:is="icon"
				:size="16"
				class="kit-contact-row__icon"
				aria-hidden="true"
			/>
			<span class="kit-contact-row__text">{{ text }}</span>
			<span v-if="note" class="kit-contact-row__note">{{ note }}</span>
		</component>
		<div v-if="$slots.actions" class="kit-contact-row__actions">
			<slot name="actions" />
		</div>
	</div>
</template>

<style scoped>
.kit-contact-row {
	position: relative;
	isolation: isolate;
	display: flex;
	align-items: center;
	gap: var(--kit-spacing-md);
	/* Минимальная высота области нажатия для строки без кнопок. */
	min-height: 44px;
	box-sizing: border-box;
	padding: var(--kit-spacing-xs) 0;
	border-top: var(--kit-border-width-thin) solid var(--kit-color-border-light);
	font-size: var(--kit-font-size-sm);
	font-weight: var(--kit-font-weight-medium);
	line-height: 1.35;
	color: var(--kit-color-text-primary);
}

.kit-contact-row__main {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr);
	align-items: center;
	column-gap: var(--kit-spacing-md);
	flex: 1 1 auto;
	min-width: 0;
	overflow-wrap: anywhere;
	text-decoration: none;
}

.kit-contact-row__main--noted {
	row-gap: var(--kit-spacing-xs);
	padding-block: var(--kit-spacing-sm);
}

.kit-contact-row__icon {
	color: var(--kit-color-text-muted);
}

.kit-contact-row__note {
	grid-column: 2;
	color: var(--kit-color-text-secondary);
	font-size: var(--kit-font-size-xs);
	font-weight: var(--kit-font-weight-normal);
}

a.kit-contact-row__main:hover .kit-contact-row__text {
	text-decoration: underline;
}

a.kit-contact-row__main::after {
	content: '';
	position: absolute;
	inset: 0;
}

/* Мессенджеры и копирование остаются поверх растянутой ссылки. */
.kit-contact-row__actions {
	position: relative;
	z-index: var(--kit-z-raised);
	display: flex;
	align-items: center;
	flex-shrink: 0;
	margin-right: calc(-1 * var(--kit-spacing-sm));
}
</style>
