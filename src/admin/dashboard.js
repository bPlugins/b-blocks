import { createRoot } from 'react-dom/client';

// import './dashboard.scss';
import Dashboard from './Dashboard/Dashboard';
import { dashboardInfo } from './Dashboard/utils/data';

import './style.scss';

const mount = (id, render) => {
	const el = document.getElementById(id);

	if (!el) {
		return;
	}

	let info = {};
	try {
		const raw = el.dataset.info;
		if (raw && raw !== 'undefined' && raw !== '') {
			info = JSON.parse(raw);
		}
	} catch (e) {
		// eslint-disable-next-line no-console
		console.error(e);
	}

	createRoot(el).render(render(info));

	el.removeAttribute('data-info');
};

document.addEventListener('DOMContentLoaded', () => {
	mount('bBlocksDashboard', info => <Dashboard {...dashboardInfo(info)} />);
});
