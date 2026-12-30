import { RichText, useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

import { MediaPlaceholder } from '../../../../../bpl-tools/Components';

import { withSelect } from '@wordpress/data';
import { ImageCompare } from '../Common/ImageCompare';
import Style from '../Common/Style';
import Settings from './Settings/Settings';
import oldClass from '../../../utils/oldClass';

const Edit = props => {
	const { attributes, setAttributes, clientId, device } = props;

	const { beforeImg, afterImg, isLabel, beforeLabel, afterLabel, isCap, cap, orientation } = attributes;
	const { url: bImgURL, alt: bImgAlt, title: bImgTitle } = beforeImg || {};
	const { url: aImgURL, alt: aImgAlt, title: aImgTitle } = afterImg || {};

	const beforeLabelEl = isLabel && <RichText className={`b-blocks-label b-blocks-before-label b-blocks-${orientation} ${orientation === "horizontal" ? `b-blocks-label-bottom${oldClass('bottom')}` : `b-blocks-label-center${oldClass('center')}`}`} tagName='div' value={beforeLabel} onChange={val => setAttributes({ beforeLabel: val })} placeholder={__('Before image label', 'b-blocks')} inlineToolbar />

	const afterLabelEl = isLabel && <RichText className={`b-blocks-label b-blocks-after-label b-blocks-${orientation} ${orientation === "horizontal" ? `b-blocks-label-bottom${oldClass('bottom')}` : `b-blocks-label-center${oldClass('center')}`}`} tagName='div' value={afterLabel} onChange={val => setAttributes({ afterLabel: val })} placeholder={__('After image label', 'b-blocks')} inlineToolbar />

	const captionEl = isCap && <RichText className='b-blocks-caption' tagName='div' value={cap} onChange={val => setAttributes({ cap: val })} placeholder={__('Caption of the image comparison', 'b-blocks')} inlineToolbar />

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...useBlockProps({ draggable: false })}>
			<Style attributes={attributes} id={`block-${clientId}`} />
			{(bImgURL && aImgURL) ?
				<ImageCompare {...{ afterLabelEl, beforeLabelEl, captionEl }} attributes={attributes} isBackend={true} backDevice={device} />
				:
				<div className='imgPlaceholder'>
					<div className='beforeImg'>
						{bImgURL ? <img src={bImgURL} alt={bImgAlt || bImgTitle} /> :
							<MediaPlaceholder label={__('Before Image:', 'b-blocks')} value={beforeImg} onChange={({ id, url, alt, title, caption }) => setAttributes({ beforeImg: { id, url, alt, title, caption } })} />
						}
					</div>

					<div className='afterImg'>
						{aImgURL ?
							<img src={aImgURL} alt={aImgAlt || aImgTitle} /> :
							<MediaPlaceholder label={__('After Image:', 'b-blocks')} value={afterImg} onChange={({ id, url, alt, title, caption }) => setAttributes({ afterImg: { id, url, alt, title, caption } })} />
						}
					</div>
				</div>}
		</div>
	</>;
};

export default withSelect((select) => {
	return {
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop',
	};
})(Edit);