import { useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';

import { tabController, updateAttributes } from '../../../../../bpl-tools/utils/functions';
import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import { withSelect } from '@wordpress/data';

const Edit = props => {
	const { attributes, setAttributes, clientId, isSelected, device } = props;
	const { btnType, btnOne, btnOneLink, btnTwo, btnTwoLink, isSep, sepType, sepText, sepIcon, layout = 'row' } = attributes;

	useEffect(() => tabController(), [isSelected]);

	const updateObj = updateAttributes(attributes, setAttributes);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} device={device} updateObj={updateObj} />

		{/* <div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} />

			<div className={prefix}>
				<div className='bBlocksBtn bBlocksFirstBtn firstBtn'>
					<RichText className={`bBlocksBtnOne btnOne btn-${btnType}`} tagName='a' href={sanitizeURL(btnOneLink)} value={btnOne} onChange={val => setAttributes({ btnOne: val })} placeholder={__('First Button', 'b-blocks')} inlineToolbar />

					{isSep && <div className='bBlocksBtnSeparator btnSeparator'>
						{'text' === sepType ? <span>{sepText}</span> : 'icon' === sepType && sepIcon?.class ? <i className={sepIcon?.class}></i> : ''}
					</div>}
				</div>

				<div className='bBlocksBtn bBlocksSecondBtn secondBtn'>
					<RichText className={`bBlocksBtnTwo btnTwo btn-${btnType}`} tagName='a' href={sanitizeURL(btnTwoLink)} value={btnTwo} onChange={val => setAttributes({ btnTwo: val })} placeholder={__('Second Button', 'b-blocks')} inlineToolbar />
				</div>
			</div>
		</div> */}
		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} />

			<div className={`${prefix} layout-${layout}`}>
				<div className='bBlocksBtn bBlocksFirstBtn firstBtn'>
					<RichText className={`bBlocksBtnOne btnOne btn-${btnType}`} tagName='a' href={sanitizeURL(btnOneLink)} value={btnOne} onChange={val => setAttributes({ btnOne: val })} placeholder={__('First Button', 'b-blocks')} inlineToolbar />
				</div>

				{isSep && <div className='bBlocksBtnSeparator btnSeparator'>
					{'text' === sepType ? <span>{sepText}</span> : 'icon' === sepType && sepIcon?.class ? <i className={sepIcon?.class}></i> : ''}
				</div>}

				<div className='bBlocksBtn bBlocksSecondBtn secondBtn'>
					<RichText className={`bBlocksBtnTwo btnTwo btn-${btnType}`} tagName='a' href={sanitizeURL(btnTwoLink)} value={btnTwo} onChange={val => setAttributes({ btnTwo: val })} placeholder={__('Second Button', 'b-blocks')} inlineToolbar />
				</div>
			</div>
		</div>
	</>;
};
export default withSelect((select) => {
	return {
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop',
	};
})(Edit);