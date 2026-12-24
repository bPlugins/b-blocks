import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';

import { Typography } from '../../../../../../../bpl-tools/Components';
import { BorderControl, SpaceControl } from '../../../../../../../bpl-tools/Components/Deprecated';

const SlideButton = ({ attributes, setAttributes }) => {
	const { isBtn, linkTarget, btnTypo, btnPadding, btnBorder } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Slide Button', 'b-blocks')} initialOpen={false}>
		<ToggleControl label={__('Show Button', 'b-blocks')} checked={isBtn} onChange={val => setAttributes({ isBtn: val })} />

		{isBtn && <>
			<ToggleControl className='bPlMT10' label={__('Open link in new tab', 'b-blocks')} checked={'_blank' === linkTarget} onChange={val => setAttributes({ linkTarget: val ? '_blank' : '' })} />

			<Typography value={btnTypo} onChange={val => setAttributes({ btnTypo: val })} defaults={{ fontSize: { desktop: 16, tablet: 16, mobile: 16 } }} />

			<SpaceControl className='bPlMT20' label={__('Padding:', 'b-blocks')} value={btnPadding} onChange={val => setAttributes({ btnPadding: val })} defaults={{ vertical: '12px', horizontal: '35px' }} />

			<BorderControl label={__('Border:', 'b-blocks')} value={btnBorder} onChange={val => setAttributes({ btnBorder: val })} defaults={{ radius: '3px' }} />
		</>}
	</PanelBody>;
};
export default SlideButton;
