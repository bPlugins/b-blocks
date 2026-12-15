import { getBackgroundCSS, getBoxCSS } from '../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { shapeColor, shapePosition, shapeWidth, shapeHeight, isShapeSplite, padding, background, height } = attributes;

	const mainSl = `#${id}`;

	const rotate = 'top' === shapePosition ? 'rotate(0deg)' : 'rotate(180deg)';
	const scale = isShapeSplite ? 'scaleX(1)' : 'scaleX(-1)';

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainSl}{
			min-height: ${sanitizeCSSValue(height.desktop)};
			${getBackgroundCSS(background)}
			padding: ${sanitizeCSSValue(getBoxCSS(padding))};
		}

		${mainSl} svg{
			width: calc(${sanitizeCSSValue(shapeWidth)}% + 1.3px);
			height: ${sanitizeCSSValue(shapeHeight.desktop)};
			fill: ${sanitizeCSSValue(shapeColor)};
			top: ${sanitizeCSSValue('top' === shapePosition ? 0 : 'auto')};
			bottom: ${sanitizeCSSValue('bottom' === shapePosition ? 0 : 'auto')};
			transform: ${sanitizeCSSValue(rotate+ ' ' + scale)};
		}
	`}} />;
}
export default Style;