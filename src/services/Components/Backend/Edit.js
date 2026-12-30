import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import useInnerTemplate from '../../../utils/useInnerTemplate';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { layout, columns } = attributes;

	useInnerTemplate(clientId, [['b-blocks/service'], ['b-blocks/service'], ['b-blocks/service']]);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} clientId={clientId} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} isBackend={true} />

			<div className={`${prefix} ${prefix}-${layout} bBlocksColumns-${columns.desktop} bBlocksColumnsTablet-${columns.tablet} bBlocksColumnsMobile-${columns.mobile}${oldClass(`${layout} columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`)}`}>
				<InnerBlocks allowedBlocks={['b-blocks/service']} />
			</div>
		</div>
	</>;
};
export default Edit;