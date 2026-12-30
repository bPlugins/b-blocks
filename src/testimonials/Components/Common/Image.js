import oldClass from '../../../utils/oldClass';


const Image = ({ attributes, children, img }) => {
    const { elements } = attributes;

    return elements?.img && <div className={`bBlocksTestimonialsAuthorImg${oldClass('authorImg')}`}>
        <div className={`bBlocksTestimonialsImg${oldClass('img')}`}>
            <img src={img?.url} alt={img?.title} />
            {children}
        </div>
    </div>
}
export default Image;