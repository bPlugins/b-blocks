import { useEffect, useRef, useState } from 'react';
import { labels } from '../../../utils/common';

/**
 * The bundled PDF.js viewer (assets/js/pdfjs), loaded by URL in an iframe from this site.
 */
const PdfJsViewer = ({ src, file, title = '', fallback = null }) => {
	const iframeRef = useRef(null);

	const [error, setError] = useState('');
	const [attempt, setAttempt] = useState(0);

	useEffect(() => {
		setError('');
		// An answer for a file the viewer has since left is dropped.
		let live = true;

		// Checked before PDF.js tries it (only this site's files: another host would need CORS). PDF.js 4
		// does not report a failed load to this page.
		try {
			if (new URL(file, window.location.href).origin === window.location.origin) {
				fetch(file, { method: 'HEAD', cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
					if (!live) {
						return;
					}
					if (!res.ok) {
						setError(labels.pdfNotFound);
					} else if ('0' === res.headers.get('Content-Length')) {
						setError(labels.pdfEmpty);
					}
				}).catch(() => { });
			}
		} catch (e) {
			// Not a valid URL; PDF.js reports it.
		}

		// The viewer reports its own load errors; only listen to this block's iframe.
		const onMessage = (event) => {
			if ('PDFP_ERROR' === event.data?.type && event.source === iframeRef.current?.contentWindow) {
				setError(event.data.message || labels.pdfError);
			}
		};
		window.addEventListener('message', onMessage);

		return () => {
			live = false;
			window.removeEventListener('message', onMessage);
		};
	}, [src, attempt]);

	if (error) {
		return <div className='b-blocks-document-embed-error' role='alert'>
			<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
				<circle cx='12' cy='12' r='10' />
				<line x1='12' y1='8' x2='12' y2='12' />
				<line x1='12' y1='16' x2='12.01' y2='16' />
			</svg>

			<p>{error}</p>

			<button type='button' onClick={() => setAttempt(attempt + 1)}>{labels.retry}</button>

			{fallback}
		</div>;
	}

	return <div className='b-blocks-document-embed-frame'>
		<iframe key={attempt} ref={iframeRef} src={src} title={title} allow='fullscreen' allowFullScreen />
	</div>;
};
export default PdfJsViewer;
