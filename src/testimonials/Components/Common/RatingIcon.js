import oldClass from '../../../utils/oldClass';


const RatingIcon = ({ attributes, getStar, rating, starIconColor }) => {
    const { elements } = attributes;
    return elements?.icon && <div className={`bBlocksTestimonialsRating${oldClass('rating')}`}>
        {getStar(rating, starIconColor)}
    </div>
}
export default RatingIcon;