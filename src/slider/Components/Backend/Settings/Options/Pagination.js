import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, Notice } from '@wordpress/components';

const Pagination = ({ attributes, setAttributes }) => {
	const { isPage, isPageClickable, isPageDynamic } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Pagination', 'b-blocks')} initialOpen={false}>
		<ToggleControl label={__('Show Pagination', 'b-blocks')} checked={isPage} onChange={val => setAttributes({ isPage: val })} />

		{isPage && <>
			<ToggleControl className='bPlMT10' label={__('Enable Pagination Clickable', 'b-blocks')} checked={isPageClickable} onChange={val => setAttributes({ isPageClickable: val })} />

			<ToggleControl className='bPlMT10' label={__('Enable Pagination Dynamic Bullets', 'b-blocks')} checked={isPageDynamic} onChange={val => setAttributes({ isPageDynamic: val })} />
		</>}
		<Notice className='bPlMT20' status='info' isDismissible={false}>
			{__('Hiding the pagination on tablet or mobile is a Pro option.', 'b-blocks')}
		</Notice>
	</PanelBody>;
};
export default Pagination;
