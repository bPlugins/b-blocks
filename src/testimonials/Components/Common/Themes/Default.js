
import { getStar } from '../../../utils/functions';
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';
import oldClass from '../../../../utils/oldClass';

const Default = ({ item, index, itemEls, attributes, activeIndex, setActiveIndex, isBackend, }) => {

    const { starIconColor } = attributes;
    const { img, reviewText, rating } = item;

    return <div key={index} className={`bBlocksTestimonialsItem${oldClass('single')} ${isBackend && index === activeIndex ? "bBlocksTestimonialsNowEditing" : ""}`} onClick={() => isBackend && setActiveIndex(index)}>

        <div className={`bBlocksTestimonialsTop${oldClass('top')}`}>
            <Image attributes={attributes} img={img}>{itemEls.img}</Image>

            <div className={`bBlocksTestimonialsInfo${oldClass('info')}`}>
                {itemEls.name}
                {itemEls.deg}
            </div>
        </div>

        <RatingIcon attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
        <div className={`bBlocksTestimonialsBody${oldClass('body')}`}>
            <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
        </div>
    </div>
}
export default Default;