import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import { ColorControl } from '../../../../../../../bpl-tools/Components';

// Lightbox (Style tab): background, the colour of its buttons and texts, and the button background. A styled lightbox
// belongs to this gallery (it no longer shares one lightbox with the other galleries of the page).
const LightboxStyle = ({ attributes, setAttributes }) => {
	const { lightboxStyle = {} } = attributes;
	// One line per change, in place of the same spread in every control below.
	const setStyle = (key, val) => setAttributes({ lightboxStyle: { ...lightboxStyle, [key]: val } });

	return <PanelBody className='bPlPanelBody' title={__('Lightbox', 'b-blocks')} initialOpen={false}>
		<ColorControl label={__('Background:', 'b-blocks')} value={lightboxStyle?.bg} onChange={val => setStyle('bg', val)} />
		<ColorControl className='bPlMT10' label={__('Buttons and Text:', 'b-blocks')} value={lightboxStyle?.color} onChange={val => setStyle('color', val)} />
		<ColorControl className='bPlMT10' label={__('Button Background:', 'b-blocks')} value={lightboxStyle?.btnBg} onChange={val => setStyle('btnBg', val)} />
		<p className='bPlMT10'><small>{__('A styled lightbox shows this gallery only.', 'b-blocks')}</small></p>
	</PanelBody>;
};
export default LightboxStyle;
