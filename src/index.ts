/*
 * Точка входа для явных импортов и для проектов без Nuxt.
 *
 * В Nuxt-приложении ничего из этого файла импортировать не нужно: модуль
 * `@ach/ui-kit/nuxt` регистрирует компоненты и composables автоимпортом.
 */

export { default as KitActionMenu } from './components/KitActionMenu.vue';
export { default as KitAlert } from './components/KitAlert.vue';
export { default as KitAvatar } from './components/KitAvatar.vue';
export { default as KitButton } from './components/KitButton.vue';
export { default as KitContactRow } from './components/KitContactRow.vue';
export { default as KitContacts } from './components/KitContacts.vue';
export { default as KitCopyButton } from './components/KitCopyButton.vue';
export { default as KitEmpty } from './components/KitEmpty.vue';
export { default as KitLink } from './components/KitLink.vue';
export { default as KitLoading } from './components/KitLoading.vue';
export { default as KitLoadingOverlay } from './components/KitLoadingOverlay.vue';
export { default as KitPagination } from './components/KitPagination.vue';
export { default as KitSelect } from './components/KitSelect.vue';
export { default as KitSkeleton } from './components/KitSkeleton.vue';
export { default as KitTag } from './components/KitTag.vue';
export { default as KitTextField } from './components/KitTextField.vue';
export { default as KitToaster } from './components/KitToaster.vue';
export { default as KitTooltip } from './components/KitTooltip.vue';

export {
	AVATAR_COLORS,
	AVATAR_TEXT_COLOR,
	contrastRatio,
	getAvatarColor,
	getInitials,
	relativeLuminance,
} from './avatar-colors';

export { useToast, useToastStack } from './composables/use-toast';
export type { Toast, ToastOptions, ToastType } from './composables/use-toast';

export { anchorFloating, placeFloating, visibleArea } from './floating';
export type { FloatingOptions, FloatingPlacement } from './floating';

export type {
	KitContactChannel,
	KitContactIcons,
	KitContactItem,
	KitContactLabels,
	KitContactMessenger,
	KitPhoneChannel,
} from './contacts';

export * from './icons';
