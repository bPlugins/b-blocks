import { useRef } from 'react';
import { withSelect } from '@wordpress/data';
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

import useAnimation from '../../../../../bpl-tools/hooks/useAnimation';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import SVGShape from '../Common/SVGShape';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, innerBlocks, device } = props;
	const { shape, advanced } = attributes;
	const { top, bottom } = shape;

	const blockProps = useBlockProps();

	const ref = useRef();
	useAnimation(ref.current, advanced?.animation);

	return <div {...blockProps}>
		<Settings attributes={attributes} setAttributes={setAttributes} device={device} id={blockProps.id} />

		<div ref={ref}>
			<Style attributes={attributes} id={blockProps.id} isBackend={true} device={device} />

			<div className={prefix}>
				{!!top?.uploadSvg?.url || 'none' !== top?.type && <div className={`bBlocksContainerShape bBlocksContainerShapeTop${oldClass('shaped')}${oldClass('topShaped')}`}>
					<SVGShape data={top} isBackend={true} />
				</div>}

				<div className={`${prefix}Content`}>
					<InnerBlocks renderAppender={() => !innerBlocks?.length ? <InnerBlocks.ButtonBlockAppender /> : <InnerBlocks.DefaultBlockAppender />} />
				</div>

				{!!bottom?.uploadSvg?.url || 'none' !== bottom?.type ? <div className={`bBlocksContainerShape bBlocksContainerShapeBottom${oldClass('shaped')}${oldClass('bottomShaped')}`}>
					<SVGShape data={bottom} isBackend={true} />
				</div> : null}
			</div>
		</div>
	</div>
}

export default withSelect((select, { clientId }) => {
	const { getBlocks } = select('core/block-editor');

	return {
		innerBlocks: getBlocks(clientId),
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop'
	}
})(Edit);