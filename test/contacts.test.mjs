import assert from 'node:assert/strict';
import test from 'node:test';
import { contactRow } from '../src/contacts.ts';

test('one formatted phone, independent channels, stable button order', () => {
	const value = '+382 (67) 123-456';
	const row = contactRow({
		type: 'phone',
		value,
		display: '+382 67 123 456',
		note: 'Office',
		channels: ['telegram', 'call', 'viber', 'whatsapp', 'telegram'],
	});
	assert.equal(row.value, value);
	assert.equal(row.text, '+382 67 123 456');
	assert.equal(row.note, 'Office');
	assert.equal(row.href, 'tel:+38267123456');
	assert.deepEqual(row.actions, [
		{ channel: 'whatsapp', href: 'https://wa.me/38267123456' },
		{ channel: 'viber', href: 'viber://chat?number=+38267123456' },
		{ channel: 'telegram', href: 'https://t.me/+38267123456' },
	]);
});

test('messenger only, without calling', () => {
	const row = contactRow({
		type: 'phone',
		value: '+123',
		channels: ['whatsapp'],
	});
	assert.equal(row.href, undefined);
	assert.deepEqual(row.actions, [
		{ channel: 'whatsapp', href: 'https://wa.me/123' },
	]);
});

test('email is copied without the scheme and website keeps its tracking link', () => {
	const email = contactRow({ type: 'email', value: 'info@example.org' });
	assert.equal(email.href, 'mailto:info@example.org');
	assert.equal(email.value, 'info@example.org');
	const href = 'https://www.example.org/info/?utm_source=test';
	const site = contactRow({
		type: 'website',
		value: 'https://www.example.org/info/',
		href,
	});
	assert.equal(site.text, 'example.org/info');
	assert.equal(site.href, href);
});
