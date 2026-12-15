import { __ } from '@wordpress/i18n';
import { Notice, PanelBody } from '@wordpress/components';

const ConditionsPanel = () => {


	return <PanelBody className='bPlPanelBody' title={`${__('Show/Hide Conditions', 'b-blocks')}`} initialOpen={false}>

		<Notice className='mt20' status='info' isDismissible={false}>
			{__('Show or Hide this field, Match all or any rules, Field, Operator, Value, Add rule and Remove rule are Pro options.', 'b-blocks')}
		</Notice>
	</PanelBody>;
};
export default ConditionsPanel;
