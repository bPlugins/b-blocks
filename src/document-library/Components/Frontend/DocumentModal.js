import { useRef } from 'react';
import { labels, useDialog } from '../../utils/common';

import { closeIcon } from '../../utils/icons';
import DocumentEmbed from './DocumentEmbed';

const DocumentModal = ({ doc, assetsUrl = '', onClose }) => {

	const dialogRef = useRef(null);
	const closeRef = useRef(null);

	const focusEdge = useDialog({ dialogRef, closeRef, onClose });

	return <div className='b-blocks-document-library-modal-overlay' onClick={(e) => e.target === e.currentTarget && onClose()}>
		<span tabIndex={0} onFocus={() => focusEdge(true)} />

		<div ref={dialogRef} className='b-blocks-document-library-modal' role='dialog' aria-modal='true' aria-label={doc.title}>
			<div className='b-blocks-document-library-modal-head'>
				<h3>{doc.title}</h3>

				<button ref={closeRef} type='button' className='b-blocks-document-library-modal-close' onClick={onClose} aria-label={labels.close}>{closeIcon}</button>
			</div>

			<div className='b-blocks-document-library-modal-body'>
				{'audio' === doc.kind ?
					<audio className='b-blocks-document-library-audio' controls src={doc.url} /> :
					<div className='wp-block-b-blocks-document-embed'>
						<DocumentEmbed
							attributes={{
								document: { url: doc.url, name: doc.title, mime: doc.mime || '' },
								viewer: { engine: doc.isLocal ? 'custom' : 'default', readerMode: true },
								performance: { gviewFallback: true }
							}}
							assetsUrl={assetsUrl}
						/>
					</div>}
			</div>
		</div>

		<span tabIndex={0} onFocus={() => focusEdge(false)} />
	</div>;
};
export default DocumentModal;
