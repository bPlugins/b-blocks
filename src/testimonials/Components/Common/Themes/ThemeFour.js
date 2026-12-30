
import Image from '../Image';
import ReviewText from '../ReviewText';
import { rightQuote } from '../../../utils/icons';
import oldClass from '../../../../utils/oldClass';

const ThemeFour = ({ itemEls, item, index, attributes, activeIndex, setActiveIndex, isBackend }) => {
    const { nameColor, quoteIcon } = attributes;
    const { img, reviewText } = item;

    return <div key={index} className={`bBlocksTestimonialsItem${oldClass('single')} ${isBackend && index === activeIndex ? "bBlocksTestimonialsNowEditing" : ""}`} onClick={() => isBackend && setActiveIndex(index)}>

        <div className={`bBlocksTestimonialsTop${oldClass('top')}`}>
            <Image attributes={attributes} img={img}>{itemEls.img}</Image>
        </div>

        <div className={`bBlocksTestimonialsBody${oldClass('body')}`}>
            <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
        </div>

        <div className={`bBlocksTestimonialsBottom${oldClass('bottom')}`}>
            <div className={`bBlocksTestimonialsQuote${oldClass('rightQuote')}`}>
                {rightQuote(nameColor, quoteIcon?.size)}
            </div>
            <div className={`bBlocksTestimonialsInfo${oldClass('info')}`}>
                {itemEls.name}
                {itemEls.deg}
            </div>
        </div>
    </div>
}
export default ThemeFour;