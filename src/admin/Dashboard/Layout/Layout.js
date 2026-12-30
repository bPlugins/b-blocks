import { useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import { Outlet, Link, useLocation } from 'react-router-dom';

import Header from '../../../../../bpl-tools/Admin/Header';

const navigation = [
	{ name: __('Welcome', 'b-blocks'), href: '/welcome' },
	{ name: __('Blocks', 'b-blocks'), href: '/blocks' },
	{ name: __('Cursor and Click Effects', 'b-blocks'), href: '/cursor' },
	{ name: __('Settings', 'b-blocks'), href: '/settings' },
	{ name: __('Pricing', 'b-blocks'), href: '/pricing' },
	{ name: __('Feature Comparison', 'b-blocks'), href: "/feature-comparison" }
];

const Layout = (props) => {

	const location = useLocation();

	useEffect(() => {
		const onSubmissions = '/entries' === location.pathname || location.pathname.startsWith('/entries/');
		document.querySelectorAll('#toplevel_page_b-blocks .wp-submenu a').forEach((a) => {
			const href = a.getAttribute('href') || '';
			const isSubmissions = href.endsWith('#/entries');
			if (!isSubmissions && 'admin.php?page=b-blocks' !== href) return;
			const active = isSubmissions ? onSubmissions : !onSubmissions;
			a.classList.toggle('current', active);
			a.parentElement.classList.toggle('current', active);
			if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
		});
	}, [location.pathname]);

	return (
		<div className="bPlDashboard bPlDashboardV4">
			<Header {...props}>
				<nav className="bPlDashboardNav">
					{navigation
						?.map((item, index) => (
							<Link
								key={index}
								to={item.href}
								className={`navLink ${location.pathname === item.href || location.pathname.startsWith(`${item.href}/`) ? "active" : ""
									}`}
							>
								{item.name}
							</Link>
						))}
				</nav>
			</Header>

			<main className="bPlDashboardMain">
				<Outlet />
			</main>
		</div>
	);
};
export default Layout;