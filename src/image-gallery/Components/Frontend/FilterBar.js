// The filter bar: an "All" button (unless turned off) and one button per category; the chosen one is pressed.
const FilterBar = ({ categories, isAll, activeCat, allLabel, bBlocksTexts, onFilter }) => (
	<div className='bBlockImageGalleryFilter' role='group' aria-label={bBlocksTexts.filter || 'Filter images'}>
		{isAll && <button type='button' className={`bBlockImageGalleryFilterBtn${'' === activeCat ? ' bBlockImageGalleryActive' : ''}`} aria-pressed={'' === activeCat} onClick={() => onFilter('')}>{allLabel || bBlocksTexts.all || 'All'}</button>}
		{categories.map(({ slug, label }) => <button key={slug} type='button' className={`bBlockImageGalleryFilterBtn${slug === activeCat ? ' bBlockImageGalleryActive' : ''}`} aria-pressed={slug === activeCat} onClick={() => onFilter(slug)}>{label || slug}</button>)}
	</div>
);
export default FilterBar;
