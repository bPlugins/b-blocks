import { isExist, sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
import { getBackgroundCSS, getBorderBoxCSS, getBoxCSS, getMultiShadowCSS, getTypoCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS'
import { mobileBreakpoint, tabBreakpoint } from '../../../../../bpl-tools/utils/data';
import { legacyTypes } from '../../utils/constants';

// Field width (percent) -> columns of the 12-column grid that Contact & Lead forms use.
const widthSpan = { 100: 12, 75: 9, 66: 8, 50: 6, 33: 4, 25: 3 };

const Style = ({ attributes, id }) => {
	const { styles } = attributes;
	const { inputField, label, icon, error, password } = styles;
	const { colors, normal, hover, focus } = inputField;
	const { strength } = password;
	const { container, meter, text } = strength;

	const mainSl = `#${id}`;
	const blockSl = `${mainSl} .b-blocks-input-field-container`;
	const labelSl = `${blockSl} .b-blocks-input-field-label`;
	const requiredSl = `${labelSl} .b-blocks-input-field-required`;
	const inputFieldSl = `${blockSl} .b-blocks-input-field`;
	const strengthContainerSl = `${blockSl} .b-blocks-input-field-passStrength-container`;
	const strengthMeterSl = `${strengthContainerSl} .b-blocks-input-field-passStrengthMeter-container`;
	const strengthTextSl = `${strengthContainerSl} .b-blocks-input-field-passStrengthMeterText-container`;
	const passIconSl = `${inputFieldSl} .b-blocks-input-field-passVisibilityIcon`
	const errorContainerSl = `${mainSl} .b-blocks-input-field-error-container .b-blocks-input-field`;
	const errorSl = `${blockSl} .b-blocks-input-field-error-message`;
	const inputSl = `${inputFieldSl} input`;
	const iconSl = `${inputFieldSl} .b-blocks-input-field-icon`;

	const inputStyles = (inputAttr) => {
		const { bg, border, shadow } = inputAttr;
		return `
			${getBackgroundCSS(bg)}
			${getBorderBoxCSS(border)}
			${isValidCSS('box-shadow', getMultiShadowCSS(shadow))}
	`}

	const strengthStyles =(attr,device='desktop')=> `
		${isValidCSS('width', attr[device].width)}
		${isValidCSS('height', attr[device].height)}
		${isValidCSS('margin', getBoxCSS(attr[device].margin))}
		${isValidCSS('padding', getBoxCSS(attr[device].padding))}
		${getBorderBoxCSS(attr.border)}
		${isValidCSS('border-radius', getBoxCSS(attr.radius))}
	`

	// CSS for the newer types and options. Empty for an original field with none of them set, so the
	// style text of fields saved before them stays the same.
	const { fieldOptions = {}, fieldStyles = {}, typeOptions = {} } = attributes;
	const type = attributes?.inputField?.type ?? 'text';
	const isLegacy = legacyTypes.includes(type);
	const { width = {}, helpText = '' } = fieldOptions;
	const { help = {}, choice = {}, counter = {}, range = {} } = fieldStyles;
	const layout = typeOptions?.[type]?.layout || {};
	const span = (device) => widthSpan[width?.[device]] ? `${mainSl}{grid-column: span ${sanitizeCSSValue(widthSpan[width[device]])};}` : '';
	const layoutCSS = (device) => {
		const val = layout?.[device];
		if (!val) return '';
		if ('horizontal' === val) return `${mainSl} .b-blocks-input-field-choices{display:flex;flex-wrap:wrap;flex-direction:row;}`;
		if ('vertical' === val) return `${mainSl} .b-blocks-input-field-choices{display:flex;flex-direction:column;}`;
		return `${mainSl} .b-blocks-input-field-choices{display:grid;grid-template-columns:repeat(${sanitizeCSSValue(parseInt(val, 10) || 1)},minmax(0,1fr));}`;
	};
	const controlSl = `${inputFieldSl} select, ${inputFieldSl} textarea`;

	// Tablet and mobile values of the device-switched controls (desktop is written below as it always was).
	// Their defaults are empty, so a field without them gets no extra CSS.
	const fieldsSl = isLegacy ? inputSl : `${inputSl}, ${controlSl}`;
	const deviceCSS = (d) => {
		const at = (o) => o?.[d] || {};
		const px = (v) => (null !== v && undefined !== v && '' !== v && 'object' !== typeof v ? v + 'px' : ''); // 0 is a value (isExist() drops it)
		const css = `
			${fieldsSl}{ ${isValidCSS('padding', getBoxCSS(at(inputField).padding))} ${isValidCSS('border-radius', getBoxCSS(normal.radius?.[d]))} }
			${isLegacy ? `${inputSl}:hover` : `${inputSl}:hover, ${inputFieldSl} select:hover, ${inputFieldSl} textarea:hover`}{ ${isValidCSS('border-radius', getBoxCSS(hover.radius?.[d]))} }
			${isLegacy ? `${inputSl}:focus` : `${inputSl}:focus, ${inputFieldSl} select:focus, ${inputFieldSl} textarea:focus`}{ ${isValidCSS('border-radius', getBoxCSS(focus.radius?.[d]))} }
			${labelSl}{ ${isValidCSS('margin', getBoxCSS(at(label).margin))} }
			${iconSl}{ ${isValidCSS('left', px(at(icon.field).position?.x))} ${isValidCSS('top', px(at(icon.field).position?.y))} }
			${iconSl}>svg{ ${isValidCSS('height', px(at(icon.field).size))} ${isValidCSS('width', px(at(icon.field).size))} }
			${passIconSl}{ ${isValidCSS('height', px(at(icon.password).size))} ${isValidCSS('width', px(at(icon.password).size))} ${isValidCSS('right', px(at(icon.password).position?.x))} ${isValidCSS('top', px(at(icon.password).position?.y))} }
			${errorFieldsSl}{ ${isValidCSS('margin', getBoxCSS(at(error.input).margin))} ${isValidCSS('padding', getBoxCSS(at(error.input).padding))} ${getBorderBoxCSS(at(error.input).border)} ${isValidCSS('border-radius', getBoxCSS(at(error.input).radius))} }
			${errorSl}{ ${isValidCSS('margin', getBoxCSS(at(error.text).margin))} ${isValidCSS('padding', getBoxCSS(at(error.text).padding))} ${getBorderBoxCSS(at(error.text).border)} ${isValidCSS('border-radius', getBoxCSS(at(error.text).radius))} }
			${strengthContainerSl}{ ${isValidCSS('width', at(container).width)} ${isValidCSS('height', at(container).height)} ${isValidCSS('margin', getBoxCSS(at(container).margin))} ${isValidCSS('padding', getBoxCSS(at(container).padding))} }
			${strengthMeterSl} .b-blocks-input-field-passStrengthMeter{ ${isValidCSS('width', at(meter).width)} ${isValidCSS('height', at(meter).height)} ${isValidCSS('margin', getBoxCSS(at(meter).margin))} ${isValidCSS('padding', getBoxCSS(at(meter).padding))} }
			${strengthTextSl}{ ${isValidCSS('margin', getBoxCSS(at(text).margin))} }
		`.replace(/[^{}]*\{\s*\}/g, '').trim();
		return css ? `${'tablet' === d ? tabBreakpoint : mobileBreakpoint}{ ${css} }` : '';
	};

	// A field with its own border keeps the red error border (the stylesheet's red loses to the field's
	// border, also on hover and focus). Only for such fields, so other fields' CSS is unchanged.
	const hasBorder = [normal, hover, focus].some((state) => state?.border && 'object' === typeof state.border && Object.keys(state.border).length);
	const errorFieldsSl = isLegacy ? `${errorContainerSl}>input` : `${errorContainerSl}>input, ${errorContainerSl}>select, ${errorContainerSl}>textarea`;
	const errorBorderCSS = hasBorder ? `
		${errorFieldsSl}, ${errorFieldsSl.split(', ').map((sl) => `${sl}:hover, ${sl}:focus`).join(', ')}{
			${error.input.desktop.border && Object.keys(error.input.desktop.border).length ? getBorderBoxCSS(error.input.desktop.border) : 'border-color: #f5222d;'}
		}
	` : '';

	const newCSS = (isLegacy && !width?.desktop && !width?.tablet && !width?.mobile && !helpText) ? '' : `
		${span('desktop')}
		${layoutCSS('desktop')}
		${tabBreakpoint}{ ${span('tablet')} ${layoutCSS('tablet')} }
		${mobileBreakpoint}{ ${span('mobile')} ${layoutCSS('mobile')} }
		${getTypoCSS(`${blockSl} .b-blocks-input-field-help`, help.typo || {}).styles}
		${blockSl} .b-blocks-input-field-help{ ${isValidCSS('color', help.color)} }
		${isLegacy ? '' : `
			${getTypoCSS(controlSl, inputField.typo).styles}
			${controlSl}{
				${isValidCSS('color', colors.text)}
				${inputStyles(normal)}
				${isValidCSS('padding', getBoxCSS(inputField.desktop.padding))}
				${isValidCSS('border-radius', getBoxCSS(normal.radius.desktop))}
			}
			${inputFieldSl} textarea::placeholder{ ${isValidCSS('color', colors.placeholder)} }
			${controlSl}:hover{ ${inputStyles(hover)} ${isValidCSS('border-radius', getBoxCSS(hover.radius.desktop))} }
			${controlSl}:focus{ ${inputStyles(focus)} ${isValidCSS('border-radius', getBoxCSS(focus.radius.desktop))} }
			${getTypoCSS(`${blockSl} .b-blocks-input-field-choice-label`, choice.typo || {}).styles}
			${blockSl} .b-blocks-input-field-choices{ ${isValidCSS('gap', choice.gap)} }
			${blockSl} .b-blocks-input-field-choices:not(.is-button-style) .b-blocks-input-field-choice, ${blockSl} .b-blocks-input-field-choices.is-button-style .b-blocks-input-field-choice:not(.is-checked){ ${isValidCSS('color', choice.color)} }
			${blockSl} .b-blocks-input-field-choice input{ ${isValidCSS('accent-color', choice.accent)} }
			${blockSl} .b-blocks-input-field-choices.is-button-style .b-blocks-input-field-choice.is-checked{ ${isValidCSS('background-color', choice.accent)} ${isValidCSS('border-color', choice.accent)} }
			${blockSl} .b-blocks-input-field-counter{ ${isValidCSS('color', counter.color)} }
			${blockSl} .b-blocks-input-field-range input{ ${isValidCSS('accent-color', range.thumb)} }
			${['', ':hover', ':focus'].map((st) => `${inputFieldSl}.b-blocks-input-field-range input${st}`).join(', ')}{ padding: 0; border: 0; background: none; box-shadow: none; }
			${['', ':hover', ':focus'].map((st) => `${inputFieldSl} input[type=color]${st}`).join(', ')}{ padding: 2px; background: none; box-shadow: none; }
			${blockSl} .b-blocks-input-field-range input::-webkit-slider-runnable-track{ ${isValidCSS('background', range.track)} }
			${blockSl} .b-blocks-input-field-range input::-moz-range-track{ ${isValidCSS('background', range.track)} }
		`}
	`;

	return <style dangerouslySetInnerHTML={{
		__html: `
			${getTypoCSS('', inputField.typo).googleFontLink}
			${getTypoCSS('', label.typo).googleFontLink}
			${getTypoCSS('', text.typography).googleFontLink}
			${getTypoCSS('', error.text.typo).googleFontLink}
			${getTypoCSS('', help.typo || {}).googleFontLink}
			${isLegacy ? '' : getTypoCSS('', choice.typo || {}).googleFontLink}
			
			${getTypoCSS(inputSl,inputField.typo).styles}
			${getTypoCSS(labelSl,label.typo).styles}
			${getTypoCSS(errorSl, error.text.typo).styles}
			${getTypoCSS(strengthTextSl, text.typography).styles}

			${inputSl}{
				${isValidCSS('color', colors.text)}
				${inputStyles(normal)}
				${isValidCSS('padding', getBoxCSS(inputField.desktop.padding))}
				${isValidCSS('border-radius', getBoxCSS(normal.radius.desktop))}
			}
			${inputSl}::placeholder{
				${isValidCSS('color', colors.placeholder)}
			}
			${inputSl}:hover{
				${inputStyles(hover)}
				${isValidCSS('border-radius', getBoxCSS(hover.radius.desktop))}
			}
			${inputSl}:focus{
				${inputStyles(focus)}
				${isValidCSS('border-radius', getBoxCSS(focus.radius.desktop))}
			}
			${labelSl}{
				${isValidCSS('color', label.colors.text)}
				${isValidCSS('margin', getBoxCSS(label.desktop.margin))}
			}
			${requiredSl}{
				${isValidCSS('color', label.colors.required)}
			}
			${iconSl}{
				${isValidCSS('left', '' !== (icon.field.desktop.position.x ?? '') ? icon.field.desktop.position.x+'px':'')}
				${isValidCSS('top', '' !== (icon.field.desktop.position.y ?? '') ? icon.field.desktop.position.y+'px':'')}
			}
			${iconSl}>svg{
				${isValidCSS('fill', icon.field.color)}
				${isValidCSS('height', isExist(icon.field.desktop.size)?icon.field.desktop.size+'px':'')}
				${isValidCSS('width', isExist(icon.field.desktop.size) ? icon.field.desktop.size + 'px' : '')}
			}
			${passIconSl}{
				${isValidCSS('fill', icon.password.color)}
				${isValidCSS('height', isExist(icon.password.desktop.size) ? icon.password.desktop.size + 'px' : '')}
				${isValidCSS('width', isExist(icon.password.desktop.size) ? icon.password.desktop.size + 'px' : '')}
				${isValidCSS('right', '' !== (icon.password.desktop.position.x ?? '') ? icon.password.desktop.position.x+'px':'')}
				${isValidCSS('top', '' !== (icon.password.desktop.position.y ?? '') ? icon.password.desktop.position.y+'px':'')}
			}

			${errorFieldsSl}{
					${isValidCSS('margin', getBoxCSS(error.input.desktop.margin))}
					${isValidCSS('padding', getBoxCSS(error.input.desktop.padding))}
					${getBorderBoxCSS(error.input.desktop.border)}
					${isValidCSS('border-radius', getBoxCSS(error.input.desktop.radius))}
			}
			
			${errorSl}{
					${isValidCSS('color',error.text.color)}
					${isValidCSS('margin', getBoxCSS(error.text.desktop.margin))}
					${isValidCSS('padding', getBoxCSS(error.text.desktop.padding))}
					${getBorderBoxCSS(error.text.desktop.border)}
					${isValidCSS('border-radius', getBoxCSS(error.text.desktop.radius))}
					${getBackgroundCSS(error.text.bg)}
			}

			${strengthContainerSl}{
				${strengthStyles(container,'desktop')}
				${getBackgroundCSS(container.bg)}
			}

			${strengthMeterSl}{
				${isValidCSS('gap', meter.gap)}
			}

			${strengthMeterSl} .b-blocks-input-field-passStrengthMeter{
				${strengthStyles(meter, 'desktop')}
			}
			
			${strengthMeterSl}>.b-blocks-input-field-veryWeakPass{
					${isValidCSS('background-color', password.strength.colors.veryWeak)}
			}
			${strengthMeterSl}>.b-blocks-input-field-weakPass{
					${isValidCSS('background-color', password.strength.colors.weak)}
			}
			${strengthMeterSl}>.b-blocks-input-field-mediumPass{
					${isValidCSS('background-color', password.strength.colors.medium)}
			}
			${strengthMeterSl}>.b-blocks-input-field-strongPass{
					${isValidCSS('background-color', password.strength.colors.strong)}
			}

			${strengthTextSl}{
					${isValidCSS('margin', getBoxCSS(text.desktop.margin))}
			}

			${strengthTextSl}>.b-blocks-input-field-veryWeakPass{
					${isValidCSS('color', password.strength.colors.veryWeak)}
			}
			${strengthTextSl}>.b-blocks-input-field-weakPass{
					${isValidCSS('color', password.strength.colors.weak)}
			}
			${strengthTextSl}>.b-blocks-input-field-mediumPass{
					${isValidCSS('color', password.strength.colors.medium)}
			}
			${strengthTextSl}>.b-blocks-input-field-strongPass{
					${isValidCSS('color', password.strength.colors.strong)}
			}


	${newCSS}
	${errorBorderCSS}
	${deviceCSS('tablet')}
	${deviceCSS('mobile')}`}} />;
}
export default Style;