import '../utils/i18nFallback';
import { __ } from '@wordpress/i18n';
import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import { controlsHandler } from './utils/functions';
import { prefix } from './utils/data';
import oldClass from '../utils/oldClass';

document.addEventListener('DOMContentLoaded', () => {
	const videoEls = document.querySelectorAll('.wp-block-b-blocks-video[data-attributes]');
	videoEls.forEach(videoEl => {
		try {
			const attributes = JSON.parse(videoEl.dataset.attributes);
			if (!attributes.source) return; // No video chosen yet: no empty player.

			createRoot(videoEl).render(<>
				<Style attributes={attributes} id={videoEl.id} />

				<RenderVideo attributes={attributes} />
			</>);

			videoEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});

const RenderVideo = ({ attributes }) => {
	const { source, poster, controls, repeat, autoplay, muted, resetOnEnd, autoHideControl } = attributes;

	const videoEl = useRef(null);

	useEffect(() => {
		new Plyr(videoEl.current, {
			controls: controlsHandler(controls),
			clickToPlay: false,
			loop: { active: repeat },
			muted,
			autoplay,
			resetOnEnd,
			hideControls: autoHideControl,
		});
	}, []);

	return <div className={prefix}>
		<div className={`bBlocksVideoWrapper${oldClass('videoWrapper')}`}>
			<video controls playsInline data-poster={poster} preload='metadata' ref={videoEl}>
				{__('Your browser does not support the video tag.', 'b-blocks')}
				<source src={source} type='video/mp4' />
			</video>
		</div>
	</div>
} 