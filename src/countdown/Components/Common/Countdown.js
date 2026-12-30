import CountdownBoxes from './CountdownBoxes';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Countdown = ({ attributes, Box, isBackend = false, custom = {} }) => {
	const { isResponsive } = attributes;

	return <div className={prefix}>
		<div className={`bBlocksCountdownItems${oldClass('countdownItems')} ${isResponsive ? `${prefix}Responsive` : ''}`}>
			<CountdownBoxes attributes={attributes} Box={Box} isBackend={isBackend} custom={custom} />
		</div>
	</div>
}
export default Countdown;