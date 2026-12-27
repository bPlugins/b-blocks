import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import { prefix } from '../../utils/data';

const FlipBoxes = ({ attributes, isBackend = false, custom }) => {
	const { boxes, columns, isIcon, isDesc, isBtn, isLinkNewTab } = attributes;

	return <div className={`${prefix} columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`}>
		{boxes.map((item, index) => {
			const { isFrontUpIcon = false, frontIcon = {}, upFrontIcon = {}, isBackUpIcon = false, backIcon = {}, upBackIcon = {}, frontTitle, backTitle, desc, btn, btnLink, direction = 'right' } = item;

			return <div key={index} onClick={() => isBackend && custom.setActiveIndex(index)} className={`flipBox ${isBackend && index === custom.activeIndex ? 'bPlNowEditing' : ''}`} id={`flipBox-${index}`} data-direction={direction}>

				<div className='bBlocksFlipBoxesBox bBlocksFlipBoxesFront box front'>
					<div className='frontContent'>
						{isIcon && <>
							{isFrontUpIcon ? <img className={upFrontIcon?.id ? `bBlocksFlipBoxesIcon flipIcon frontIcon` : null} src={upFrontIcon?.url} alt={upFrontIcon?.alt} /> : frontIcon?.class && <i className={`bBlocksFlipBoxesIcon flipIcon frontIcon ${frontIcon?.class}`} />}
						</>}

						{frontTitle && <h3 className='bBlocksFlipBoxesTitle flipTitle flipFrontTitle'>{frontTitle}</h3>}

						{isDesc && desc && <p className='flipDescription'>{desc}</p>}
					</div>
				</div>

				<div className='bBlocksFlipBoxesBox bBlocksFlipBoxesBack box back'>
					<div className='backContent'>
						{isIcon && <>
							{isBackUpIcon ? <img className={upBackIcon?.id ? `bBlocksFlipBoxesIcon flipIcon backIcon` : null} src={upBackIcon?.url} alt={upBackIcon?.alt} /> : backIcon?.class && <i className={`bBlocksFlipBoxesIcon flipIcon backIcon ${backIcon?.class}`} />}
						</>}

						{backTitle && <h3 className='bBlocksFlipBoxesTitle flipTitle flipBackTitle'>{backTitle}</h3>}

						{isBtn && btn && <a href={sanitizeURL(btnLink)} className='flipBtn' target={isLinkNewTab ? '_blank' : '_self'} rel='noreferrer noopener'>{btn}</a>}
					</div>
				</div>
			</div>;
		})}
	</div>
}
export default FlipBoxes;