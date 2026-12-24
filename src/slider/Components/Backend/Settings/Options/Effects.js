import { __ } from '@wordpress/i18n';
import { PanelBody, PanelRow, SelectControl, Notice } from '@wordpress/components';

import { Label } from '../../../../../../../bpl-tools/Components';

import { effects } from '../../../../utils/options';

const Effects = ({ attributes, setAttributes }) => {
	const { effect } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Effects', 'b-blocks')} initialOpen={false}>
		<PanelRow>
			<Label className=''>{__('Effect:', 'b-blocks')}</Label>
			<SelectControl value={effect}
				onChange={val => setAttributes({
					effect: val,
					columns: { desktop: 1, tablet: 1, mobile: 1 },
					sliderWidth: '100%',
					sliderHeight: '400px'
				})}
				options={effects}
			/>
		</PanelRow>
		<small>{__('To work fade and creative effects properly, set single column per view.', 'b-blocks')}</small>
		<br />
		<small>{__('Some settings may change when effect will be changed.', 'b-blocks')}</small>

		<Notice className='bPlMT20' status='info' isDismissible={false}>
			{__('Effect: Cube, Coverflow, Flip and Cards are Pro options.', 'b-blocks')}
		</Notice>
	</PanelBody>;
};
export default Effects;
