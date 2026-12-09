/*
 * Позиция всплывающей панели (тултип, меню, выпадающий список) относительно
 * её кнопки. Своё, а не @floating-ui/dom: пакету нужны четыре вещи —
 * сторона, переворот, прижим к краю окна и подгонка размера под свободное
 * место, — и всё это уже было в KitSelect. Новая зависимость ради них
 * стоила бы дороже.
 *
 * Панель — position: fixed. Позиция пересчитывается каждый кадр, пока панель
 * открыта: событий scroll и resize мало, раскладка сдвигается и без них
 * (перестроение по брейкпоинту, догрузившийся шрифт, раскрывшийся блок выше).
 * Цена — один getBoundingClientRect на кадр и только для открытой панели.
 */

export type FloatingPlacement =
	'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end';

export interface FloatingOptions {
	/** Сторона и выравнивание; при нехватке места сторона переворачивается. */
	placement?: FloatingPlacement;
	/** Зазор между кнопкой и панелью. */
	gap?: number;
	/** Отступ панели от краёв окна. */
	padding?: number;
	/**
	 * Подогнать размер под свободное место: 'height' — только высоту
	 * (панель прокручивается), 'all' — ещё и ширину: не уже кнопки и не
	 * шире окна.
	 */
	fit?: 'height' | 'all';
}

/*
 * Область, в которой панель видна целиком. window.innerWidth не годится:
 * он включает полосу прокрутки, и панель уходила под неё правым краем.
 * Прокручиваться может и не документ, а body (overflow-y: auto, как в docta,
 * ещё и со scrollbar-gutter: stable) — тогда полоса живёт внутри body,
 * и границу даёт его clientWidth.
 */
export function visibleArea(): { right: number; bottom: number } {
	const doc = document.documentElement;
	let right = doc.clientWidth;
	let bottom = doc.clientHeight;
	const body = document.body;
	const overflow = getComputedStyle(body);
	if (/auto|scroll/.test(overflow.overflowY)) {
		right = Math.min(
			right,
			body.getBoundingClientRect().left + body.clientWidth,
		);
	}
	if (/auto|scroll/.test(overflow.overflowX)) {
		bottom = Math.min(
			bottom,
			body.getBoundingClientRect().top + body.clientHeight,
		);
	}
	return { right, bottom };
}

/* Пишем стиль, только если значение изменилось: позиция считается каждый кадр */
function setStyle(el: HTMLElement, prop: string, value: string) {
	if (el.style.getPropertyValue(prop) !== value) {
		el.style.setProperty(prop, value);
	}
}

/**
 * Ставит панель один раз. Кнопка исчезла из раскладки или ушла за край
 * окна — панель прячется (visibility: hidden), а не висит без хозяина.
 */
export function placeFloating(
	reference: Element,
	floating: HTMLElement,
	options: FloatingOptions = {},
): void {
	const { placement = 'bottom-start', gap = 4, padding = 8, fit } = options;
	const r = reference.getBoundingClientRect();
	const { right, bottom } = visibleArea();
	const gone = r.width === 0 && r.height === 0;
	const outside =
		r.bottom <= 0 || r.top >= bottom || r.right <= 0 || r.left >= right;
	if (gone || outside) {
		setStyle(floating, 'visibility', 'hidden');
		return;
	}

	const [preferred, align = 'center'] = placement.split('-');
	const below = bottom - r.bottom - gap - padding;
	const above = r.top - gap - padding;
	// Высота содержимого без ограничения: по ней решаем, влезает ли панель
	const natural =
		floating.scrollHeight + (floating.offsetHeight - floating.clientHeight);
	let side = preferred;
	if (side === 'bottom' && natural > below && above > below) side = 'top';
	else if (side === 'top' && natural > above && below > above) side = 'bottom';

	if (fit) {
		const room = Math.max(0, Math.floor(side === 'bottom' ? below : above));
		setStyle(floating, 'max-height', `${room}px`);
		if (fit === 'all') {
			const width = Math.max(0, right - 2 * padding);
			setStyle(floating, 'max-width', `${width}px`);
			setStyle(
				floating,
				'min-width',
				`${Math.min(Math.round(r.width), width)}px`,
			);
		}
	}

	const w = floating.offsetWidth;
	const h = floating.offsetHeight;
	let x =
		align === 'start'
			? r.left
			: align === 'end'
				? r.right - w
				: r.left + r.width / 2 - w / 2;
	x = Math.max(padding, Math.min(x, right - padding - w));
	const y = side === 'bottom' ? r.bottom + gap : r.top - gap - h;

	// Координаты округляем: на доле пикселя однопиксельная рамка размывается
	setStyle(floating, 'left', `${Math.round(x)}px`);
	setStyle(floating, 'top', `${Math.round(y)}px`);
	setStyle(floating, 'visibility', 'visible');
}

/**
 * Держит панель у кнопки, пока не вызвана возвращённая функция остановки.
 * Первая расстановка — сразу, синхронно: панель не мигает в углу окна.
 * Остановка снова прячет панель (снимает visibility, CSS панели держит
 * её скрытой): иначе переиспользуемая панель — popover меню — на кадр
 * показалась бы на старом месте при следующем открытии.
 */
export function anchorFloating(
	reference: Element,
	floating: HTMLElement,
	options: FloatingOptions = {},
): () => void {
	let frame = 0;
	const tick = () => {
		placeFloating(reference, floating, options);
		frame = requestAnimationFrame(tick);
	};
	tick();
	return () => {
		cancelAnimationFrame(frame);
		floating.style.removeProperty('visibility');
	};
}
