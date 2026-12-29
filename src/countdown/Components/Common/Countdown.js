import CountdownBoxes from './CountdownBoxes';
import { prefix } from '../../utils/data';

const Countdown = ({ attributes, Box, isBackend = false, custom = {} }) => {
	const { isResponsive } = attributes;

	return <div className={prefix}>
		<div className={`bBlocksCountdownItems countdownItems ${isResponsive ? `${prefix}Responsive` : ''}`}>
			<CountdownBoxes attributes={attributes} Box={Box} isBackend={isBackend} custom={custom} />
		</div>
	</div>
}
export default Countdown;