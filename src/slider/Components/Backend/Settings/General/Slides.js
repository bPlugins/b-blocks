import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import { ItemsPanel } from '../../../../../../../bpl-tools/Components';

import ItemSettings from '../ItemSettings';

const Slides = ({ attributes, setAttributes, clientId, activeIndex, setActiveIndex, newSlide }) => {

	return <PanelBody className='bPlPanelBody' title={__('Slides', 'b-blocks')}>
		<ItemsPanel attributes={attributes} setAttributes={setAttributes} clientId={clientId} arrKey='slides' activeIndex={activeIndex} setActiveIndex={setActiveIndex} newItem={newSlide} ItemSettings={ItemSettings} itemLabel={__('Slide', 'b-blocks')} design={'all'} />
	</PanelBody>;
};
export default Slides;
