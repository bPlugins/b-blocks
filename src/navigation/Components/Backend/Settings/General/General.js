import { __ } from '@wordpress/i18n';
import { PanelBody, SelectControl, ToggleControl, } from '@wordpress/components';

import { BtnGroup, HelpPanel, Label } from '../../../../../../../bpl-tools/Components';

import { alignments, buttonTypes, displayMenuTypes, orientations, verticalAlignments } from '../../../../utils/options';

const General = (props) => {
	const { attributes, updateObj } = props;
	const { layout, hamburger } = attributes;

	return <>
		<HelpPanel slug='b-blocks' />

		<PanelBody className='bPlPanelBody' title={__('Layout', 'b-blocks')} initialOpen={true}>
			<SelectControl label={__('Orientation', 'b-blocks')} labelPosition='left' value={layout.orientation} onChange={(val) => updateObj('layout', val, 'orientation')} options={orientations} />

			{/* <SelectControl
				className='bPlMT20'
				label={__('Preset', 'b-blocks')} labelPosition='left'
				options={[
					{ label: 'Preset 1', value: 'preset-1' },
					{ label: 'Preset 2', value: 'preset-2' },
					{ label: 'Preset 3', value: 'preset-3' },
				]}
				value={layout.preset}
				onChange={(val) => updateObj('layout', val, 'preset')}
			/> */}

			{layout.orientation === 'is-horizontal' && <>
				<ToggleControl className='bPlMT20' label={__('Allow wrap to multiple lines', 'b-blocks')} checked={layout.isWrapMultipleLine} onChange={(val) => updateObj('layout', val, 'isWrapMultipleLine')} />

				<BtnGroup className='bPlMT20' label={__('Alignment', 'b-blocks')} value={layout.alignment} onChange={(val) => updateObj('layout', val, 'alignment')} options={alignments} isIcon={true} size='small' />
			</>}

			{layout.orientation === 'is-vertical' && <BtnGroup className='bPlMT20' label={__('Alignment', 'b-blocks')} value={layout.verticalAlignment} onChange={(val) => updateObj('layout', val, 'verticalAlignment')} options={verticalAlignments} isIcon={true} />}
		</PanelBody>


		<PanelBody className='bPlPanelBody' title={__('Dropdown / Sub Menus', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Open on Click', 'b-blocks')} checked={layout.isOpenOnClick} onChange={(val) => updateObj('layout', val, 'isOpenOnClick')} />

			{!layout.isOpenOnClick && <ToggleControl className='bPlMT20' label={__('Show arrow(caret icon)', 'b-blocks')} checked={layout.isMenuIcon} onChange={(val) => updateObj('layout', val, 'isMenuIcon')} />}
		</PanelBody>


		<PanelBody className='bPlPanelBody' title={__('Hamburger Menu', 'b-blocks')} initialOpen={false}>
			<BtnGroup label={__('Button Type', 'b-blocks')} value={hamburger.buttonType} onChange={(val) => updateObj('hamburger', val, 'buttonType')} options={buttonTypes} isTextIcon={true} />

			<Label>{__('Display Hamburger Menu', 'b-blocks')}</Label>
			<BtnGroup value={hamburger.displayMenu} onChange={(val) => updateObj('hamburger', val, 'displayMenu')} isTextIcon={true} options={displayMenuTypes} />
		</PanelBody>
	</>
};
export default General;