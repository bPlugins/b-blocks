import { __ } from '@wordpress/i18n';
import { PanelBody, Notice } from '@wordpress/components';

const FreeMode = () => {

	return <PanelBody className='bPlPanelBody' title={__('Free Mode', 'b-blocks')} initialOpen={false}>

		<Notice className='mt20' status='info' isDismissible={false}>
			{__('Enable Free Mode and Sticky are Pro options.', 'b-blocks')}
		</Notice>

	</PanelBody>;
};
export default FreeMode;
