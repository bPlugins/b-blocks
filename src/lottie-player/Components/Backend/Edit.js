import { useState, useEffect, useRef } from 'react';
import { useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import DotLottiePlayer from '../Common/DotLottiePlayer';
import { toggleAttr } from '../../utils/functions';
import { prefix } from '../../utils/data';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { file, isControls, isAutoplay, isLoop, background, activeAnimationId = '' } = attributes;

	const lottieEl = useRef(null);
	// Animation ids inside the loaded file (a .lottie file can hold several), for the Animation setting.
	const [animationIds, setAnimationIds] = useState([]);

	const id = `block-${clientId}`;

	// The block is inside the editor iframe, so look the holder up by ref (a document.querySelector here searched the parent page and found nothing).
	const holderRef = useRef(null);

	// Set or Remove attributes
	useEffect(() => {
		const lottieWrapper = holderRef.current;

		lottieWrapper ? lottieWrapper.innerHTML = '' : '';

		// Created by the iframe document: a player made by the parent window cannot attach its styles inside the iframe.
		const reInitPlayer = (lottieWrapper?.ownerDocument || document).createElement('dotlottie-player');
		toggleAttr(reInitPlayer, file, 'src', file);
		toggleAttr(reInitPlayer, isControls, 'controls', '');
		toggleAttr(reInitPlayer, isAutoplay, 'autoplay', '');
		toggleAttr(reInitPlayer, isLoop, 'loop', true);
		toggleAttr(reInitPlayer, true, 'mode', 'normal');
		toggleAttr(reInitPlayer, true, 'speed', 1);
		toggleAttr(reInitPlayer, true, 'direction', 1);
		toggleAttr(reInitPlayer, background, 'background', background);
		toggleAttr(reInitPlayer, true, 'debug');
		toggleAttr(reInitPlayer, activeAnimationId, 'activeanimationid', activeAnimationId);

		lottieWrapper ? lottieWrapper.appendChild(reInitPlayer) : '';

		reInitPlayer.addEventListener('ready', () => setAnimationIds((reInitPlayer.getManifest()?.animations || []).map(animation => animation.id)));
	}, [file, isControls, isAutoplay, isLoop, background, activeAnimationId]);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} animationIds={animationIds} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={id} />

			<div className={prefix}>
				<span className='lottieHolder' ref={holderRef}>
					<DotLottiePlayer ref={lottieEl} attributes={attributes} />
				</span>
			</div>
		</div>
	</>;
};
export default Edit;