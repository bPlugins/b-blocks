import { prefix } from '../../utils/data';

const Mailto = ({ attributes }) => {
	const { receiverMail, btn, icon, iconPosition } = attributes;

	// mailtoui binds only the links that exist when it runs, so this button opens its modal itself unless mailtoui already did
	return <div className={prefix}>
		<a href={`mailto:${receiverMail}`} className='mailtoui mailtoButton' onClick={e => !e.defaultPrevented && window.mailtouiApp?.openModal(e)}>
			{'left' === iconPosition && icon?.class && <><i className={icon?.class}></i> </>}

			<span dangerouslySetInnerHTML={{ __html: btn }} />

			{'right' === iconPosition && icon?.class && <> <i className={icon?.class}></i></>}
		</a>
	</div>;
}
export default Mailto;