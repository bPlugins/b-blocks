import { useBlockProps, InnerBlocks, Inserter } from '@wordpress/block-editor';
import { hasBlockSupport } from '@wordpress/blocks';
import { Button } from '@wordpress/components';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import Shape from '../Common/Shape';
import useInnerTemplate from '../../../utils/useInnerTemplate';
import oldClass from '../../../utils/oldClass';

const innerBlocksTemplate = [
	['core/heading', { content: 'Creative Shape Divider', textAlign: "center", style: { typography: { fontSize: "52px" } }, textColor: 'white' }],
	['core/paragraph', { content: 'Write a short text here. The shape below divides this section from the next one.', align: 'center', style: { typography: { fontSize: '18px' } }, textColor: 'white' }],
];

// WordPress 7.0 centers a paragraph with style.typography.textAlign: its align attribute is deprecated there.
const centeredTemplate = [
	innerBlocksTemplate[0],
	['core/paragraph', { ...innerBlocksTemplate[1][1], align: undefined, style: { typography: { fontSize: '18px', textAlign: 'center' } } }],
];

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;

	useInnerTemplate(clientId, hasBlockSupport('core/paragraph', 'typography.textAlign') ? centeredTemplate : innerBlocksTemplate);

	return <>

		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} />

			<Shape attributes={attributes} />

			<div className={`bBlocksShapeDividerContent${oldClass('shapeContent')}`}>
				<InnerBlocks renderAppender={() => <Inserter rootClientId={clientId} isAppender renderToggle={({ onToggle, disabled }) => <Button onClick={onToggle} disabled={disabled} icon='plus-alt'> </Button>} />}/>
			</div>
		</div>

	</>;
};
export default Edit;