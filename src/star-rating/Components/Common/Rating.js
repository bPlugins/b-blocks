import { getArrFromNum } from '../../utils/functions';
import { solidStar, outlineStar } from '../../utils/icons';
import { prefix as prefixCls } from '../../utils/data';

const Rating = ({ attributes }) => {
	const { ratingScale, iconStyle, prefix } = attributes;

	return <div className={prefixCls}>
		<span className='bBlocksRatingPrefix ratingPrefix'>{prefix}</span>

		<div className='bBlocksRatingStars stars'>
			{getArrFromNum(ratingScale).map((index) => {
				return <span key={index} className='bBlocksRatingStar star'>
					{'solid' === iconStyle ? solidStar : outlineStar}
					<span className='bBlocksRatingStarFill starFill'>{solidStar}</span>
				</span>
			})}
		</div>
	</div>
}
export default Rating;