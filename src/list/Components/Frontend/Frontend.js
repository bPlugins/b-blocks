import { Fragment } from 'react';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

const Frontend = ({ attributes }) => {
	const { items = [], marker, styles } = attributes;
	const { divider } = styles;
	const { markerType } = marker;
	const getMarkerEl = (listIcon) => {
		switch (markerType) {
			case 'emoji':
					return <span className='bBlocksListMarkerEmoji'>{marker.emoji}</span>;
				case 'icon':
					return listIcon ? <span className='bBlocksListMarkerIcon' dangerouslySetInnerHTML={{ __html: sanitizeHtml( listIcon ) }} />:null;
				case 'disc':
					return <span className='bBlocksListMarkerDisc bBlocksListMarker' />
				case 'square':
					return <span className='bBlocksListMarkerSquare bBlocksListMarker' />
				default:
					return null;
			}
		}
	
		return <div className='bBlocksListMainWrapper'>
			<div className='bBlocksListContainer'>
				{
					items.length > 0 && items.map((item, index) => <Fragment key={index}>
						<a className='bBlocksListItem' rel='noopener noreferrer' {...(sanitizeURL(item.link) ? {href: sanitizeURL(item.link), target: item.newWindow ? '_blank' : '_self'} : {})}>
							{getMarkerEl(item.icon)}
							<span className='bBlocksListItemText' placeholder='Write your list text' dangerouslySetInnerHTML={{__html: sanitizeHtml( item.text )}} /> </a>
						{(index < items.length - 1 && divider.isEnabled) && <div className="bBlocksListItemDivider"></div>}
					</Fragment>)
				}
			</div>
		</div>
}
export default Frontend;