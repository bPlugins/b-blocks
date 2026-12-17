import { __ } from '@wordpress/i18n';

import './ProBlocksNotice.scss';

const proBlocks = [
	__('Logo Slider', 'b-blocks'),
	__('Code Highlight', 'b-blocks'),
	__('Key Takeaways', 'b-blocks'),
	__('Stat Cards', 'b-blocks'),
	__('Article Card', 'b-blocks'),
	__('Event Card', 'b-blocks'),
	__('File Download Card', 'b-blocks'),
	__('Document Embed', 'b-blocks'),
	__('Image Hotspot', 'b-blocks'),
	__('Stacked Cards', 'b-blocks'),
	__('Advanced Search', 'b-blocks'),
	__('Content Ticker', 'b-blocks'),
	__('One Page Navigation', 'b-blocks'),
	__('Google Map', 'b-blocks'),
	__('Woo Product Carousel', 'b-blocks')
];

const ProBlocksNotice = () => <div className='bBlocksProBlocksNotice'>
	<p>{__('These blocks are available in bBlocks Pro:', 'b-blocks')}</p>

	<ul>
		{proBlocks.map(title => <li key={title}>{title}</li>)}
	</ul>
</div>;
export default ProBlocksNotice;
