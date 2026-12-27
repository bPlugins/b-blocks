import { useBlockProps } from '@wordpress/block-editor';
import { useMemo } from 'react';

import BsCodeSlash from '../../utils/icons';
import Style from '../Common/Style';
import Settings from './Settings/Settings';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { htmlCode } = attributes;

	// No script runs from this block, here or on the page (render.php).
	const preview = useMemo(() => sanitizeHtml(htmlCode, { isHtmlBlock: true }), [htmlCode]);

	return <>
			<Settings {...{ attributes, setAttributes }} />

			<div {...useBlockProps()} id={`html-block-${clientId}`}>
				<Style attributes={attributes} id={`html-block-${clientId}`} isBackend={true} />
				{htmlCode ? (
					<div dangerouslySetInnerHTML={{ __html: preview }}></div>
				) : (
					<div>
							<div><div className="html-placeholder">
								<BsCodeSlash />
							</div></div>
					</div>
				)}
			</div>
		</> 
}
export default Edit;
