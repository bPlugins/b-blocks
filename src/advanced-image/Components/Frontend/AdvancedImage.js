import { sanitizeHTML } from '../../../../../bpl-tools/utils/common';

import { prefix } from '../../utils/data';
import Image from '../Common/Image';
import oldClass from '../../../utils/oldClass';

const AdvancedImage = ({ attributes, featuredImageURL }) => {
	const { image, caption, featuredImageAlt = 'Featured Image' } = attributes;
	const { sourceType, source, link } = image;
	const { enabled, text } = caption;

	return <div className={prefix}>
		<div className={`bBlocksAdvancedImageFigure${oldClass('image')}`}>
			{'custom' === sourceType ? <>
				{source.url && <>
					<Image image={source} link={link} />

					{enabled && <div className={`bBlocksAdvancedImageCaption${oldClass('caption')}`}>
						<p dangerouslySetInnerHTML={{ __html: sanitizeHTML(text) }} />
					</div>}
				</>}
			</> :
				<Image image={{ url: featuredImageURL, alt: featuredImageAlt }} link={link} />
			}
		</div>
	</div>
}
export default AdvancedImage;