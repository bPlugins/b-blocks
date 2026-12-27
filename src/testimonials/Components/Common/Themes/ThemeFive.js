
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';
import { getStar } from '../../../utils/functions';

const ThemeFive = ({ itemEls, item, index, attributes, activeIndex, setActiveIndex, isBackend }) => {
    const { starIconColor } = attributes;
    const { img, reviewText, rating } = item;

    return <div key={index} className={`bBlocksTestimonialsItem single ${isBackend && index === activeIndex ? "bBlocksTestimonialsNowEditing" : ""}`} onClick={() => isBackend && setActiveIndex(index)}>

        <div className="bBlocksTestimonialsTop top">
            <Image attributes={attributes} img={img}>{itemEls.img}</Image>

            <div className="bBlocksTestimonialsRight right">
                <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
            </div>
        </div>

        <div className="bBlocksTestimonialsBottom bottom">
            <div className='bBlocksTestimonialsInfo info'>
                {itemEls.name}
                {itemEls.deg}
            </div>
            <RatingIcon attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
        </div>
    </div>
}
export default ThemeFive;