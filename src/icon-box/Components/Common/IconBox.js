import { useMemo } from 'react';

import { sanitizeSVG } from '../../../../../bpl-tools/utils/common';
import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import oldClass from '../../../utils/oldClass';

const IconBox = ({ attributes }) => {
	const { icon, animation } = attributes;
	const { type, hover = {} } = animation;

	const svg = useMemo(() => sanitizeSVG(icon?.svg), [icon?.svg]);

	return <div className={`${prefix} b-blocks-icon-box-animation${oldClass(`${type} ${hover?.type}`)}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml( svg ) }} />

}
export default IconBox;