import { RichText, useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { useEffect, useRef } from 'react';

import Button from '../Common/Button';
import Style from '../Common/Style';
import Settings from './Settings/Settings';

const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { text, animationType, animationDuration } = attributes;

	const buttonEl = useRef(null);

	useEffect(() => {
		const btnClassList = buttonEl.current?.classList;
		// Editor preview of the entrance effect (front end: assets/js/bblocks-reveal.js).
		buttonEl.current.style.transitionDuration = `${(Number(animationDuration) || 0.4) * 1000}ms`;

		btnClassList.remove('aos-init');
		btnClassList.remove('aos-animate');

		setTimeout(() => {
			btnClassList.add('aos-init');
			btnClassList.add('aos-animate');
		}, 500);
	}, [animationType, animationDuration]);

	return <>
		<Settings {...{ attributes, setAttributes }} />

		<div {...useBlockProps()}>
			<Style {...{ attributes, id: `block-${clientId}` }} />

			<Button {...{ attributes, ref: buttonEl, isBackend: true }}>
				<RichText className='bBlocksBtnText btnText' tagName='span' value={text} onChange={val => setAttributes({ text: val })} placeholder={__('Button Text', 'b-blocks')} />
			</Button>
		</div>
	</>;
};
export default Edit;
