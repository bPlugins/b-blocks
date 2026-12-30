
import { getStar } from '../../../utils/functions';
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';
import oldClass from '../../../../utils/oldClass';

const ThemeOne = ({ attributes, itemEls, item, index, activeIndex, setActiveIndex, isBackend }) => {
    const { starIconColor } = attributes;
    const { img, reviewText, rating } = item;

    return <div key={index} className={`bBlocksTestimonialsItem${oldClass('single')} ${isBackend && index === activeIndex ? "bBlocksTestimonialsNowEditing" : ""}`} onClick={() => isBackend && setActiveIndex(index)}>

        <div className={`bBlocksTestimonialsTop${oldClass('top')}`}>
            <Image attributes={attributes} img={img}>{itemEls.img}</Image>
        </div>

        <div className={`bBlocksTestimonialsBody${oldClass('body')}`}>
            <ReviewText itemEls={itemEls} attributes={attributes} isBackend={isBackend} reviewText={reviewText} />
        </div>

        <div className={`bBlocksTestimonialsFooter${oldClass('footer')}`}>
            <div className={`bBlocksTestimonialsInfo${oldClass('info')}`}>
                {itemEls.name}
                {itemEls.deg}
            </div>
            <RatingIcon attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
        </div>
    </div>
}
export default ThemeOne;