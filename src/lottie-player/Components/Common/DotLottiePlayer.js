import { useEffect, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';

import { sanitizeColor } from '../../../utils/functions';
import { prefix } from '../../utils/data';
import { createPlayer, loadFile } from '../../utils/lottie';
import oldClass from '../../../utils/oldClass';

/**
 * Plays a .json or .lottie file, on the page and in the editor.
 */
const DotLottiePlayer = ({ attributes, onLoad }) => {
	const { file, isControls, isAutoplay, isLoop, isHover = false, mode = 'normal', direction = 1, count = 0, speed = 1, intermission = 0, background, renderer = '', activeAnimationId = '' } = attributes;

	const animationRef = useRef(null);
	const seekerRef = useRef(null);
	const playerRef = useRef(null);
	const [state, setState] = useState('loading');
	const [isLooping, setIsLooping] = useState(isLoop);

	useEffect(() => {
		let isActive = true;

		setState('loading');
		setIsLooping(isLoop);
		seekerRef.current && (seekerRef.current.value = 0);
		file && loadFile(file, activeAnimationId).then(({ data, ids }) => {
			if (!isActive) return;

			onLoad?.(ids);
			playerRef.current = createPlayer(animationRef.current, data, {
				isAutoplay,
				isLoop,
				count: Number(count) || 0,
				isHover,
				isBounce: 'bounce' === mode,
				isReverse: -1 === Number(direction),
				speed: Number(speed) || 1,
				intermission: (Number(intermission) || 0) * 1000,
				renderer: 'canvas' === renderer ? 'canvas' : 'svg'
			}, {
				onState: setState,
				onFrame: percent => { seekerRef.current && (seekerRef.current.value = percent); }
			});
		}).catch(() => isActive && setState('error'));

		return () => {
			isActive = false;
			playerRef.current?.destroy();
			playerRef.current = null;
		};
	}, [file, activeAnimationId, isAutoplay, isLoop, count, isHover, mode, direction, speed, intermission, renderer]);

	// Off screen it is only on hold: the button still offers Pause.
	const isPlaying = ['playing', 'frozen'].includes(state);

	return <div className={`${prefix}Box`}>
		<div className={`${prefix}Animation ${isControls ? `${prefix}HasControls${oldClass('hasControls')}` : ''}`} style={{ background: sanitizeColor(background) }}>
			<div className={`${prefix}Canvas`} ref={animationRef} hidden={'error' === state} />
			{'error' === state && <div className={`${prefix}Error`} role='img' aria-label={__('The animation could not be loaded.', 'b-blocks')}>⚠️</div>}
		</div>

		{/* The player can be inside a link: its controls must not open it. */}
		{isControls && <div className={`${prefix}Toolbar`} role='group' aria-label={__('Animation controls', 'b-blocks')} onClick={e => e.preventDefault()}>
			<button type='button' className={isPlaying || 'paused' === state ? `${prefix}Active${oldClass('active')}` : ''} onClick={() => isPlaying ? playerRef.current?.pause() : playerRef.current?.play()} aria-label={isPlaying ? __('Pause', 'b-blocks') : __('Play', 'b-blocks')}>
				<svg width='24' height='24' aria-hidden='true' focusable='false'>
					<path d={isPlaying ? 'M14.016 5.016H18v13.969h-3.984V5.016zM6 18.984V5.015h3.984v13.969H6z' : 'M8.016 5.016L18.985 12 8.016 18.984V5.015z'} />
				</svg>
			</button>

			<button type='button' className={'stopped' === state ? `${prefix}Active${oldClass('active')}` : ''} onClick={() => playerRef.current?.stop()} aria-label={__('Stop', 'b-blocks')}>
				<svg width='24' height='24' aria-hidden='true' focusable='false'>
					<path d='M6 6h12v12H6V6z' />
				</svg>
			</button>

			<input type='range' ref={seekerRef} min='0' max='100' step='1' defaultValue='0' aria-label={__('Animation position', 'b-blocks')}
				onInput={e => playerRef.current?.seek(Number(e.target.value))}
				onPointerDown={e => {
					// Held while the thumb is dragged, then it plays on. In the editor the block is inside an iframe.
					const player = playerRef.current;
					const view = e.target.ownerDocument.defaultView;
					if (!player?.isPlaying()) return;
					player.freeze();
					const release = () => {
						view.removeEventListener('pointerup', release, true);
						view.removeEventListener('pointercancel', release, true);
						playerRef.current === player && player.play();
					};
					view.addEventListener('pointerup', release, true);
					view.addEventListener('pointercancel', release, true);
				}}
			/>

			<button type='button' className={isLooping ? `${prefix}Active${oldClass('active')}` : ''} aria-pressed={isLooping} onClick={() => {
				playerRef.current?.setLoop(!isLooping);
				setIsLooping(!isLooping);
			}} aria-label={__('Loop', 'b-blocks')}>
				<svg width='24' height='24' aria-hidden='true' focusable='false'>
					<path d='M17.016 17.016v-4.031h1.969v6h-12v3l-3.984-3.984 3.984-3.984v3h10.031zM6.984 6.984v4.031H5.015v-6h12v-3l3.984 3.984-3.984 3.984v-3H6.984z' />
				</svg>
			</button>
		</div>}
	</div>;
}
export default DotLottiePlayer;
