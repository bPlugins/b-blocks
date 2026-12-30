import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { btn, icon, iconPosition } = attributes;

	return <>
		<Settings settings={props} />

		<div {...useBlockProps()}>
			<div>
				<Style attributes={attributes} id={`block-${clientId}`} />

				<div className={prefix}>
					<a href='#' className={`bBlocksMailtoButton${oldClass('mailtoui')}${oldClass('mailtoButton')}`}>
						{'left' === iconPosition && icon?.class && <i className={icon?.class}></i>}

						<RichText tagName='span' value={btn} onChange={val => setAttributes({ btn: val })} placeholder={__('Send E-mail', 'b-blocks')} inlineToolbar />

						{'right' === iconPosition && icon?.class && <i className={icon?.class}></i>}
					</a>
				</div>
			</div>
		</div>
	</>;
};
export default Edit;