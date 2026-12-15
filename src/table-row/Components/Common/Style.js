import { getBackgroundCSS } from "../../../../../bpl-tools/utils/getCSS";
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
const Style = ({ attributes, id }) => {
	const { styles } = attributes;
	const mainSl = `#${id}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
			${mainSl}{
				${getBackgroundCSS(styles.normal.bg)}
				transition:background ${sanitizeCSSValue(styles.hover.transition)}s ease-in-out;
			}

			${mainSl}:hover{
				${getBackgroundCSS(styles.hover.bg)}
			}

	`}} />;
}
export default Style;