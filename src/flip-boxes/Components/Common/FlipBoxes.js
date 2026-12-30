import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const FlipBoxes = ({ attributes, itemId = 'flipBox', isBackend = false, custom }) => {
	const { boxes, columns, isIcon, isDesc, isBtn, isLinkNewTab } = attributes;

	return <div className={`${prefix} bBlocksColumns-${columns.desktop} bBlocksColumnsTablet-${columns.tablet} bBlocksColumnsMobile-${columns.mobile}${oldClass(`columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`)}`}>
		{boxes.map((item, index) => {
			const { isFrontUpIcon = false, frontIcon = {}, upFrontIcon = {}, isBackUpIcon = false, backIcon = {}, upBackIcon = {}, frontTitle, backTitle, desc, btn, btnLink, direction = 'right' } = item;

			return <div key={index} onClick={() => isBackend && custom.setActiveIndex(index)} className={`bBlocksFlipBoxesItem${oldClass('flipBox')} ${isBackend && index === custom.activeIndex ? 'bPlNowEditing' : ''}`} id={`${itemId}-${index}`} data-direction={direction}>

				<div className={`bBlocksFlipBoxesBox bBlocksFlipBoxesFront${oldClass('box')}${oldClass('front')}`}>
					<div className={`bBlocksFlipBoxesFrontContent${oldClass('frontContent')}`}>
						{isIcon && <>
							{isFrontUpIcon ? <img className={upFrontIcon?.id ? `bBlocksFlipBoxesIcon${oldClass('flipIcon frontIcon')}` : null} src={upFrontIcon?.url} alt={upFrontIcon?.alt} /> : frontIcon?.class && <i className={`bBlocksFlipBoxesIcon${oldClass('flipIcon')}${oldClass('frontIcon')} ${frontIcon?.class}`} />}
						</>}

						{frontTitle && <h3 className={`bBlocksFlipBoxesTitle${oldClass('flipTitle')}${oldClass('flipFrontTitle')}`}>{frontTitle}</h3>}

						{isDesc && desc && <p className={`bBlocksFlipBoxesDescription${oldClass('flipDescription')}`}>{desc}</p>}
					</div>
				</div>

				<div className={`bBlocksFlipBoxesBox bBlocksFlipBoxesBack${oldClass('box')}${oldClass('back')}`}>
					<div className={`bBlocksFlipBoxesBackContent${oldClass('backContent')}`}>
						{isIcon && <>
							{isBackUpIcon ? <img className={upBackIcon?.id ? `bBlocksFlipBoxesIcon${oldClass('flipIcon backIcon')}` : null} src={upBackIcon?.url} alt={upBackIcon?.alt} /> : backIcon?.class && <i className={`bBlocksFlipBoxesIcon${oldClass('flipIcon')}${oldClass('backIcon')} ${backIcon?.class}`} />}
						</>}

						{backTitle && <h3 className={`bBlocksFlipBoxesTitle${oldClass('flipTitle')}${oldClass('flipBackTitle')}`}>{backTitle}</h3>}

						{isBtn && btn && <a href={sanitizeURL(btnLink)} className={`bBlocksFlipBoxesBtn${oldClass('flipBtn')}`} target={isLinkNewTab ? '_blank' : '_self'} rel='noreferrer noopener'>{btn}</a>}
					</div>
				</div>
			</div>;
		})}
	</div>
}
export default FlipBoxes;