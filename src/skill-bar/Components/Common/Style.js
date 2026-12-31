import { isValidCSS } from '../../../../../bpl-tools/utils/getCSS';

const Style = ({ attributes, id }) => {
	const { skills = [], theme, customBackgroundColor, customTitleColor, customPercentageColor, customBarProgressColor, customBarRemainingColor } = attributes;

	const skillBarSl = `#${id} .bBlocksSkillBar`;
	const itemSl = `${skillBarSl} .b-blocks-skill-bar-skill-item`;
	const isCustomizable = 'customizable' === theme;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${skills.map((skill, index) => {
			const color = (isCustomizable && customBarProgressColor) || skill?.color;

			return `
				${itemSl}:nth-child(${index + 1}) .b-blocks-skill-bar-skill-bar-fill{
					${isValidCSS('background-color', color)}
				}
				${itemSl}:nth-child(${index + 1}) .b-blocks-skill-bar-skill-circular-progress{
					${isValidCSS('stroke', color)}
				}
			`;
		}).join(' ')}

		${isCustomizable ? `
			${itemSl}{
				${isValidCSS('background-color', customBackgroundColor)}
			}
			${itemSl} .bBlocksSkillBarTitle{
				${isValidCSS('color', customTitleColor)}
			}
			${itemSl} .bBlocksSkillBarPercentage,
			${itemSl} .b-blocks-skill-bar-skill-circular-text{
				${isValidCSS('color', customPercentageColor)}
			}
			${itemSl} .bBlocksSkillBarBg{
				${isValidCSS('background-color', customBarRemainingColor)}
			}
			${itemSl} .bBlocksSkillBarCircularBg{
				${isValidCSS('stroke', customBarRemainingColor)}
			}
		` : ''}
		`.replace(/\s+/g, ' ')
	}} />;
};
export default Style;
