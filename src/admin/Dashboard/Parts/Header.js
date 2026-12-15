import { NavLink } from 'react-router-dom';
const Header = ({ info, navigation }) => {
	return <div className='bPlDashboardHeader'>
		<div className='pluginInfo'>
			<div className='name'>
				<img src={`${info?.dirUrl}assets/images/b-blocks-logo.png`} alt='bBlocks Logo' />
				<h1> bBlocks </h1>
			</div>

			<div className='version'> v{info?.version} </div>
		</div>

		<div className='navLinks'>
			{navigation.map((item, index) => <NavLink key={index} to={item.href} className={`link ${({ isActive }) => isActive ? 'active' : ''}`}>
				{item.name}
			</NavLink>)}
		</div>
	</div>
};
export default Header;