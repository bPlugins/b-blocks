import { isExist, sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
import { mobileBreakpoint, tabBreakpoint } from '../../../../../bpl-tools/utils/data';
import { getShadowCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';
import generateCSS from '../../../../../bpl-tools/Advanced/generateCSS';

import { prefix } from '../../utils/data';

const Style = ({ attributes, id, isBackend= false }) => {
	const { wrapper, icon, animation, advanced } = attributes;
	const { size, color, shadow } = icon;
	const { width, height } = wrapper;
	const { duration, delay, type, iteration, iterationCount, hover } = animation;

	const mainSl = `#${id} .${prefix}`;
	const svgSl = `${mainSl} svg`;
	const animationFunc = (prefix, t, d, dl, i) => `bBlocksIconBox-${sanitizeCSSValue(t)} ${sanitizeCSSValue(d)}ms ${t == prefix + 'Spin' ? 'linear' : t === prefix + 'Ping' ? 'cubic-bezier(0, 0, 0.2, 1)' : 'ease-in-out'} ${sanitizeCSSValue(dl)}ms ${sanitizeCSSValue(i)};`;

	return <style dangerouslySetInnerHTML={{
		__html: `
			${mainSl}{
				width: ${sanitizeCSSValue(!width || 0 === parseInt(width) ? 'auto' : width)};
				height: ${sanitizeCSSValue(!height || 0 === parseInt(height) ? 'auto' : height)};
			}
			#${id}{
				${isValidCSS('justify-content', wrapper?.alignment?.desktop)}
			}
			${svgSl}{
				fill: ${sanitizeCSSValue(color)};
				height: ${sanitizeCSSValue(size)};
				width: ${sanitizeCSSValue(size)};
				filter: drop-shadow(${sanitizeCSSValue(getShadowCSS(shadow, 'text'))});
			}

			${mainSl}:hover svg {
				${isValidCSS('fill', icon?.hover?.color)}
				${isValidCSS('filter', isExist(icon?.hover?.shadow) ? `drop-shadow(${getShadowCSS(icon?.hover?.shadow, 'text')})` : '')}
			}

			${mainSl}.${String(type).replace(/[^\w-]/g, '')} {
				animation: ${animationFunc('n', type, duration, delay, iteration === 'number' ? iterationCount : iteration)}
			}
				
			${mainSl}.${String(hover?.type).replace(/[^\w-]/g, '')}:hover{
				animation: ${animationFunc('h', hover?.type, hover?.duration, hover?.delay, hover?.iteration === 'number' ? hover?.iterationCount : hover?.iteration)}
			}

			${tabBreakpoint}{
				#${id}{
					${isValidCSS('justify-content', wrapper?.alignment?.tablet)}
				}
			}

			${mobileBreakpoint}{
				#${id}{
					${isValidCSS('justify-content', wrapper?.alignment?.mobile)}
				}
			}
			${generateCSS(id, advanced, isBackend)}

`.replace(/\s+/g, ' ')
	}} />;
}
export default Style;