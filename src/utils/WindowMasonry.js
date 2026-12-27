import { useEffect, useState } from 'react';
import Masonry from 'react-responsive-masonry';

/**
 * Masonry for Posts and Testimonials. The columns go by the width of the window: above 768px desktop, above 576px
 * tablet, else mobile. ResponsiveMasonry of the library goes by the width of its container since 2.9, which gives saved
 * pages fewer columns.
 */
const WindowMasonry = ({ columns, className, children }) => {
	const { desktop = 3, tablet = 2, mobile = 1 } = columns;
	const [width, setWidth] = useState(window.innerWidth);

	useEffect(() => {
		const onResize = () => setWidth(window.innerWidth);
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, []);

	return <div className={className}>
		<Masonry columnsCount={768 < width ? desktop : 576 < width ? tablet : mobile} gutter='10px' style={{ justifyContent: 'flex-start' }}>
			{children}
		</Masonry>
	</div>
}
export default WindowMasonry;
