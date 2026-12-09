<script setup lang="ts">
import KitIconSpinner from '../icons/icon-spinner.vue';

/**
 * Индикатор загрузки: спиннер и подпись под ним.
 *
 *  - size default — загрузка блока (24 px, подпись sm); на нём же вуаль
 *    KitLoadingOverlay,
 *  - size large — вся страница ждёт ответа: «подтверждаем почту»,
 *    «входим через Telegram» (48 px, подпись base).
 *
 * Размер и цвет задаёт пакет: приложение не подбирает спиннеру font-size
 * и цвет на каждой странице.
 */
withDefaults(
	defineProps<{
		size?: 'default' | 'large';
		/** Подпись под спиннером; её же прочтёт скринридер. */
		label?: string;
	}>(),
	{ size: 'default', label: '' },
);
</script>

<template>
	<div class="kit-loading" :class="`kit-loading--size-${size}`" role="status">
		<span class="kit-loading__spinner"><KitIconSpinner /></span>
		<span v-if="label" class="kit-loading__label">{{ label }}</span>
	</div>
</template>

<style scoped>
.kit-loading {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: var(--kit-spacing-sm);
	text-align: center;
}

/* primary 6.29:1 на белом — спиннер виден как графика (норма 3:1) */
.kit-loading__spinner {
	display: inline-flex;
	color: var(--kit-color-primary);
	font-size: var(--kit-font-size-3xl);
}

.kit-loading__label {
	color: var(--kit-color-text-secondary);
	font-size: var(--kit-font-size-sm);
}

.kit-loading--size-large .kit-loading__spinner {
	font-size: var(--kit-font-size-5xl);
}

.kit-loading--size-large .kit-loading__label {
	font-size: var(--kit-font-size-base);
}
</style>
