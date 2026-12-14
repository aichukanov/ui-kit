<script setup lang="ts">
import { computed } from 'vue';
import {
	contactRow,
	type KitContactChannel,
	type KitContactIcons,
	type KitContactItem,
	type KitContactLabels,
} from '../contacts';
import KitButton from './KitButton.vue';
import KitContactRow from './KitContactRow.vue';
import KitCopyButton from './KitCopyButton.vue';
import KitTooltip from './KitTooltip.vue';

const props = defineProps<{
	items: readonly KitContactItem[];
	icons: KitContactIcons;
	labels: KitContactLabels;
}>();

// События содержат только канал, без номера, адреса или текста контакта.
const emit = defineEmits<{
	activate: [channel: KitContactChannel];
	copied: [channel: 'phone' | 'email'];
}>();

const rows = computed(() => props.items.map(contactRow));
</script>

<template>
	<div class="kit-contacts">
		<KitContactRow
			v-for="row in rows"
			:key="`${row.type}:${row.value}`"
			:icon="icons[row.type]"
			:text="row.text"
			:note="row.note"
			:title="row.href ? labels[row.type] : undefined"
			:href="row.href"
			:nofollow="row.type === 'facebook' || row.type === 'instagram'"
			@activate="emit('activate', row.type)"
		>
			<template v-if="row.type === 'phone' || row.type === 'email'" #actions>
				<KitTooltip
					v-for="action in row.actions"
					:key="action.channel"
					:content="labels[action.channel]"
					v-slot="{ triggerAttrs }"
				>
					<KitButton
						v-bind="triggerAttrs"
						appearance="text"
						size="large"
						:href="action.href"
						:target="action.channel === 'viber' ? undefined : '_blank'"
						:rel="
							action.channel === 'viber' ? undefined : 'noopener noreferrer'
						"
						:aria-label="`${labels[action.channel]} ${row.text}`"
						@click="emit('activate', action.channel)"
					>
						<template #icon>
							<component
								:is="icons[action.channel]"
								:size="18"
								aria-hidden="true"
							/>
						</template>
					</KitButton>
				</KitTooltip>
				<KitCopyButton
					:value="row.value"
					:icon="icons.copy"
					:copied-icon="icons.copied"
					:copy-label="labels.copy"
					:copied-label="labels.copied"
					@copied="emit('copied', row.type)"
				/>
			</template>
		</KitContactRow>
	</div>
</template>

<style scoped>
.kit-contacts {
	display: flex;
	flex-direction: column;
}
</style>
