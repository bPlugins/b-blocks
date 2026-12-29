const Counter = ({ attributes, counter, index, itemId = 'counter', labelEl, isBackend = false, custom = {} }) => {
	const { isIcon, iconPosition } = attributes;
	const { icon, number } = counter;
	const { start, end, prefix, suffix } = number;

	const iconEl = icon?.class && <i className={icon.class}></i>;

	return <div onClick={() => isBackend ? custom.setActiveIndex(index) : null} className={`${isBackend && index === custom.activeIndex ? 'bPlNowEditing' : ''}`} id={`${itemId}-${index}`}>
		<div className='bBlocksCountersItem counter'>
			{isIcon && 'top' === iconPosition && <div className='bBlocksCountersIcon counterIcon'>{iconEl}</div>}

			<div className='bBlocksCountersNumber counterNumber'>
				<span className='bBlocksCountersPrefix prefix'>{prefix}</span>
				<span className='bBlocksCountersValue number' data-count-start={start} data-count-end={end}>{start}</span>
				<span className='bBlocksCountersSuffix suffix'>{suffix}</span>
			</div>

			{'label' === iconPosition ? <div className='bBlocksCountersIconLabel counterIconLabel'>{iconEl}{labelEl}</div> : labelEl}
		</div>
	</div>
}
export default Counter;