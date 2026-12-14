<script setup lang="ts">
import { computed, onUnmounted, ref, watch, type Component } from 'vue';
import KitButton from './KitButton.vue';
import KitTooltip from './KitTooltip.vue';

const props = defineProps<{
	value: string;
	copyLabel: string;
	copiedLabel: string;
	icon: Component;
	copiedIcon: Component;
}>();

const emit = defineEmits<{ copied: [] }>();

const copied = ref(false);
const label = computed(() =>
	copied.value ? props.copiedLabel : props.copyLabel,
);
let timer: ReturnType<typeof setTimeout> | undefined;

function reset() {
	clearTimeout(timer);
	copied.value = false;
}

watch(() => props.value, reset);
onUnmounted(reset);

async function copy() {
	const value = props.value;
	try {
		await navigator.clipboard.writeText(value);
	} catch (error) {
		console.error('Clipboard write failed', error);
		return;
	}

	if (value !== props.value) return;
	clearTimeout(timer);
	copied.value = true;
	timer = setTimeout(reset, 2000);
	emit('copied');
}
</script>

<template>
	<KitTooltip :content="label" v-slot="{ triggerAttrs }">
		<KitButton
			v-bind="triggerAttrs"
			appearance="text"
			:variant="copied ? 'success' : 'default'"
			size="large"
			:aria-label="label"
			@click="copy"
		>
			<template #icon>
				<component
					:is="copied ? copiedIcon : icon"
					:size="16"
					aria-hidden="true"
				/>
			</template>
			<template v-if="$slots.default" #default><slot /></template>
		</KitButton>
	</KitTooltip>
</template>
