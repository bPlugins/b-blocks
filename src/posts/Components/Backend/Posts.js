import Style from '../Common/Style';
import DisplayPosts from '../Common/DisplayPosts';
import Slider from './Layout/Slider';
import Ticker from './Layout/Ticker';

const Posts = ({ posts, attributes, id }) => {
	return <>
		<Style attributes={attributes} id={id} />

		<DisplayPosts posts={posts} attributes={attributes} id={id} Slider={Slider} Ticker={Ticker} />
	</>
}
export default Posts;