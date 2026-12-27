import { useState } from 'react';
import { useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import DotLottiePlayer from '../Common/DotLottiePlayer';
import { prefix } from '../../utils/data';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;

	// Animation ids inside the loaded file (a .lottie file can hold several), for the Animation setting.
	const [animationIds, setAnimationIds] = useState([]);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} animationIds={animationIds} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} />

			<div className={prefix}>
				<DotLottiePlayer attributes={attributes} onLoad={setAnimationIds} />
			</div>
		</div>
	</>;
};
export default Edit;
