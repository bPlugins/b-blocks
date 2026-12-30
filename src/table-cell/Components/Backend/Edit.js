import { __ } from '@wordpress/i18n';
import { InnerBlocks, useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { withSelect } from '@wordpress/data';
import { updateAttributes } from '../../../../../bpl-tools/utils/functions';
import useInnerTemplate from '../../../utils/useInnerTemplate';

const Edit = props => {
	const { attributes, setAttributes, clientId, device, innerBlocks, parentClientId } = props;

	useInnerTemplate(clientId, [['core/paragraph', { placeholder: __('Type / to choose a block', 'b-blocks') }]]);

	const { settings, tagName: Tag = 'td',className } = attributes;
	const innerBlocksProps = useInnerBlocksProps(
		useBlockProps({ tagName: Tag, className }),
		{
			templateLock: false,
			renderAppender: innerBlocks?.length > 0 ? undefined : InnerBlocks.ButtonBlockAppender,
			directInsert:false
		}
	);

	const updateObj = updateAttributes(attributes, setAttributes);

	return <>
		<Settings {...{ attributes, setAttributes, device, updateObj, clientId, parentClientId }} />
		<Style attributes={attributes} id={`block-${clientId}`} />
		<Tag {...innerBlocksProps} colSpan={settings?.colSpan} rowSpan={settings.rowSpan}>
		</Tag>
	</>;
}
export default 	withSelect((select,{clientId}) => {
	const { getBlocks, getBlockRootClientId } = select('core/block-editor');
	const parentClientId = getBlockRootClientId(clientId);

	return {
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop',
		innerBlocks: getBlocks(clientId),
		parentClientId
	};
}) (Edit);