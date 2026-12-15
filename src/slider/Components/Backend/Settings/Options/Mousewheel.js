import { __ } from '@wordpress/i18n';
import { PanelBody, Notice } from '@wordpress/components';
const Mousewheel = () => {

	return <PanelBody className='bPlPanelBody' title={__('Mousewheel', 'b-blocks')} initialOpen={false}>

		<Notice className='mt20' status='info' isDismissible={false}>
			{__('Enable Slide on Mousewheel is a Pro option.', 'b-blocks')}
		</Notice>
	</PanelBody>;
};
export default Mousewheel;
