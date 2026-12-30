import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const SocialShare = ({ attributes, isBackend = false, custom }) => <ul className={prefix}>
	{attributes.socials?.map((item, index) => {
		const { network, isUpIcon, icon, upIcon } = item;

		return <li
			key={index}
			onClick={() => isBackend && custom.setActiveIndex(index)}
			className={`${prefix}Icon ${prefix}Icon-${index}${oldClass(`icon icon-${index}`)} ${isBackend && index === custom.activeIndex ? 'bPlNowEditing' : ''}`}
			data-social={network}>
			{isUpIcon ? <img className={upIcon?.id ? `wp-image-${upIcon?.id}` : null} src={upIcon?.url} alt={upIcon?.alt} /> : icon?.class && <i className={icon?.class}></i>}
		</li>;
	})}
</ul>;
export default SocialShare;