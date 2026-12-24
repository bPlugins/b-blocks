import { __ } from '@wordpress/i18n';
import { PanelBody, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { ColorControl } from '../../../../../../../bpl-tools/Components';
import { BorderControl } from '../../../../../../../bpl-tools/Components/Deprecated';
import { pxUnit, emUnit } from '../../../../../../../bpl-tools/utils/options';

// Pagination bullets and Previous/Next buttons; shown only when at least one of them is on.
const OptionsStyle = ({ attributes, setAttributes }) => {
	const { isPage, isPrevNext, pageColor, pageWidth, pageHeight, pageBorder, prevNextColor } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Options', 'b-blocks')} initialOpen={false}>
		{isPage && <>
			<ColorControl label={__('Pagination Bullets Color:', 'b-blocks')} value={pageColor} onChange={val => setAttributes({ pageColor: val })} defaultColor='#fff' />

			<UnitControl className='bPlMT20' label={__('Pagination Width:', 'b-blocks')} labelPosition='left' value={pageWidth} onChange={val => setAttributes({ pageWidth: val })} units={[pxUnit(), emUnit()]} />

			<UnitControl className='bPlMT20' label={__('Pagination Height:', 'b-blocks')} labelPosition='left' value={pageHeight} onChange={val => setAttributes({ pageHeight: val })} units={[pxUnit(), emUnit()]} />

			<BorderControl label={__('Pagination Border:', 'b-blocks')} value={pageBorder} onChange={val => setAttributes({ pageBorder: val })} defaults={{ radius: '50%' }} />
		</>}

		{isPrevNext && <ColorControl label={__('Previous/Next Buttons Color:', 'b-blocks')} value={prevNextColor} onChange={val => setAttributes({ prevNextColor: val })} defaultColor='#fff' />}
	</PanelBody>;
};
export default OptionsStyle;
