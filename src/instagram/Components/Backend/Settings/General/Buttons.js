import { __ } from '@wordpress/i18n';
import { PanelBody, TextControl, ToggleControl, __experimentalNumberControl as NumberControl } from '@wordpress/components';

import { Label } from '../../../../../../../bpl-tools/Components';
import { Flex } from '@wordpress/components';

// The follow link and the pager: both are optional and both carry their own label.
const Buttons = ({ attributes, updateObj }) => {
	const { elements = {}, source = {} } = attributes;

	return <>
		<PanelBody className='bPlPanelBody' title={__('Follow Button', 'b-blocks')} initialOpen={false}>
			<ToggleControl className='bPlMT10' label={__('Show Follow Button', 'b-blocks')} checked={elements.followButton} onChange={(val) => updateObj('elements', val, 'followButton')} />

			{elements.followButton && <>
				<TextControl className='bPlMT10' label={__('Label', 'b-blocks')} value={elements.followLabel || ''} onChange={(val) => updateObj('elements', val, 'followLabel')} />

				<ToggleControl className='bPlMT10' label={__('Place Below The Grid', 'b-blocks')} checked={elements.followInFooter} onChange={(val) => updateObj('elements', val, 'followInFooter')} help={__('Off, it sits beside the profile above the grid.', 'b-blocks')} />
			</>}
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Load More', 'b-blocks')} initialOpen={false}>
			<ToggleControl className='bPlMT10' label={__('Show Load More', 'b-blocks')} checked={elements.loadMore} onChange={(val) => updateObj('elements', val, 'loadMore')} />

			<Flex className='bPlMT10'>
				<Label className='flex2'>{__('Posts Per Page', 'b-blocks')}</Label>

				<NumberControl className='flex1' value={source.perPage} onChange={(val) => updateObj('source', parseInt(val, 10) || 1, 'perPage')} min={1} max={100} />
			</Flex>

			<small>{__('With Load More off, only this many posts are ever shown.', 'b-blocks')}</small>

			{elements.loadMore && <TextControl className='bPlMT20' label={__('Label', 'b-blocks')} value={elements.loadMoreLabel || ''} onChange={(val) => updateObj('elements', val, 'loadMoreLabel')} />}
		</PanelBody>
	</>;
};

export default Buttons;
