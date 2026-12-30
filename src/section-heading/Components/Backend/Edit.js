import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { title, isSep, isDesc, desc } = attributes;

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...useBlockProps()}>
			<div>
				<Style attributes={attributes} id={`block-${clientId}`} />

				<div className={prefix}>
					<RichText className={`bBlocksSectionHeadingTitle${oldClass('sectionHeadingTitle')}`} tagName='h2' value={title} onChange={val => setAttributes({ title: val })} placeholder={__('Section heading title', 'b-blocks')}
						// inlineToolbar
					/>

					{isSep && <span className={`bBlocksSectionHeadingSeparator${oldClass('sectionHeadingSeparator')}`}></span>}

					{isDesc && <RichText className={`bBlocksSectionHeadingDescription${oldClass('sectionHeadingDescription')}`} tagName='p' value={desc} onChange={val => setAttributes({ desc: val })} placeholder={__('Section heading description', 'b-blocks')}
						// inlineToolbar
					/>}
				</div>
			</div>
		</div>
	</>;
};
export default Edit;