import { useEffect, forwardRef } from 'react';

import { toggleAttr } from '../../utils/functions';
import { sanitizeColor } from '../../../utils/functions';

const DotLottiePlayer = ({ attributes }, ref) => {
	const { file, isControls, isAutoplay, isLoop, isHover = false, mode = 'normal', direction = 1, count = 0, speed = 1, intermission = 0, background, renderer = '', activeAnimationId = '' } = attributes;

	useEffect(() => {
		if (ref?.current) {
			toggleAttr(ref?.current, isControls, 'controls', '');
			toggleAttr(ref?.current, isAutoplay, 'autoplay', '');
			// Count 0 loops for ever; a number plays that many times.
			toggleAttr(ref?.current, isLoop, 'loop', 0 < Number(count) ? Number(count) : true);
			toggleAttr(ref?.current, isHover, 'hover', '');
		}
	}, [ref]);

	return <dotlottie-player
		ref={ref}
		src={file}
		autoplay
		loop
		mode={'bounce' === mode ? 'bounce' : 'normal'}
		speed={Number(speed) || 1}
		direction={-1 === Number(direction) ? -1 : 1}
		intermission={(Number(intermission) || 0) * 1000}
		background={sanitizeColor(background)}
		renderer={'canvas' === renderer ? 'canvas' : undefined}
		activeanimationid={activeAnimationId || undefined}
		debug
	></dotlottie-player>
}
export default forwardRef(DotLottiePlayer);