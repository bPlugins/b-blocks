import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';

const SectionHeading = ({ attributes }) => {
	const { title, isSep, isDesc, desc } = attributes;

	return <div className={prefix}>
		<h2 className='sectionHeadingTitle' dangerouslySetInnerHTML={{ __html: sanitizeHtml(title) }} />

		{isSep && <span className='sectionHeadingSeparator'></span>}

		{isDesc && <p className='sectionHeadingDescription' dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}
	</div>;
}
export default SectionHeading;