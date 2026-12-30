
import { getStar } from '../../../utils/functions';
import { symbol } from '../../../utils/icons';
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';
import oldClass from '../../../../utils/oldClass';

const ThemeTwo = ({ attributes, itemEls, item, index, activeIndex, setActiveIndex, isBackend }) => {
    const { starIconColor, grid2Bg } = attributes;

    const { img, reviewText, rating } = item;

    return <div key={index} className={`bBlocksTestimonialsItem${oldClass('single')} ${isBackend && index === activeIndex ? "bBlocksTestimonialsNowEditing" : ""}`} onClick={() => isBackend && setActiveIndex(index)}>

        <div className={`bBlocksTestimonialsTop${oldClass('top')}`}>
            <RatingIcon attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
            <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
            <div className={`bBlocksTestimonialsIcon${oldClass('icon')}`}>
                {symbol(grid2Bg)}
            </div>
        </div>

        <div className={`bBlocksTestimonialsBottom${oldClass('bottom')}`}>
            <Image attributes={attributes} img={img}>{itemEls.img}</Image>
            <div className={`bBlocksTestimonialsInfo${oldClass('info')}`}>
                {itemEls.name}
                {itemEls.deg}
            </div>
        </div>
    </div>
}
export default ThemeTwo;