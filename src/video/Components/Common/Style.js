import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { width, radius } = attributes;

	return <style dangerouslySetInnerHTML={{
		__html: `
		#${id} .${prefix}{
			width: ${sanitizeCSSValue(['0px', '0%', '0em'].includes(width) ? '100%' : width)};
			border-radius: ${sanitizeCSSValue(radius)};
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;