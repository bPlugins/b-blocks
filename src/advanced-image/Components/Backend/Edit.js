import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { useBlockProps } from '@wordpress/block-editor';

import Style from '../Common/Style';
import Settings from './Settings/Settings';
import AdvancedImage from './AdvancedImage';
import { imageRegularIcon, imageSolidIcon } from '../../utils/icons';
import { updateAttributes } from '../../../../../bpl-tools/utils/functions';

const Edit = props => {
	const { attributes, setAttributes, clientId, device, featuredImageURL } = props;
	const { image } = attributes;
	const { sourceType } = image;

	const updateObj = updateAttributes(attributes, setAttributes);

	return <>
		<Settings {...{ attributes, setAttributes, updateObj }} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} device={device} isBackend={true} />

			<div className='bblocks-advanced-image'>
				{!sourceType ?
					<div className='sourceSelector'>
						<h4>{__('Choose Your Image Source', 'b-blocks')}</h4>

						<div className='sourceOptions'>
							{[
								{ label: __('Custom Image', 'b-blocks'), value: 'custom', icon: imageRegularIcon },
								{ label: __('Featured Image', 'b-blocks'), value: 'featured', icon: imageSolidIcon }
							].map(({ label, value, icon }) => <div key={value} onClick={() => setAttributes({ image: { ...image, sourceType: value } })}>
								{icon}

								{label}
							</div>)}
						</div>
					</div> :
					<AdvancedImage attributes={attributes} setAttributes={setAttributes} featuredImageURL={featuredImageURL} />
				}
			</div>
		</div>
	</>;
}
export default withSelect((select, props) => {
	const { layout } = props.attributes;
	const { size } = layout;

	const { getEntityRecord } = select('core');

	const featureMediaID = select('core/editor')?.getEditedPostAttribute?.('featured_media');
	const mediaObj = getEntityRecord('postType', 'attachment', featureMediaID, { context: 'view' });

	const featuredImageURL = mediaObj?.media_details?.sizes[size]?.source_url || mediaObj?.source_url;

	return {
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop',
		featuredImageURL
	}
})(Edit);