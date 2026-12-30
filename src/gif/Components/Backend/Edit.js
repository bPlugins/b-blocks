import { __ } from '@wordpress/i18n';
import { useEffect, useRef, useState } from 'react';
import { useBlockProps, InspectorControls, AlignmentToolbar, BlockControls } from '@wordpress/block-editor';
import { PanelBody, __experimentalUnitControl as UnitControl, Button, TextControl, Notice } from '@wordpress/components';

import { HelpPanel } from '../../../../../bpl-tools/Components';
import { pxUnit, perUnit, emUnit } from '../../../../../bpl-tools/utils/options';

import { pluginSlug, gifDocs, apiSettingsPage } from '../../../utils/data';
import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Edit = props => {
	const { attributes: { gif, gifAlign, gifWidth }, setAttributes, clientId } = props;

	useEffect(() => { clientId && !props.attributes.cId && setAttributes({ cId: clientId.substring(0, 10) }); }, [clientId]); // Set cId once: writing it on every load marked the post as changed

	const blockRef = useRef(null);

	const [search, setSearch] = useState('');
	const [gifData, setGifData] = useState([]);

	const id = `block-${clientId}`;

	// The administrator's own GIPHY key (Settings → Integration). Without one the picker shows how to add it.
	const giphyKey = window.bBlocksGlobal?.giphyKey || '';

	// Trending GIFs, or the search results once something is typed. One effect, called on every render.
	useEffect(() => {
		if (!giphyKey) return;

		const url = search ? `https://api.giphy.com/v1/gifs/search?api_key=${giphyKey}&limit=25&q=${encodeURIComponent(search)}` : `https://api.giphy.com/v1/gifs/trending?api_key=${giphyKey}&limit=25`;

		fetch(url).then(res => res.json()).then(data => {
			setGifData(data.data || []);
		}).catch(err => alert(err.message));
	}, [search]);

	// Both elements are looked up by id rather than held in a ref, so either
	// can be missing — mid-render, or once the canvas has been rebuilt.
	const togglePopup = (open) => {
		const doc = blockRef.current?.ownerDocument;
		if (!doc) return;

		const thisBlock = doc.getElementById(id);
		const modal = doc.getElementById(`gifModal-${clientId}`);
		if (!thisBlock || !modal) return;

		thisBlock.style.minHeight = open ? '720px' : 'auto';
		modal.style.display = open ? 'block' : 'none';
	}

	const setPopup = () => togglePopup(true);
	const removePopup = () => togglePopup(false);

	// Close modal when clicking outside of it
	useEffect(() => {
		// The editor renders the canvas in an iframe, and that iframe can be
		// torn down before this effect cleans up — switching device preview
		// does it. A detached document's `defaultView` is null, so the window
		// is captured here instead of read again on the way out.
		const doc = blockRef.current?.ownerDocument;
		const view = doc?.defaultView;
		if (!view) return undefined;

		const onClick = e => {
			const thisBlock = doc.getElementById(id);
			const modal = doc.getElementById(`gifModal-${clientId}`);
			if (thisBlock && modal && e.target === modal) {
				thisBlock.style.minHeight = 'auto';
				modal.style.display = 'none';
			}
		};

		view.addEventListener('click', onClick);
		return () => view.removeEventListener('click', onClick);
	}, [id, clientId]);

	return <>
		<InspectorControls>
			<HelpPanel slug={pluginSlug} docsLink={gifDocs} />


			<PanelBody className='bPlPanelBody' title={__('Gif Settings', 'b-blocks')}>
				<UnitControl label={__('Width:', 'b-blocks')} labelPosition='left' value={gifWidth} onChange={val => setAttributes({ gifWidth: val })} units={[pxUnit(), perUnit(), emUnit()]} />
				<small>{__('Keep width 0, to auto width.', 'b-blocks')}</small>
			</PanelBody>
		</InspectorControls>


		<BlockControls>
			<AlignmentToolbar value={gifAlign} onChange={val => setAttributes({ gifAlign: val })} describedBy={__('GIF Alignment', 'b-blocks')} alignmentControls={[
				{ title: __('GIF in left', 'b-blocks'), align: 'left', icon: 'align-left' },
				{ title: __('GIF in center', 'b-blocks'), align: 'center', icon: 'align-center' },
				{ title: __('GIF in right', 'b-blocks'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>


		<div {...useBlockProps({ ref: blockRef })}>
			<style dangerouslySetInnerHTML={{
				__html: `
				#${id} .${prefix}{
					text-align: ${sanitizeCSSValue(gifAlign)};
				}
				#${id} .${prefix} figure{
					width: ${sanitizeCSSValue('0px' === gifWidth || '0%' === gifWidth || '0em' === gifWidth ? 'auto' : gifWidth)};
				}
			`.replace(/\s+/g, ' ')
			}} />

			<div className={prefix}>
				<figure className='bPlEditImageHolder'>
					{gif && <img src={gif?.images?.original?.url} alt={gif?.title} />}

					<div className='mediaControl'>
						{!gif ?
							<div className='btnControl'>
								<Button icon='upload' onClick={setPopup}>{__('Insert GIF', 'b-blocks')}</Button>
							</div> :
							<div className='btnControl'>
								<Button icon='controls-repeat' onClick={setPopup}>{__('Replace', 'b-blocks')}</Button>
								<Button icon='exit' onClick={() => setAttributes({ gif: null })} className='btnRed'>{__('Remove', 'b-blocks')}</Button>
							</div>}
					</div>
				</figure>

				<div className='gifModal' id={`gifModal-${clientId}`}>
					<div className='gifModalContent'>
						<span className='close' onClick={removePopup}>&times;</span>

						<div className='gifModalHeader'>
							<label htmlFor={`gifSrcBox-${clientId}`}>{__('Search Gif:', 'b-blocks')}</label>

							<TextControl className='gifSearchField' value={search} id={`gifSrcBox-${clientId}`} onChange={val => setSearch(val)} placeholder={__('Search gif here', 'b-blocks')} />
						</div>

						<div className='gifModalBody'>
							{!giphyKey && <Notice status='warning' isDismissible={false}>
								{__('Add your GIPHY API key in ', 'b-blocks')}
								<a href={apiSettingsPage} target='_blank' rel='noopener noreferrer'>{__('Dashboard → Settings → API Integrations', 'b-blocks')}</a>
								{__(' to search GIFs.', 'b-blocks')}
							</Notice>}

							<div className='gifData'>
								{0 !== gifData.length && gifData.map(gif => <figure key={gif.id} onClick={() => {
									setAttributes({ gif, gifWidth: `${parseInt(gif.images.original.width)}px` });
									removePopup();
								}}>
									<img src={gif.images.downsized.url} alt={gif.title} />
									<figcaption>{gif.title}</figcaption>
								</figure>)}
							</div>
						</div> {/* Modal Body */}
					</div> {/* Modal Content */}
				</div> {/* Modal */}
			</div>
		</div>
	</>;
};
export default Edit;