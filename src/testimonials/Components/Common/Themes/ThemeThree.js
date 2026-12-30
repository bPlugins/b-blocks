
import { getStar } from '../../../utils/functions';
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';
import oldClass from '../../../../utils/oldClass';

const ThemeThree = ({ attributes, itemEls, item, index, activeIndex, setActiveIndex, isBackend }) => {
    const { starIconColor } = attributes;
    const { img, reviewText, rating } = item;

    return <div key={index} className={`bBlocksTestimonialsItem${oldClass('single')} ${isBackend && index === activeIndex ? "bBlocksTestimonialsNowEditing" : ""}`} onClick={() => isBackend && setActiveIndex(index)}>

        <div className={`bBlocksTestimonialsTop${oldClass('top')}`}>
            <ReviewText key={index} attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
            <RatingIcon key={index} attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
        </div>

        <div className={`bBlocksTestimonialsBottom${oldClass('bottom')}`}>
            <div className={`bBlocksTestimonialsInfo${oldClass('info')}`}>
                {itemEls.name}
                {itemEls.deg}
            </div>
            <Image attributes={attributes} img={img}>{itemEls.img}</Image>
        </div>
    </div>
}
export default ThemeThree;