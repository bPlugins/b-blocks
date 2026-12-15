import Style from '../Common/Style';
import DisplayPosts from '../Common/DisplayPosts';
import Slider from '../Common/Layout/Slider';
import Ticker from './Layout/Ticker';

const Posts = ({ firstPosts, attributes, id }) => {

	const posts = (Array.isArray(firstPosts) && firstPosts.length) ? firstPosts : [];

	return <>
		<Style attributes={attributes} id={id} />

		<FreeDisplayPosts posts={posts} attributes={attributes} id={id} />
	</>
}
export default Posts;

const FreeDisplayPosts = ({ posts, attributes, id }) => <DisplayPosts posts={posts} attributes={attributes} id={id} Slider={Slider} Ticker={Ticker} />

