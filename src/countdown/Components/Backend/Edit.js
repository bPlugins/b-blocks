import { useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import { RichText, useBlockProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import Countdown from '../Common/Countdown';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { destDate } = attributes;

	useEffect(() => {
		'' === destDate && setAttributes({
			destDate: new Date(new Date().setDate(new Date().getDate() + 2))
		});
	}, [destDate]); // Set Initial Date

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} />

			<Countdown attributes={attributes} Box={Box} isBackend={true} custom={{ setAttributes }} />
		</div>
	</>;
};
export default Edit;

const Box = (props) => {
	const { is, boxClass, digit, isLabels, label, onChange } = props;

	return is && <div className={`bBlocksCountdownItem countdownItem ${boxClass}`}>
		<span className='bBlocksCountdownDigit digit'>{digit}</span>
		{isLabels && <RichText className='bBlocksCountdownLabel label' tagName='span' value={label} onChange={val => onChange(val)} placeholder={__('Label', 'b-blocks')} />}
	</div>;
};