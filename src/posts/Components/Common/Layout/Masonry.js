import SubLayout from '../SubLayout/SubLayout';
import { prefix } from '../../../utils/data';
import WindowMasonry from '../../../../utils/WindowMasonry';

const MyMasonry = ({ posts, attributes }) => <WindowMasonry className={`${prefix}LayoutMasonry`} columns={attributes.columns}>
	{posts.map(post => <SubLayout key={post.id} post={post} attributes={attributes} />)}
</WindowMasonry>
export default MyMasonry;