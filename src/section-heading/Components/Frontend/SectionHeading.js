import { prefix } from '../../utils/data';

const SectionHeading = ({ attributes }) => {
	const { title, isSep, isDesc, desc } = attributes;

	return <div className={prefix}>
		<h2 className='sectionHeadingTitle' dangerouslySetInnerHTML={{ __html: title }} />

		{isSep && <span className='sectionHeadingSeparator'></span>}

		{isDesc && <p className='sectionHeadingDescription' dangerouslySetInnerHTML={{ __html: desc }} />}
	</div>;
}
export default SectionHeading;