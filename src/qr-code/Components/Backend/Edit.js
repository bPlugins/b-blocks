import { useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { qrAlign, url, dimension, color, bgColor } = attributes;

	// goQR takes hex colours only (render.php does the same).
	const hex = (value, fallback) => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value || '') ? value.replace('#', '') : fallback;
	const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${dimension}x${dimension}&color=${hex(color, '000')}&bgcolor=${hex(bgColor, 'fff')}&ecc=L&qzone=1&data=${encodeURIComponent(url || window.bBlocksGlobal?.homeUrl || '')}`;

	const id = `block-${clientId}`;

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...useBlockProps()}>
			<style dangerouslySetInnerHTML={{
				__html: `
				#${id} .${prefix}{
					text-align: ${sanitizeCSSValue(qrAlign)};
				}
			`}} />

			<div className={prefix}>
				<img src={qrUrl} alt={url} />
			</div>
		</div>
	</>;
};
export default Edit;