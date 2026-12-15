import { forwardRef } from 'react';

import { btnProps } from '../../utils/config';
import ButtonIcon from './ButtonIcon';

const Button = ({ attributes, isBackend = false, children }, ref) => {
	const { iconPos = 'left' } = attributes;

	return <a ref={ref} {...btnProps(attributes, isBackend)}>
		{'right' !== iconPos && <ButtonIcon attributes={attributes} />}

		{children}

		{'right' === iconPos && <ButtonIcon attributes={attributes} />}
	</a>
}
export default forwardRef(Button);
