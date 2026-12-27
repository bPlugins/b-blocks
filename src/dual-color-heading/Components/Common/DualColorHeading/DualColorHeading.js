import { Fragment, useRef } from 'react';
import SVG from 'react-inlinesvg';

import DynamicTag from '../../../../../../bpl-tools/Components/DynamicTag/DynamicTag';
import { isExist } from '../../../../../../bpl-tools/utils/common';
import svgIcon from '../../../../../assets/icons/star-icon.svg';
import headingIconSvg from '../../../../../assets/icons/heading-icon.svg';
import { isSVGFile } from '../../../utils/functions';
import { sanitizeHtml } from '../../../../utils/sanitizeHtml';

const DualColorHeading = ({ attributes }) => {
	const { sortElements, heading, icon, separator, subHeading } = attributes;
	const headingRef = useRef(null);

	return <div className='bBlocksDualColorHeadingContainer dch-dual-color-container' ref={headingRef}>
		{sortElements.map((el,index) => {
			switch (el) {
				case 'heading':
					return <DynamicTag key={index} tagName={['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span'].includes(heading.tag) ? heading.tag : 'h2'} className='bBlocksDualColorHeadingTitle dch-dual-color-title' >
						<span className='bBlocksDualColorHeading-first heading-first'>{heading.first.text} </span>
						<span className='bBlocksDualColorHeading-last heading-last'>{heading.last.text}</span>
					</DynamicTag>
				case 'separator':
					return separator.show && <div key={index} className='bBlocksDualColorHeadingSeparator dch-separator-wrapper'>
						{separator.type === 'line' && <>
							<span className='bBlocksDualColorHeadingSeparator-left separator-left'></span>
							<span className='bBlocksDualColorHeadingSeparator-right separator-right'></span>
						</>}

						{separator.type === 'icon' && <Fragment key={index} >
							{separator.iconType === 'upload' && <span className='bBlocksDualColorHeadingSeparatorIcon dch-separator-icon'>
								{isSVGFile(separator.icon.upload) ? <SVG src={separator.icon?.upload ? separator.icon.upload : svgIcon} /> : isExist(separator.icon.upload) ? <img src={separator.icon?.upload} alt="" /> : <SVG src={separator.icon?.upload ? separator.icon.upload : svgIcon} />}

							</span>}

							{separator.iconType === 'library' && <span 
								className='bBlocksDualColorHeadingSeparatorIcon dch-separator-icon'
								dangerouslySetInnerHTML={{
									__html: sanitizeHtml( separator.icon?.library ),
								}}
							/>}
						</Fragment>}
					</div>
				case 'subHeading':
					return <div key={index}
						className='bBlocksDualColorHeadingSubHeading dch-dual-color-subcontent'
						dangerouslySetInnerHTML={{ __html: sanitizeHtml( subHeading.text ) }}
					></div>
				case 'icon':
					return icon.show && <Fragment key={index}>
						{icon.iconType === 'upload' && <span className='bBlocksDualColorHeadingIcon dch-dual-color-icon-svg'>

							{isSVGFile(icon.icon?.upload.url) ? <SVG
								src={icon.icon?.upload.url || headingIconSvg}
							/> : isExist(icon.icon?.upload.url) ? <img src={icon.icon?.upload.url} alt="" /> : <SVG
								src={icon.icon?.upload.url || headingIconSvg}
							/>}

						</span>}

						{
							icon.iconType === 'library' && <span className='bBlocksDualColorHeadingIcon dch-dual-color-icon-svg' dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.icon.library ) }} />
						}
					</Fragment>
			}
		})}
	</div>
};

export default DualColorHeading;
