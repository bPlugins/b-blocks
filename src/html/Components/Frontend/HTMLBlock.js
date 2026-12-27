import { sanitizeHtml } from '../../../utils/sanitizeHtml';

// render.php (Sanitize::userHtml) already took scripts and event attributes out of `htmlCode`; this cleans it again
// where it goes into the page.
const HTMLBlock = ({ attributes }) => {
	const { htmlCode } = attributes;
	return <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(htmlCode, { isHtmlBlock: true }) }}></div>;
}
export default HTMLBlock;
