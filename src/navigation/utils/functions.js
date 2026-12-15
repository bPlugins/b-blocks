import { sanitizeCSSValue } from '../../../../bpl-tools/utils/common';
export const lowerCase = (word) => word.charAt(0).toLowerCase() + word.slice(1);

export const mobileDevice = window.matchMedia("(max-width:640px)").matches;
export const tabletDevice = window.matchMedia("(max-width:1024px)").matches;
export const desktopDevice = window.matchMedia("(min-width:1025px)").matches;

export const getBoxCSS = (value, property) => {
	if (value) {
		const result = Object.keys(value).map(
			(key) => `${property}-${key}:${sanitizeCSSValue(value[key])};`
		);
		return result.join(" ");
	}
	return "";
};