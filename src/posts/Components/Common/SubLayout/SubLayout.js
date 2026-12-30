import Default from './Default';
import SideImage from './SideImage';
import Overlay from './Overlay';
import { classNames } from '../../../utils/functions';
import { prefix } from '../../../utils/data';
import oldClass from '../../../../utils/oldClass';

const SubLayout = ({ post, attributes }) => {
	const { subLayout, content = { height: 'auto' } } = attributes;

	const { id, thumbnail } = post;
	const postClass = classNames(`${prefix}Article`, `${prefix}Article-${id}`, `${prefix}-${content?.height}ContentHeight${oldClass(`${content?.height}ContentHeight`)}`, {
		[`${prefix}-hasThumbnail${oldClass('hasThumbnail')}`]: thumbnail.url
	});

	switch (subLayout) {
		case 'default':
		case 'title-meta':
			return <Default post={post} attributes={attributes} postClass={postClass} />;
		case 'left-image':
		case 'right-image':
			return <SideImage post={post} attributes={attributes} postClass={postClass} />;
		case 'overlay-content':
		case 'overlay-content-hover':
		case 'overlay-box':
		case 'overlay-content-box':
		case 'overlay-half-content':
			return <Overlay post={post} attributes={attributes} postClass={postClass} />;
		default:
			return null;
	}
}
export default SubLayout;