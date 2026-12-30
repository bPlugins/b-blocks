import { sanitizeHTML } from '../../../../../bpl-tools/utils/common';

import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const AlertBox = ({ attributes, alertEl = null }) => {
	const { message, icon, isDismiss } = attributes;

	return <div className={prefix}>
		<div className={`bBlocksAlertBox${oldClass('alert')}`}>
			{icon?.class && <i className={`bBlocksAlertIcon${oldClass('alertIcon')} ${icon?.class}`}></i>}

			{message && <span className={`bBlocksAlertMessage${oldClass('alertMessage')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(message) }} />}

			{isDismiss && <i className={`bBlocksAlertClose${oldClass('alertClose')} fa fa-times-circle`} onClick={() => {
				if (alertEl) {
					alertEl.classList.add('bBlocksAlertHidden');

					setTimeout(() => {
						alertEl.style.display = 'none';
					}, 400);
				}
			}}></i>}
		</div>
	</div>
}
export default AlertBox;