import { useState } from 'react';

// Filter: the categories of the filter bar, the category shown, and the images of that category (no effects; a filter
// click is handled in useFilterAndMore).
const useFilter = ({ images, isFilter, galleryCategories, filterOptions }) => {
	// Filter bar: shown with Filter on and at least one category. '' = All.
	// A category needs a text slug (a hand-made one without it, or with a number, gets no button).
	const categories = (isFilter && Array.isArray(galleryCategories)) ? galleryCategories.filter(cat => 'string' === typeof cat?.slug && cat.slug) : [];
	const isAll = false !== filterOptions?.isAll;
	const startCat = categories.some(cat => cat.slug === filterOptions?.defaultCat) ? filterOptions?.defaultCat : (isAll ? '' : (categories[0]?.slug || ''));
	// The visitor's choice; it counts only while the settings that set the first category stay the same (editor).
	const [chosen, setChosen] = useState(null);
	const activeCat = (chosen && chosen.start === startCat && (categories.some(cat => cat.slug === chosen.slug) || ('' === chosen.slug && isAll))) ? chosen.slug : startCat;
	// Images of the chosen category, with their place in `images` (their key, and the index the editor controls use).
	const visible = images.map((image, index) => ({ image, index })).filter(({ image }) => !activeCat || (Array.isArray(image?.categories) && image.categories.includes(activeCat)));

	return { categories, isAll, startCat, activeCat, visible, setChosen };
};
export default useFilter;
