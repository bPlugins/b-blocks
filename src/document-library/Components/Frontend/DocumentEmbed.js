import { useEffect, useState } from 'react';
import { cloudLinks, isLocalUrl, labels } from '../../utils/common';

import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import IframeViewer from './Viewers/IframeViewer';
import PdfJsViewer from './Viewers/PdfJsViewer';

const officeExts = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp'];

// A site the online viewers cannot reach: localhost, a private network address, or a
// development domain (.local, .test, .localhost). The host never changes, so this is worked out once.
const host = window.location.hostname;
const isPrivateSite = 'localhost' === host || '[::1]' === host || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) || /\.(local|test|localhost|invalid|example)$/.test(host);

/**
 * The document viewer of the Document Library's "View" modal.
 *
 * Engines: "default" (Office Online for Office files, Google Docs Viewer for the rest) and "custom"
 * (bundled PDF.js, PDF only). PDF.js only opens files from this site. Google Drive and Box links always use their own previewer; Dropbox
 * links are turned into direct file links.
 */
const DocumentEmbed = ({ attributes, assetsUrl = '' }) => {
	const { document = {}, viewer = {}, performance = {} } = attributes;
	const { name = '', mime = '' } = document;
	// render.php checks the URL for the page; check here too.
	const url = (document.url && sanitizeURL(document.url)) || '';
	const { engine = 'default' } = viewer;
	const { gviewFallback = true } = performance;

	const [gviewFailed, setGviewFailed] = useState(false);

	useEffect(() => {
		setGviewFailed(false);
	}, [url, engine]);

	const fileUrl = url.includes('dropbox.com') ? url.replace('www.dropbox.com', 'dl.dropboxusercontent.com') : url;
	const path = fileUrl.split(/[?#]/)[0];
	const ext = path.includes('.') ? path.slice(path.lastIndexOf('.') + 1).toLowerCase() : '';
	const box = url.match(/^https?:\/\/((?:[a-z0-9-]+\.)*box\.com)\/(?:embed\/|embed_widget\/)?s\/([a-z0-9]+)/i);
	const isDrive = cloudLinks.googleDrive.test(url);
	const isPdf = ('pdf' === ext || 'application/pdf' === mime) && !box && !isDrive;
	const title = name || labels.documentViewer;

	// PDF.js refuses a file from another site ("file origin does not match"), so those PDFs
	// keep the Google viewer.
	const isLocal = isLocalUrl(fileUrl);

	// Reader mode belongs to Custom PDF for a PDF from this site.
	const readerMode = isPdf && 'custom' === engine && isLocal && viewer.readerMode;

	// The PDF.js viewer reads these query args (assets/js/pdfjs/web/custom.js).
	const pdfJsUrl = `${assetsUrl}js/pdfjs/web/viewer.html?file=${encodeURIComponent(fileUrl)}&toolbar_theme=dark` + (readerMode ? '&raw=1' : '');

	const fallbackLink = '' !== fileUrl && <a href={fileUrl} target='_blank' rel='noopener noreferrer'>{labels.openDocument}</a>;

	let preview;
	if (gviewFailed) {
		preview = <div className='b-blocks-document-embed-unavailable'>
			<p>{labels.previewUnavailable}</p>
			{fallbackLink}
		</div>;
	} else if (box) {
		preview = <IframeViewer src={`https://${box[1]}/embed/s/${box[2]}?showParentPath=false&showItemFeedActions=false`} title={title} />;
	} else if (isDrive) {
		// Drive files end in /view, Docs, Sheets and Slides in /edit (which Google will not frame): both become /preview.
		preview = <IframeViewer src={url.replace(/\/(view|edit)([?#].*)?$/, '/preview')} title={title} />;
	} else if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
		preview = <img className='b-blocks-document-embed-image' src={fileUrl} alt={name} />;
	} else if (['mp4', 'webm', 'ogg'].includes(ext)) {
		preview = <video className='b-blocks-document-embed-video' src={fileUrl} controls />;
	} else if (isPdf && isLocal && ('custom' === engine || 'default' === engine)) {
		// A PDF from this site: the built-in viewer draws it in the visitor's browser. Google's
		// viewer would have to fetch it from the internet, which fails on a local or private site.
		preview = <PdfJsViewer src={pdfJsUrl} file={fileUrl} title={title} fallback={fallbackLink} />;
	} else if (isLocal && isPrivateSite) {
		// Word, Excel, PowerPoint and the rest only render in Google's or Microsoft's viewer, which
		// cannot reach a site that is not on the public internet.
		preview = <div className='b-blocks-document-embed-unavailable'>
			<p>{labels.privateSite}</p>
			{fallbackLink}
		</div>;
	} else {
		const frameUrl = officeExts.includes(ext) ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}` : `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(fileUrl)}`;

		preview = <IframeViewer src={frameUrl} title={title} onError={gviewFallback ? () => setGviewFailed(true) : undefined} />;
	}

	return <div className='b-blocks-document-embed'>
		<div className='b-blocks-document-embed-preview'>
			{preview}
		</div>
	</div>;
};
export default DocumentEmbed;
