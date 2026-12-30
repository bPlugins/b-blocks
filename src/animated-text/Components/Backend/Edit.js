import { useEffect, useRef } from 'react';
import { useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { animateText } from '../../utils/animateText';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { loop, animateIn, inEffect, inSequence, outEffect, outSequence, content } = attributes;

	const id = `block-${clientId}`;

	const contentRef = useRef(null);

	useEffect(() => {
		if (contentRef.current) {
			return animateText(contentRef.current, content, attributes);
		}
	}, [loop, animateIn, inEffect, inSequence, outEffect, outSequence, content]);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={id} />

			<div className={prefix}>
				<p className={`bBlocksAnimatedTextContent${oldClass('content')}`} ref={contentRef} />
			</div>
		</div>
	</>;
};
export default Edit;