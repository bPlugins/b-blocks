import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import { Background, ColorControl } from '../../../../../../../bpl-tools/Components';

const BodyStyle = ({ attributes, updateObj }) => {
	const { body = {} } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Body', 'b-blocks')} initialOpen={false}>
		<Background label={__('Background', 'b-blocks')} value={body.bg || {}} onChange={(val) => updateObj('body', val, 'bg')} />

		<ColorControl className='bPlMT10' label={__('Text Color:', 'b-blocks')} value={body.color} onChange={(val) => updateObj('body', val, 'color')} />
	</PanelBody>;
};
export default BodyStyle;
