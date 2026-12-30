import { useId, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';

import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import oldClass from '../../../utils/oldClass';

const Mailto = ({ attributes }) => {
	const { receiverMail, btn, icon, iconPosition } = attributes;
	const dialogRef = useRef(null);
	const buttonRef = useRef(null);
	const addressRef = useRef(null);
	const [copied, setCopied] = useState(false);
	const titleId = `bBlocksMailtoTitle-${useId().replace(/:/g, '')}`;

	const to = encodeURIComponent(receiverMail || '');
	const clients = [
		{ label: __('Gmail in browser', 'b-blocks'), href: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`, newTab: true },
		{ label: __('Outlook in browser', 'b-blocks'), href: `https://outlook.office.com/mail/deeplink/compose?to=${to}`, newTab: true },
		{ label: __('Yahoo in browser', 'b-blocks'), href: `https://compose.mail.yahoo.com/?to=${to}`, newTab: true },
		{ label: __('Default email app', 'b-blocks'), href: `mailto:${receiverMail || ''}`, newTab: false }
	];

	// On phones the link opens the phone's own mail app directly, as before (the chooser only helps on computers).
	const onOpen = (e) => {
		if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent) || !dialogRef.current?.showModal) return;
		e.preventDefault();
		setCopied(false);
		dialogRef.current.showModal();
		dialogRef.current.querySelector('.bBlocksMailtoClient')?.focus();
	};

	const onCopy = () => {
		const done = () => {
			setCopied(true);
			setTimeout(() => setCopied(false), 1500);
		};
		// The clipboard API needs https (or localhost); elsewhere the address is selected and copied the old way.
		if (navigator.clipboard?.writeText && window.isSecureContext) {
			navigator.clipboard.writeText(receiverMail).then(done, () => {});
			return;
		}
		const range = document.createRange();
		range.selectNodeContents(addressRef.current);
		const selection = window.getSelection();
		selection.removeAllRanges();
		selection.addRange(range);
		if (document.execCommand('copy')) done();
	};

	return <div className={prefix}>
		<a ref={buttonRef} href={`mailto:${receiverMail}`} className={`bBlocksMailtoButton${oldClass('mailtoui')}${oldClass('mailtoButton')}`} onClick={onOpen}>
			{'left' === iconPosition && icon?.class && <><i className={icon?.class}></i> </>}

			<span dangerouslySetInnerHTML={{ __html: sanitizeHtml(btn) }} />

			{'right' === iconPosition && icon?.class && <> <i className={icon?.class}></i></>}
		</a>

		{/* The email chooser: a native modal dialog (Esc, focus kept inside, the page behind out of reach). A click
		    on the dimmed backdrop lands on the dialog itself and closes it. */}
		<dialog ref={dialogRef} className={`bBlocksMailtoModal${oldClass('mailtoui-modal')}`} aria-labelledby={titleId} onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()} onClose={() => buttonRef.current?.focus()}>
			<div className={`bBlocksMailtoModalContent${oldClass('mailtoui-modal-content')}`}>
				<div className={`bBlocksMailtoModalHead${oldClass('mailtoui-modal-head')}`}>
					<h2 id={titleId} className={`bBlocksMailtoModalTitle${oldClass('mailtoui-modal-title')}`}>{__('Compose new email with', 'b-blocks')}</h2>
					<button type='button' className={`bBlocksMailtoModalClose${oldClass('mailtoui-modal-close')}`} aria-label={__('Close', 'b-blocks')} onClick={() => dialogRef.current.close()}>&times;</button>
				</div>

				<div className={`bBlocksMailtoModalBody${oldClass('mailtoui-modal-body')}`}>
					<div className={`bBlocksMailtoClients${oldClass('mailtoui-clients')}`}>
						{clients.map(({ label, href, newTab }) => <a key={href} className={`bBlocksMailtoClient${oldClass('mailtoui-button')}`} href={href} target={newTab ? '_blank' : '_self'} rel={newTab ? 'noopener noreferrer' : undefined} onClick={() => dialogRef.current.close()}>
							<span className={`bBlocksMailtoClientContent${oldClass('mailtoui-button-content')}`}>
								<span className={`bBlocksMailtoIcon${oldClass('mailtoui-button-icon')}`} aria-hidden='true'>
									{newTab ? <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><rect x='3' y='5' width='18' height='14' rx='2' /><path d='m3 7 9 6 9-6' /></svg>
										: <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><rect x='3' y='4' width='18' height='12' rx='2' /><path d='M8 20h8M12 16v4' /></svg>}
								</span>
								<span className={`bBlocksMailtoText${oldClass('mailtoui-button-text')}`}>{label}</span>
							</span>
						</a>)}
					</div>

					{receiverMail && <div className={`bBlocksMailtoCopy${oldClass('mailtoui-copy')}`}>
						<button type='button' className={`bBlocksMailtoCopyButton${oldClass('mailtoui-button-copy')}${copied ? ` bBlocksMailtoCopied${oldClass('mailtoui-button-copy-clicked')}` : ''}`} onClick={onCopy}>
							{!copied && <span className={`bBlocksMailtoIcon${oldClass('mailtoui-button-icon')}`} aria-hidden='true'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><rect x='9' y='9' width='12' height='12' rx='2' /><path d='M5 15V5a2 2 0 0 1 2-2h10' /></svg></span>}
							<span className={`bBlocksMailtoText${oldClass('mailtoui-button-text')}`} aria-live='polite'>{copied ? __('Copied!', 'b-blocks') : __('Copy', 'b-blocks')}</span>
						</button>
						<div ref={addressRef} className={`bBlocksMailtoAddress${oldClass('mailtoui-email-address')}`}>{receiverMail}</div>
					</div>}
				</div>
			</div>
		</dialog>
	</div>;
}
export default Mailto;
