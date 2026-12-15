import generateCSS from '../../../../../bpl-tools/Advanced/generateCSS';
import { mobileBreakpoint, tabBreakpoint } from '../../../../../bpl-tools/utils/data';
import { getBackgroundCSS, getBorderCSS, getShadowCSS, getSpaceCSS } from '../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

export const style = (attributes, id, columns, columnGap, isBackend = false ) => {
	const { width, overflow, background, padding, border, shadow, advanced } = attributes;

	const mainSl = `#${id}`;
	
	const colSl = isBackend ? `${mainSl} > div > div:first-child` : `${mainSl} > div`; 

	return `
		${mainSl}{
			flex-basis: calc(${sanitizeCSSValue(width.desktop)}% - (${sanitizeCSSValue(columnGap)} * (${sanitizeCSSValue(columns)} - 1) / ${sanitizeCSSValue(columns)}));
		}

		${tabBreakpoint} {
			${mainSl}{
				flex-basis: calc(${sanitizeCSSValue(width.tablet)}% - (${sanitizeCSSValue(columnGap)} * (${sanitizeCSSValue(columns)} - 1) / ${sanitizeCSSValue(columns)}));
			}
		}

		${mobileBreakpoint} {
			${mainSl}{
				flex-basis: calc(${sanitizeCSSValue(width.mobile)}% - (${sanitizeCSSValue(columnGap)} * (${sanitizeCSSValue(columns)} - 1) / ${sanitizeCSSValue(columns)}));
			}
		}

		${colSl}{
			overflow: ${sanitizeCSSValue(overflow)};
			${getBackgroundCSS(background)}
			padding: ${getSpaceCSS(padding)};
			${getBorderCSS(border)}
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
		}
		${generateCSS(id, advanced, isBackend)}
		`.replace(/\s+/g, ' ')
}