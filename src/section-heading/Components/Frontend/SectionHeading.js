import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';

const SectionHeading = ({ attributes }) => {
	const { title, isSep, isDesc, desc } = attributes;

	return <div className={prefix}>
		<h2 className='bBlocksSectionHeadingTitle sectionHeadingTitle' dangerouslySetInnerHTML={{ __html: sanitizeHtml(title) }} />

		{isSep && <span className='bBlocksSectionHeadingSeparator sectionHeadingSeparator'></span>}

		{isDesc && <p className='bBlocksSectionHeadingDescription sectionHeadingDescription' dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}
	</div>;
}
export default SectionHeading;