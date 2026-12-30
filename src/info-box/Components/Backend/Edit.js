import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';

import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { isIcon, icon, title, isDesc, desc, isBtn, btn, btnLink, isLinkNewTab } = attributes;

	return <>
		<Settings settings={props} />

		<div {...useBlockProps()}>
			<div>
				<Style attributes={attributes} id={`block-${clientId}`} />

				<div className={prefix}>
					{isIcon && icon?.class && <div className={`bBlocksInfoBoxIcon${oldClass('infoBoxIcon')}`}><i className={icon?.class}></i></div>}

					<RichText className={`bBlocksInfoBoxTitle${oldClass('infoBoxTitle')}`} tagName='h3' value={title} onChange={val => setAttributes({ title: val })} placeholder={__('Info box title', 'b-blocks')} inlineToolbar />

					{isDesc && <RichText className={`bBlocksInfoBoxDescription${oldClass('infoBoxDescription')}`} tagName='p' value={desc} onChange={val => setAttributes({ desc: val })} placeholder={__('Info box description', 'b-blocks')} inlineToolbar />}

					{isBtn && <RichText className={`bBlocksInfoBoxButton${oldClass('infoBoxButton')}`} tagName='a' value={btn} href={sanitizeURL(btnLink)} target={isLinkNewTab ? '_blank' : ''} rel='noreferrer noopener' onChange={val => setAttributes({ btn: val })} placeholder={__('Click Me', 'b-blocks')} inlineToolbar />}
				</div>
			</div>
		</div>
	</>;
};
export default Edit;