import { useMemo } from 'react';
import { useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import { prefix } from '../../utils/data';
import { qrImage } from '../../utils/functions';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { qrAlign, url, dimension, color, bgColor } = attributes;

	const siteUrl = url || window.bBlocksGlobal?.homeUrl || '';
	const qrUrl = useMemo(() => qrImage(siteUrl, color, bgColor), [siteUrl, color, bgColor]);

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
				<img src={qrUrl} alt={siteUrl} width={dimension} height={dimension} />
			</div>
		</div>
	</>;
};
export default Edit;