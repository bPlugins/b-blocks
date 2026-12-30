import { getBackgroundCSS, isValidCSS } from "../../../../../bpl-tools/utils/getCSS";
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
import { mobileBreakpoint, tabBreakpoint } from '../../../../../bpl-tools/utils/data';
const Style = ({ attributes, id }) => {
	const { styles } = attributes;
	const mainSl = `#${id}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainSl} {
			${isValidCSS('display', 'table-cell')}
			${isValidCSS('text-align', styles.alignment.desktop)}
			${getBackgroundCSS(styles.normal.bg)}
			transition: background ${sanitizeCSSValue(styles.hover.transition)}s ease-in-out;
		}
		${mainSl}:hover {
			${getBackgroundCSS(styles.hover.bg)}
		}
		${tabBreakpoint} {
			${mainSl} {
				${isValidCSS('text-align', styles.alignment.tablet)}
			}
		}
		${mobileBreakpoint} {
			${mainSl} {
				${isValidCSS('text-align', styles.alignment.mobile)}
			}
		}
	`}} />;
}
export default Style;