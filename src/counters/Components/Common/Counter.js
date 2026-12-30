import oldClass from '../../../utils/oldClass';

const Counter = ({ attributes, counter, index, itemId = 'counter', labelEl, isBackend = false, custom = {} }) => {
	const { isIcon, iconPosition } = attributes;
	const { icon, number } = counter;
	const { start, end, prefix, suffix } = number;

	const iconEl = icon?.class && <i className={icon.class}></i>;

	return <div onClick={() => isBackend ? custom.setActiveIndex(index) : null} className={`${isBackend && index === custom.activeIndex ? 'bPlNowEditing' : ''}`} id={`${itemId}-${index}`}>
		<div className={`bBlocksCountersItem${oldClass('counter')}`}>
			{isIcon && 'top' === iconPosition && <div className={`bBlocksCountersIcon${oldClass('counterIcon')}`}>{iconEl}</div>}

			<div className={`bBlocksCountersNumber${oldClass('counterNumber')}`}>
				<span className={`bBlocksCountersPrefix${oldClass('prefix')}`}>{prefix}</span>
				<span className={`bBlocksCountersValue${oldClass('number')}`} data-count-start={start} data-count-end={end}>{start}</span>
				<span className={`bBlocksCountersSuffix${oldClass('suffix')}`}>{suffix}</span>
			</div>

			{'label' === iconPosition ? <div className={`bBlocksCountersIconLabel${oldClass('counterIconLabel')}`}>{iconEl}{labelEl}</div> : labelEl}
		</div>
	</div>
}
export default Counter;