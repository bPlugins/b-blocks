import { sanitizeURL } from '../../../../bpl-tools/utils/common';
import { prefix } from './data';

export const btnProps = (attributes, isBackend = false) => {
	const { url, tooltip, target, isDownload, animationType, animationDuration, addID } = attributes;

	const hrefProps = url ? { href: sanitizeURL(url) } : {};
	const downloadProps = (isDownload) ? { download: '' } : {};
	const linkProps = isBackend ? {} : { ...hrefProps, target, ...downloadProps };
	const tooltipProps = { tooltip, 'tooltip-pos': 'top' }
	const animationProps = {
		'data-aos': animationType,
		// 'data-aos-offset': 100,
		// 'data-aos-delay': 50,
		'data-aos-duration': animationDuration * 1000,
		// 'data-aos-easing':'ease-in-out',
		// 'data-aos-mirror':false,
		// 'data-aos-once':false,
		// 'data-aos-anchor-placement':'bottom-bottom'
	}

	return {
		className: isBackend ? `${prefix} btnEditor` : prefix,
		...linkProps,
		...tooltipProps,
		...animationProps,
		id: addID || undefined
	}
}