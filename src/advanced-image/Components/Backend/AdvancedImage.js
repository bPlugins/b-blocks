
import { __ } from '@wordpress/i18n';
import { RichText } from '@wordpress/block-editor';

import { MediaPlaceholder } from '../../../../../bpl-tools/Components';
import { updateData } from '../../../../../bpl-tools/utils/functions';

import Image from '../Common/Image';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const AdvancedImage = ({ attributes, setAttributes, featuredImageURL }) => {
	const { image, caption } = attributes;
	const { sourceType, source, link } = image;
	const { enabled, text } = caption;

	return <div className={prefix}>
		<div className={`bBlocksAdvancedImageFigure${oldClass('image')}`}>
			{'custom' === sourceType ? <>
				{source.url ? <>
					<Image image={source} link={link} isBackend={true} />

					{enabled && <div className={`bBlocksAdvancedImageCaption${oldClass('caption')} `}>
						<RichText tagName='p' value={text} onChange={(v) => setAttributes({ caption: updateData(caption, v, 'text') })} placeholder={__('Add Caption...', 'b-blocks')} />
					</div>}
				</> :
					<MediaPlaceholder label={__('Custom Image', 'b-blocks')} onChange={({ id, url, alt, title }) => setAttributes({ image: { ...image, source: { id, url, alt, title } } })} />
				}
			</> : <>
				<Image image={{ url: featuredImageURL, alt: __('Featured Image', 'b-blocks') }} link={link} isBackend={true} />

				{!featuredImageURL && <div className='featureImageNotFound'>
					<h3>{__('Warning !!!', 'b-blocks')}</h3>
					<p>{__('Seems like you have not added a Featured Image for this post. Please make sure to add a Featured Image and try again.', 'b-blocks')}</p>
				</div>}
			</>}
		</div>
	</div>
};
export default AdvancedImage;
