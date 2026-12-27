import qrcode from 'qrcode-generator';

const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * The QR code of a text as an SVG image (a data: URL), drawn here in the browser. Used by Edit.js and view.js.
 * Error correction L and one empty module around the code. A text too long for a QR code gives ''.
 */
export const qrImage = (text, color, bgColor) => {
	try {
		// Letters outside ASCII are written as UTF-8, which every scanner app reads.
		qrcode.stringToBytes = value => Array.from(new TextEncoder().encode(value));
		const qr = qrcode(0, 'L');
		qr.addData(text);
		qr.make();

		const size = qr.getModuleCount() + 2;
		let path = '';
		for (let row = 0; row < size - 2; row++) {
			for (let col = 0; col < size - 2; col++) {
				if (qr.isDark(row, col)) path += `M${col + 1} ${row + 1}h1v1h-1z`;
			}
		}

		// Hex colours only, so that a saved value can't add markup to the SVG.
		const fill = hex.test(color || '') ? `#${color.replace('#', '')}` : '#000';
		const bgFill = hex.test(bgColor || '') ? `#${bgColor.replace('#', '')}` : '#fff';
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 10}" height="${size * 10}" shape-rendering="crispEdges"><path fill="${bgFill}" d="M0 0h${size}v${size}H0z"/><path fill="${fill}" d="${path}"/></svg>`;

		return `data:image/svg+xml,${encodeURIComponent(svg)}`;
	} catch {
		return '';
	}
};
