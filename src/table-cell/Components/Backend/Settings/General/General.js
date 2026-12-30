import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, Flex } from '@wordpress/components';

import { BtnGroup, Device, HelpPanel, Label } from '../../../../../../../bpl-tools/Components';
import { imgAlignOptions } from '../../../../utils/options';


const General = (props) => {
	const { attributes, updateObj, device } = props;
	const {settings, styles } = attributes;

	return <>
		<HelpPanel slug='b-blocks' docsLink='https://bblockswp.com/docs/' />


		<PanelBody className='bPlPanelBody' title={__('Table Cell', 'b-blocks')}>
			<Flex align='center' justify='space-between'>
				<Label className="">{__('Alignment', 'b-blocks')}</Label>
				<Device />
			</Flex>
			<BtnGroup className="bPlMT10" value={styles.alignment[device]} onChange={val => updateObj('styles', val, 'alignment', device)} options={imgAlignOptions} isIcon={true} size='default' />
			
			<RangeControl
				className='bPlMT10'
				label={__('Row Span', 'b-blocks')}
				value={settings.rowSpan}
				onChange={val => updateObj('settings', val, 'rowSpan')}
			/>

			<RangeControl
				label={__('Column Span', 'b-blocks')}
				value={settings.colSpan}
				onChange={val => updateObj('settings', val, 'colSpan')}
			/>

		</PanelBody>
	</>
}
export default General;
