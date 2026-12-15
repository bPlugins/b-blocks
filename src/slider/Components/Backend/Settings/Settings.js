import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { AlignmentToolbar, BlockControls, InspectorControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarButton, Dashicon, TabPanel } from '@wordpress/components';

import { HelpPanel } from '../../../../../../bpl-tools/Components';
import { primaryColor, secondaryColor } from '../../../../../../bpl-tools/utils/data';

import { pluginSlug } from '../../../../utils/data';
import { defaultChildPositions } from '../../../utils/data';
import { tabs } from '../../../utils/options';

import Slides from './General/Slides';
import LayoutSettings from './General/LayoutSettings';
import BasicOptions from './Options/BasicOptions';
import Autoplay from './Options/Autoplay';
import FreeMode from './Options/FreeMode';
import Effects from './Options/Effects';
import KeyboardControl from './Options/KeyboardControl';
import Mousewheel from './Options/Mousewheel';
import Pagination from './Options/Pagination';
import Navigation from './Options/Navigation';
import SliderStyle from './Style/SliderStyle';
import OptionsStyle from './Style/OptionsStyle';
import SlideTitle from './Style/SlideTitle';
import SlideDescription from './Style/SlideDescription';
import SlideButton from './Style/SlideButton';

const Settings = ({ attributes, setAttributes, clientId, activeIndex, setActiveIndex, device }) => {
	const { slides = [], isPage, isPrevNext, sliderAlign } = attributes;

	const newSlide = {
		background: { color: '#00000080' },
		border: {},
		position: 'center center',
		childPositions: defaultChildPositions,
		title: `Slide Title ${slides.length + 1}`,
		titleColor: '#fff',
		description: `This content area describes slider ${slides.length + 1} descriptions/details.`,
		descColor: '#fff',
		btnText: `Button ${slides.length + 1}`,
		btnLink: '#',
		btnColors: { color: '#fff', bg: primaryColor },
		btnHovColors: { color: '#fff', bg: secondaryColor }
	}

	const addSlide = () => {
		setAttributes({
			slides: [...slides, newSlide]
		});
		setActiveIndex(slides.length);
	}


	const panelProps = { attributes, setAttributes };

	return <>
		<InspectorControls>
			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={tabs}>{tab => <>
				{'general' === tab.name && <>
					<HelpPanel slug={pluginSlug} docsLink='https://bplugins.com/docs/content-slider-block/guides/general' />

					<Slides {...panelProps} clientId={clientId} activeIndex={activeIndex} setActiveIndex={setActiveIndex} newSlide={newSlide} />

					<LayoutSettings {...panelProps} device={device} />
				</>}


				{'options' === tab.name && <>
					<BasicOptions {...panelProps} />

					<Autoplay {...panelProps} />

					<FreeMode {...panelProps} />

					<Effects {...panelProps} />

					<KeyboardControl {...panelProps} />

					<Mousewheel {...panelProps} />

					<Pagination {...panelProps} />

					<Navigation {...panelProps} />
				</>}


				{'style' === tab.name && <>
					<SliderStyle {...panelProps} />

					{(isPage || isPrevNext) && <OptionsStyle {...panelProps} />}

					<SlideTitle {...panelProps} />

					<SlideDescription {...panelProps} />

					<SlideButton {...panelProps} />
				</>}
			</>}</TabPanel>
		</InspectorControls>


		<BlockControls>
			<ToolbarGroup className='bPlToolbar'>
				<ToolbarButton label={__('Add New Slide', 'b-blocks')} onClick={addSlide} ><Dashicon icon='plus' /></ToolbarButton>
			</ToolbarGroup>

			<AlignmentToolbar value={sliderAlign} onChange={val => setAttributes({ sliderAlign: val })} describedBy={__('Slider Alignment', 'b-blocks')} alignmentControls={[
				{ title: __('Slider in left', 'b-blocks'), align: 'left', icon: 'align-left' },
				{ title: __('Slider in center', 'b-blocks'), align: 'center', icon: 'align-center' },
				{ title: __('Slider in right', 'b-blocks'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>

	</>;
};
export default withSelect((select) => {
	const { getDeviceType } = select('core/editor');

	return {
		device: getDeviceType()?.toLowerCase()
	}
})(Settings);
