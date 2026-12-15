import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import { ItemsPanel } from '../../../../../../../bpl-tools/Components';
import ImageSettings from './ImageSettings';

const Images = ({ attributes, setAttributes, filterImages }) => {
	const { images = [], isFilter = false, galleryCategories = [] } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Images', 'b-blocks')} initialOpen={false}>
		{isFilter && !(Array.isArray(galleryCategories) && galleryCategories?.length) && <p>{__('Add categories in the Filter panel first.', 'b-blocks')}</p>}

		<ItemsPanel {...{ attributes, setAttributes, filterImages }} arrKey='images' itemLabel={__('Image', 'b-blocks')} design='sortable' ItemSettings={ImageSettings} handleAdd={() => {
			const frame = wp.media({ title: __('Add Images', 'b-blocks'), multiple: true, library: { type: 'image' } });
			frame.on('select', () => setAttributes({ images: [...images, ...filterImages(frame.state().get('selection').toJSON())] }));
			frame.open();
		}} />
	</PanelBody>;
};
export default Images;
