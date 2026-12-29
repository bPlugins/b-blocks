import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, Notice } from '@wordpress/components';

const Navigation = ({ attributes, setAttributes }) => {
	const { isPrevNext } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Navigation', 'b-blocks')} initialOpen={false}>

		<ToggleControl label={__('Show Previous/Next Buttons', 'b-blocks')} checked={isPrevNext} onChange={val => setAttributes({ isPrevNext: val })} />

		<Notice className='bPlMT20' status='info' isDismissible={false}>
			{__('Hiding the buttons on tablet or mobile is a Pro option.', 'b-blocks')}
		</Notice>

	</PanelBody>;
};
export default Navigation;
