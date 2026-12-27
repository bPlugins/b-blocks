
import { getStar } from '../../../utils/functions';
import { symbol } from '../../../utils/icons';
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';

const ThemeTwo = ({ attributes, itemEls, item, index, activeIndex, setActiveIndex, isBackend }) => {
    const { starIconColor, grid2Bg } = attributes;

    const { img, reviewText, rating } = item;

    return <div key={index} className={`bBlocksTestimonialsItem single ${isBackend && index === activeIndex ? "bBlocksTestimonialsNowEditing" : ""}`} onClick={() => isBackend && setActiveIndex(index)}>

        <div className="bBlocksTestimonialsTop top">
            <RatingIcon attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
            <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
            <div className="bBlocksTestimonialsIcon icon">
                {symbol(grid2Bg)}
            </div>
        </div>

        <div className="bBlocksTestimonialsBottom bottom">
            <Image attributes={attributes} img={img}>{itemEls.img}</Image>
            <div className='bBlocksTestimonialsInfo info'>
                {itemEls.name}
                {itemEls.deg}
            </div>
        </div>
    </div>
}
export default ThemeTwo;