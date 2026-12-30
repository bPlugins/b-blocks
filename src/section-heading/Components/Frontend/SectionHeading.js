import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import oldClass from '../../../utils/oldClass';

const SectionHeading = ({ attributes }) => {
	const { title, isSep, isDesc, desc } = attributes;

	return <div className={prefix}>
		<h2 className={`bBlocksSectionHeadingTitle${oldClass('sectionHeadingTitle')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(title) }} />

		{isSep && <span className={`bBlocksSectionHeadingSeparator${oldClass('sectionHeadingSeparator')}`}></span>}

		{isDesc && <p className={`bBlocksSectionHeadingDescription${oldClass('sectionHeadingDescription')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}
	</div>;
}
export default SectionHeading;