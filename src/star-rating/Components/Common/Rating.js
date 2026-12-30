import { getArrFromNum } from '../../utils/functions';
import { solidStar, outlineStar } from '../../utils/icons';
import { prefix as prefixCls } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Rating = ({ attributes }) => {
	const { ratingScale, iconStyle, prefix } = attributes;

	return <div className={prefixCls}>
		<span className={`bBlocksRatingPrefix${oldClass('ratingPrefix')}`}>{prefix}</span>

		<div className={`bBlocksRatingStars${oldClass('stars')}`}>
			{getArrFromNum(ratingScale).map((index) => {
				return <span key={index} className={`bBlocksRatingStar${oldClass('star')}`}>
					{'solid' === iconStyle ? solidStar : outlineStar}
					<span className={`bBlocksRatingStarFill${oldClass('starFill')}`}>{solidStar}</span>
				</span>
			})}
		</div>
	</div>
}
export default Rating;