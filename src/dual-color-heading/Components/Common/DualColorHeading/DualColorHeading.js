import { Fragment, useRef } from 'react';

import DynamicTag from '../../../../../../bpl-tools/Components/DynamicTag/DynamicTag';
import svgIcon from '../../../../../assets/icons/star-icon.svg';
import headingIconSvg from '../../../../../assets/icons/heading-icon.svg';
import SafeSVG from '../../../../utils/SafeSVG';
import { sanitizeHtml } from '../../../../utils/sanitizeHtml';
import oldClass from '../../../../utils/oldClass';

const DualColorHeading = ({ attributes, isBackend = false }) => {
	const { sortElements, heading, icon, separator, subHeading } = attributes;
	const headingRef = useRef(null);

	return <div className={`bBlocksDualColorHeadingContainer${oldClass('dch-dual-color-container')}`} ref={headingRef}>
		{sortElements.map((el,index) => {
			switch (el) {
				case 'heading':
					return <DynamicTag key={index} tagName={['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span'].includes(heading.tag) ? heading.tag : 'h2'} className={`bBlocksDualColorHeadingTitle${oldClass('dch-dual-color-title')}`} >
						<span className={`bBlocksDualColorHeading-first${oldClass('heading-first')}`}>{heading.first.text} </span>
						<span className={`bBlocksDualColorHeading-last${oldClass('heading-last')}`}>{heading.last.text}</span>
					</DynamicTag>
				case 'separator':
					return separator.show && <div key={index} className={`bBlocksDualColorHeadingSeparator${oldClass('dch-separator-wrapper')}`}>
						{separator.type === 'line' && <>
							<span className={`bBlocksDualColorHeadingSeparator-left${oldClass('separator-left')}`}></span>
							<span className={`bBlocksDualColorHeadingSeparator-right${oldClass('separator-right')}`}></span>
						</>}

						{separator.type === 'icon' && <Fragment key={index} >
							{separator.iconType === 'upload' && <span className={`bBlocksDualColorHeadingSeparatorIcon${oldClass('dch-separator-icon')}`}>
								<SafeSVG src={separator.icon?.upload} isOwn={isBackend ? undefined : separator.icon?.isOwn} fallback={svgIcon} />

							</span>}

							{separator.iconType === 'library' && <span 
								className={`bBlocksDualColorHeadingSeparatorIcon${oldClass('dch-separator-icon')}`}
								dangerouslySetInnerHTML={{
									__html: sanitizeHtml( separator.icon?.library ),
								}}
							/>}
						</Fragment>}
					</div>
				case 'subHeading':
					return <div key={index}
						className={`bBlocksDualColorHeadingSubHeading${oldClass('dch-dual-color-subcontent')}`}
						dangerouslySetInnerHTML={{ __html: sanitizeHtml( subHeading.text ) }}
					></div>
				case 'icon':
					return icon.show && <Fragment key={index}>
						{icon.iconType === 'upload' && <span className={`bBlocksDualColorHeadingIcon${oldClass('dch-dual-color-icon-svg')}`}>
							<SafeSVG src={icon.icon?.upload?.url} isOwn={isBackend ? undefined : icon.icon?.upload?.isOwn} fallback={headingIconSvg} />

						</span>}

						{
							icon.iconType === 'library' && <span className={`bBlocksDualColorHeadingIcon${oldClass('dch-dual-color-icon-svg')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.icon.library ) }} />
						}
					</Fragment>
			}
		})}
	</div>
};

export default DualColorHeading;
