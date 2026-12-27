
import Image from '../Image';
import ReviewText from '../ReviewText';
import { rightQuote } from '../../../utils/icons';

const ThemeFour = ({ itemEls, item, index, attributes, activeIndex, setActiveIndex, isBackend }) => {
    const { nameColor, quoteIcon } = attributes;
    const { img, reviewText } = item;

    return <div key={index} className={`bBlocksTestimonialsItem single ${isBackend && index === activeIndex ? "bBlocksTestimonialsNowEditing" : ""}`} onClick={() => isBackend && setActiveIndex(index)}>

        <div className="bBlocksTestimonialsTop top">
            <Image attributes={attributes} img={img}>{itemEls.img}</Image>
        </div>

        <div className="bBlocksTestimonialsBody body">
            <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
        </div>

        <div className="bBlocksTestimonialsBottom bottom">
            <div className="bBlocksTestimonialsQuote rightQuote">
                {rightQuote(nameColor, quoteIcon?.size)}
            </div>
            <div className='bBlocksTestimonialsInfo info'>
                {itemEls.name}
                {itemEls.deg}
            </div>
        </div>
    </div>
}
export default ThemeFour;