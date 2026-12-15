import { getBackgroundCSS, getBorderBoxCSS, getBoxCSS, getMultiShadowCSS, getTypoCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';
import { mobileBreakpoint, tabBreakpoint } from '../../../../../bpl-tools/utils/data';
import { leadFormTypes } from '../../../input-field/utils/constants';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, isBackend = false }) => {
	const { styles, termsConditions } = attributes;
	const { form, buttonStyle, message } = styles;
	const { container, button, navigation } = buttonStyle;
	const { first, second } = navigation;
	const { success, error } = message;

	const mainSl = `#${id}`;
	const blockSl = `${mainSl} .b-blocks-b-form-wrapper`;
	const formSl = `${blockSl} .b-blocks-b-form-container`;
	const buttonContainerSl = `${formSl} .b-blocks-form-button-wrapper`;
	const buttonSl = `${buttonContainerSl} .b-blocks-form-submitBtn`;
	const navigationSl = `${buttonContainerSl} .b-blocks-form-button-navigation-wrapper`;
	const navigationFirstSl = `${navigationSl} .b-blocks-form-button-navigation-text`;
	const navigationSecondSl = `${navigationSl} .b-blocks-form-button-navigation-link`;
	const checkBoxSl = `${formSl} .b-blocks-b-form-termsConditionWrapper`;
	const successSl = `${blockSl} .b-blocks-b-form-success-message`;
	const errorSl = `${blockSl} .b-blocks-b-form-error-message`;

	// Editor: this form's own field list only (a bare class selector also styled every other form and nested block on the canvas).
	const childFileSl = isBackend ? `${mainSl} .b-blocks-b-form-child-field-wrapper > .block-editor-inner-blocks > .block-editor-block-list__layout` : `${mainSl} .b-blocks-b-form-child-field-wrapper`;

	// Contact & Lead forms lay their fields on a 12-column grid so a field can be 50%, 33%… wide
	// (input-field Style.js sets the span). Empty for Login and Register, whose CSS stays as it was.
	const isLead = leadFormTypes.includes(attributes?.form?.formType);
	const leadGridSl = isBackend ? `${mainSl} .b-blocks-b-form-child-field-wrapper > .block-editor-inner-blocks > .block-editor-block-list__layout` : `${mainSl} .b-blocks-b-form-child-field-wrapper`;
	const leadCSS = isLead ? `
		${leadGridSl}{ grid-template-columns: repeat(12, minmax(0, 1fr)); }
		:where(${leadGridSl} > *){ grid-column: 1 / -1; }
	` : '';

	// Tablet and mobile values of the device-switched controls (desktop is written below as it always was).
	// Their defaults are empty, so a form without them gets no extra CSS. "Display As" defaults to Inline on
	// every device: only Block on a smaller device is written, so a desktop Block layout is never undone.
	const deviceCSS = (d) => {
		const c = container[d] || {};
		const block = 'column' === c.display && 'column' !== container.desktop.display;
		// Inline chosen on this device ('inline', ButtonStyles.js). 'row' is the default and follows the desktop layout.
		const inline = 'inline' === c.display;
		const css = `
			${blockSl}{
				${form.width.type === 'custom' ? isValidCSS('width', form.width[d]) : ''}
				${isValidCSS('margin', getBoxCSS(form[d]?.margin))}
				${isValidCSS('padding', getBoxCSS(form[d]?.padding))}
				${isValidCSS('border-radius', getBoxCSS(form[d]?.radius))}
			}
			${childFileSl}{ ${isValidCSS('gap', '' !== (form[d]?.fieldGap ?? '') ? form[d].fieldGap + 'px' : '')} ${isValidCSS('--bb-form-field-gap', '' !== (form[d]?.fieldGap ?? '') ? form[d].fieldGap + 'px' : '')} }
			${buttonContainerSl}{
				${isValidCSS('margin', getBoxCSS(c.margin))}
				${block ? 'flex-direction:column;' : ''}
				${inline ? 'flex-direction:row; align-items:center;' : ''}
				${!inline && (block || 'column' === container.desktop.display) ? isValidCSS('align-items', c.align) : ''}
				${!inline && (block || 'column' === container.desktop.display) ? isValidCSS('gap', c.gap) : isValidCSS('justify-content', c.justify)}
			}
			${buttonSl}{
				${isValidCSS('margin', getBoxCSS(button[d]?.margin))}
				${isValidCSS('padding', getBoxCSS(button[d]?.padding))}
				${getBorderBoxCSS(button.normal[d]?.border)}
				${isValidCSS('border-radius', getBoxCSS(button.normal[d]?.radius))}
				${isValidCSS('box-shadow', getMultiShadowCSS(button.normal[d]?.shadow))}
			}
			${buttonSl}:hover{
				${getBorderBoxCSS(button.hover[d]?.border)}
				${isValidCSS('border-radius', getBoxCSS(button.hover[d]?.radius))}
				${isValidCSS('box-shadow', getMultiShadowCSS(button.hover[d]?.shadow))}
			}
			${navigationFirstSl}{ ${isValidCSS('margin', getBoxCSS(first[d]?.margin))} }
			${navigationSecondSl}{ ${isValidCSS('margin', getBoxCSS(second[d]?.margin))} }
			${checkBoxSl}{
				${isValidCSS('margin', getBoxCSS(termsConditions.margin?.[d]))}
				${isValidCSS('padding', getBoxCSS(termsConditions.padding?.[d]))}
			}
			${checkBoxSl} .b-blocks-b-form-checkbox-container{ ${isValidCSS('margin', getBoxCSS(termsConditions.checkboxMargin?.[d]))} }
		`.replace(/[^{}]*\{\s*\}/g, '').trim();
		return css ? `${'tablet' === d ? tabBreakpoint : mobileBreakpoint}{ ${css} }` : '';
	};

	const mainAlign = ` ${form.align === 'left' ? 'justify-content: flex-start' : form.align === 'center' ? 'justify-content: center' : form.align === 'right' ?'justify-content: flex-end':''}
	`

	return <>
		{/* <style dangerouslySetInnerHTML={{ __html: ` ${generateCSS(id, attributes.advanced, isBackend)}`, }} ></style> */}

		<style dangerouslySetInnerHTML={{
			__html: `
			${getTypoCSS('', button.typography).googleFontLink}
			${getTypoCSS('', first.typography).googleFontLink}
			${getTypoCSS('', second.typography).googleFontLink}
			${getTypoCSS('', termsConditions.typography).googleFontLink}
			${getTypoCSS('', success.typo).googleFontLink}
			${getTypoCSS('', error.typo).googleFontLink}

			${getTypoCSS(navigationFirstSl, first.typography).styles}
			${getTypoCSS(navigationSecondSl, second.typography).styles}
			${getTypoCSS(buttonSl, button.typography).styles}
			${getTypoCSS(checkBoxSl, termsConditions.typography).styles}
			${getTypoCSS(successSl, success.typo).styles}
			${getTypoCSS(errorSl, error.typo).styles}

			${mainSl}{
				${form.width.type === 'custom' ? mainAlign:''}
			}

			${blockSl}{
				${getBackgroundCSS(form.bg)}
				${form.width.type === 'custom' ? isValidCSS('width', form.width.desktop) : ''}
				${isValidCSS('margin', getBoxCSS(form.desktop.margin))}
				${isValidCSS('padding', getBoxCSS(form.desktop.padding))}
				${getBorderBoxCSS(form.border)}
				${isValidCSS('border-radius', getBoxCSS(form.desktop.radius))}
				${isValidCSS('box-shadow', getMultiShadowCSS(form.shadow))}
			}

			${childFileSl}{
				display:grid;
				${isValidCSS('gap', '' !== (form.desktop.fieldGap ?? '') ? form.desktop.fieldGap+'px':'')}
				${isValidCSS('--bb-form-field-gap', '' !== (form.desktop.fieldGap ?? '') ? form.desktop.fieldGap+'px':'')}
			}
			
			${buttonContainerSl}{
				${isValidCSS('margin', getBoxCSS(container.desktop.margin))}
				flex-direction:${sanitizeCSSValue(container.desktop.display)};
				${container.desktop.display === 'row' ? 'align-items: center;' : isValidCSS('align-items', container.desktop.align)}
				${isValidCSS('justify-content',container.desktop.justify)}
				${container.desktop.display === 'row'? '' : isValidCSS('gap',container.desktop.gap)}
			}

			${buttonSl}{
					${isValidCSS('margin',getBoxCSS(button.desktop.margin))}
					${isValidCSS('padding', getBoxCSS(button.desktop.padding))}
					${isValidCSS('color', button.normal.color)}
					${getBackgroundCSS(button.normal.bg)}
					${getBorderBoxCSS(button.normal.desktop.border)}
					${isValidCSS('border-radius', getBoxCSS(button.normal.desktop.radius))}
					${isValidCSS('box-shadow', getMultiShadowCSS(button.normal.desktop.shadow))}
			}

			${buttonSl}:hover{
					${isValidCSS('color', button.hover.color)}
					${getBackgroundCSS(button.hover.bg)}
					${getBorderBoxCSS(button.hover.desktop.border)}
					${isValidCSS('border-radius', getBoxCSS(button.hover.desktop.radius))}
					${isValidCSS('box-shadow', getMultiShadowCSS(button.hover.desktop.shadow))}
			}
			${buttonSl}>.b-form-button-loading-spinner{
				${isValidCSS('color', getBoxCSS(buttonStyle.spinner.color))}
				${isValidCSS('fill', getBoxCSS(buttonStyle.spinner.color))}
				${isValidCSS('margin', getBoxCSS(buttonStyle.spinner.margin))}
				${isValidCSS('width', buttonStyle.spinner.size)}
				${isValidCSS('height', buttonStyle.spinner.size)}
			}

			${navigationFirstSl}{
				${isValidCSS('color', first.color)}
				${isValidCSS('margin', getBoxCSS(first.desktop.margin))}
			}

			${navigationSecondSl}{
				${isValidCSS('color', second.color)}
				${isValidCSS('margin', getBoxCSS(second.desktop.margin))}
			}

			${checkBoxSl}{
				${isValidCSS('margin', getBoxCSS(termsConditions.margin.desktop))}
				${isValidCSS('padding', getBoxCSS(termsConditions.padding.desktop))}
				${isValidCSS('color', getBoxCSS(termsConditions.color.text))}
				${isValidCSS('background', getBoxCSS(termsConditions.color.bg))}
			}

			${checkBoxSl} .b-blocks-b-form-checkbox-container{
				${isValidCSS('margin', getBoxCSS(termsConditions.checkboxMargin.desktop))}
			}

			${checkBoxSl} .b-blocks-b-blocks-termsConditionWrapper-link{
				${isValidCSS('color', termsConditions.color.link)}
			}

			${checkBoxSl} .b-blocks-b-form-checkbox-container>input:checked ~ .b-blocks-b-form-checkmark {
				${isValidCSS('background', termsConditions.color.checkbox)}
			}

			${successSl}{
				${isValidCSS('margin',getBoxCSS(success.margin))}
				${isValidCSS('padding', getBoxCSS(success.padding))}
				${isValidCSS('color', success.color.text)}
				${getBackgroundCSS(success.color.bg)}
				${getBorderBoxCSS(success.border)}
				${isValidCSS('border-radius', getBoxCSS(success.radius))}
			}
			${errorSl}{
				${isValidCSS('margin',getBoxCSS(error.margin))}
				${isValidCSS('padding', getBoxCSS(error.padding))}
				${isValidCSS('color', error.color.text)}
				${getBackgroundCSS(error.color.bg)}
				${getBorderBoxCSS(error.border)}
				${isValidCSS('border-radius', getBoxCSS(error.radius))}
			}

	${leadCSS}
	${deviceCSS('tablet')}
	${deviceCSS('mobile')}`.replace(/\s+/g, ' ').trim(),
		}}/>
	</>;
};

export default Style;
