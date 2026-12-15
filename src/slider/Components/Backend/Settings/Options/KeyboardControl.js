import { __ } from '@wordpress/i18n';
import { PanelBody, Notice } from '@wordpress/components';

const KeyboardControl = () => {

	return <PanelBody className='bPlPanelBody' title={__('Keyboard Control', 'b-blocks')} initialOpen={false}>

		<Notice className='mt20' status='info' isDismissible={false}>
			{__('Enable Keyboard Control is a Pro option.', 'b-blocks')}
		</Notice>

	</PanelBody>;
};
export default KeyboardControl;
