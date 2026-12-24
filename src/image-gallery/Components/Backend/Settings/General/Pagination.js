import { __ } from '@wordpress/i18n';
import { PanelBody, SelectControl, TextControl, __experimentalNumberControl as NumberControl } from '@wordpress/components';

const Pagination = ({ attributes, setAttributes }) => {
	const { pagination = {} } = attributes;
	const { type = '', perPage = '', btnText = '' } = pagination || {};

	return <PanelBody className='bPlPanelBody' title={__('Pagination', 'b-blocks')} initialOpen={false}>

		<SelectControl label={__('Type', 'b-blocks')} value={type} onChange={val => setAttributes({ pagination: { ...pagination, type: val } })} options={[
			{ label: __('None (all images)', 'b-blocks'), value: '' },
			{ label: __('Load more button', 'b-blocks'), value: 'loadMore' }
		]} __next40pxDefaultSize __nextHasNoMarginBottom />

		{'' !== type && <>
			<NumberControl className='bPlMT10' label={__('Images per page', 'b-blocks')} min={1} placeholder='6' value={perPage} onChange={val => setAttributes({ pagination: { ...pagination, perPage: val } })} __next40pxDefaultSize />

			{('loadMore' === type) && <TextControl className='bPlMT10' label={__('Button text', 'b-blocks')} placeholder={__('Load more', 'b-blocks')} value={btnText} onChange={val => setAttributes({ pagination: { ...pagination, btnText: val } })} __next40pxDefaultSize __nextHasNoMarginBottom />}
		</>}

	</PanelBody>;
};
export default Pagination;
