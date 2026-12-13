import type { Component } from 'vue';

export type KitContactMessenger = 'whatsapp' | 'viber' | 'telegram';
export type KitPhoneChannel = 'call' | KitContactMessenger;
export type KitContactItem = {
	value: string;
	note?: string;
} & (
	| { type: 'phone'; channels: readonly KitPhoneChannel[]; display?: string }
	| { type: 'email' }
	| { type: 'website' | 'facebook' | 'instagram' | 'telegram'; href: string }
);

export type KitContactChannel = KitContactItem['type'] | KitContactMessenger;
export type KitContactLabels = Record<
	KitContactChannel | 'copy' | 'copied',
	string
>;
export type KitContactIcons = Record<keyof KitContactLabels, Component>;

// Один номер может использоваться только для переписки, без ссылки на звонок.
const messengers: KitContactMessenger[] = ['whatsapp', 'viber', 'telegram'];

export function contactRow(item: KitContactItem) {
	const { type, value, note } = item;
	if (item.type === 'phone') {
		const number = value.replace(/[^+\d]/g, '');
		const urls = {
			whatsapp: `https://wa.me/${number.replace(/^\+/, '')}`,
			viber: `viber://chat?number=${number}`,
			telegram: `https://t.me/${number}`,
		};
		return {
			type,
			value,
			note,
			text: item.display ?? value,
			href: item.channels.includes('call') ? `tel:${number}` : undefined,
			actions: messengers
				.filter((channel) => item.channels.includes(channel))
				.map((channel) => ({ channel, href: urls[channel] })),
		};
	}

	return {
		type,
		value,
		note,
		text:
			type === 'website'
				? value
						.trim()
						.replace(/^https?:\/\//i, '')
						.replace(/^www\./i, '')
						.replace(/\/$/, '')
				: value,
		href: item.type === 'email' ? `mailto:${value}` : item.href,
		actions: [],
	};
}
