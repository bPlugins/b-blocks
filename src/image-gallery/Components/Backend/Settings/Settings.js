import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { BlockControls, InspectorControls } from '@wordpress/block-editor';
import { __experimentalBorderBoxControl as BorderBoxControl, Flex, PanelBody, RangeControl, PanelRow, SelectControl, TabPanel, ToggleControl, __experimentalUnitControl as UnitControl, Notice } from '@wordpress/components';

import { Label, ColorControl, Device, BtnGroup, Typography, MediaEditControl, HelpPanel, Background, BoxControl, ShadowControl as BoxShadowControl } from '../../../../../../bpl-tools/Components';
import { BorderControl, SpaceControl, ShadowControl } from '../../../../../../bpl-tools/Components/Deprecated';
import Advanced from '../../../../../../bpl-tools/Advanced';
import { tabController } from '../../../../../../bpl-tools/utils/functions';

import { pluginSlug } from '../../../../utils/data';
import { aligns, allTabs } from '../../../../utils/options';

import Filter from './General/Filter';
import Images from './General/Images';
import Pagination from './General/Pagination';
import LinkLightbox from './General/LinkLightbox';
import Carousel from './General/Carousel';
import FilterStyle from './Style/FilterStyle';
import LoadMoreStyle from './Style/LoadMoreStyle';
import CarouselStyle from './Style/CarouselStyle';
import LightboxStyle from './Style/LightboxStyle';

const Settings = ({ settings, filterImages, device }) => {
	const { attributes: { images, columns, imgPadding, imgBorder, imgShadow, isCap, isPreview = true, capAlign, capColor, capTitleTypo, capDescTypo, layout = '', gap = {}, imageSize = '', rowHeight = {}, captionSource = '', hoverEffect = '', mosaic = {}, isFilter = false, pagination = {}, linkTo = '', imgStyle = {}, overlayStyle = {}, advanced = {} }, setAttributes } = settings;

	const isSwiper = 'carousel' === layout || 'slider' === layout;
	// Style panels only for parts the gallery shows: the Load more button (a saved Infinite scroll from Pro shows it too), and
	// a lightbox (Link to None or Media file has none, nor has "As before" with Show Caption on and Preview off).
	const isLoadMore = !isSwiper && ('loadMore' === pagination?.type || ('infinite' === pagination?.type));
	const isLightbox = (!['none', 'media'].includes(linkTo) && !('' === linkTo && isCap && !isPreview));

	return <>
		<InspectorControls>
			<HelpPanel slug={pluginSlug} />

			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={allTabs} onSelect={tabController}>{tab => <>
				{'general' === tab.name && <>
					<PanelBody className='bPlPanelBody' title={__('Layouts Settings', 'b-blocks')}>
						<SelectControl className='bPlMB20' __next40pxDefaultSize __nextHasNoMarginBottom label={__('Layout', 'b-blocks')} value={layout} onChange={val => setAttributes({ layout: val })} options={[
							{ label: __('Grid', 'b-blocks'), value: '' },
							{ label: __('Masonry', 'b-blocks'), value: 'masonry' },
							{ label: __('Carousel', 'b-blocks'), value: 'carousel' },
							{ label: __('Slider with thumbnails', 'b-blocks'), value: 'slider' },
							{ label: __('Mosaic', 'b-blocks'), value: 'mosaic' },
						]} />

						{'slider' === layout ? null : <>
							<PanelRow>
								<Label className='bPlMB5'>{'carousel' === layout ? __('Images per view:', 'b-blocks') : __('Columns:', 'b-blocks')}</Label>
								<Device />
							</PanelRow>
							<RangeControl value={columns[device]} onChange={val => { setAttributes({ columns: { ...columns, [device]: val } }) }} min={1} max={9} step={1} />
						</>}

						{'mosaic' === layout && <>
							<UnitControl className='bPlMT10' __next40pxDefaultSize label={<Flex justify='flex-start'>{__('Row Height', 'b-blocks')} <Device /></Flex>} labelPosition='edge' placeholder={'mobile' === device ? '110' : '160'} units={[{ value: 'px', label: 'px', default: 160 }, { value: 'em', label: 'em', default: 10 }, { value: 'vh', label: 'vh', default: 20 }]} value={rowHeight?.[device] || ''} onChange={val => setAttributes({ rowHeight: { ...rowHeight, [device]: val } })} />

							<SelectControl className='bPlMT20' __next40pxDefaultSize __nextHasNoMarginBottom label={__('Tile Pattern', 'b-blocks')} help={__('Tile sizes repeat in this order. An image can have its own size in the Images panel.', 'b-blocks')} value={mosaic?.pattern || ''} onChange={val => setAttributes({ mosaic: { ...mosaic, pattern: val } })} options={[
								{ label: __('Tall and wide', 'b-blocks'), value: '' },
								{ label: __('Featured (one large tile)', 'b-blocks'), value: 'featured' },
								{ label: __('Wide rows', 'b-blocks'), value: 'rows' }
							]} />

							<ToggleControl className='bPlMT20' label={__('Fill gaps', 'b-blocks')} help={__('Resizes some tiles so the grid has no empty cells. The images keep their order.', 'b-blocks')} checked={!!mosaic?.isDense} onChange={val => setAttributes({ mosaic: { ...mosaic, isDense: val } })} __nextHasNoMarginBottom />
						</>}

						<UnitControl className='bPlMT10' __next40pxDefaultSize label={<Flex justify='flex-start'>{__('Gap', 'b-blocks')} <Device /></Flex>} labelPosition='edge' placeholder='10' units={[{ value: 'px', label: 'px', default: 10 }, { value: 'em', label: 'em', default: 1 }, { value: 'rem', label: 'rem', default: 1 }]} value={gap?.[device] || ''} onChange={val => setAttributes({ gap: { ...gap, [device]: val } })} />

						<SelectControl className='bPlMT20' __next40pxDefaultSize __nextHasNoMarginBottom label={__('Image Size', 'b-blocks')} help={__('The lightbox always opens the full image.', 'b-blocks')} value={imageSize} onChange={val => setAttributes({ imageSize: val })} options={[
							{ label: __('Full (original)', 'b-blocks'), value: '' },
							{ label: __('Large', 'b-blocks'), value: 'large' },
							{ label: __('Medium', 'b-blocks'), value: 'medium' },
							{ label: __('Thumbnail', 'b-blocks'), value: 'thumbnail' }
						]} />

						<Notice className='bPlMT20' status='info' isDismissible={false}>
							{__('Layout: Justified and Hexagon are Pro options.', 'b-blocks')}
						</Notice>

					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Caption Settings', 'b-blocks')} initialOpen={false}>
						<ToggleControl label={__('Show Caption', 'b-blocks')} checked={isCap} onChange={val => setAttributes({ isCap: val })} />

						{/* Preview Image? moved to Link & Lightbox. */}
						<SelectControl className='bPlMT20' label={__('Caption Source', 'b-blocks')} value={captionSource} onChange={val => setAttributes({ captionSource: val })} options={[
							{ label: __('Caption and description (as before)', 'b-blocks'), value: '' },
							{ label: __('Title', 'b-blocks'), value: 'title' },
							{ label: __('Caption', 'b-blocks'), value: 'caption' },
							{ label: __('Alt text', 'b-blocks'), value: 'alt' }
						]} help={__('Also the lightbox caption.', 'b-blocks')} __next40pxDefaultSize __nextHasNoMarginBottom />

						<SelectControl className='bPlMT20' label={__('Hover Effect', 'b-blocks')} value={hoverEffect} onChange={val => setAttributes({ hoverEffect: val })} options={[
							{ label: __('Slide-in caption (as before)', 'b-blocks'), value: '' },
							{ label: __('Overlay with caption', 'b-blocks'), value: 'overlay' },
							{ label: __('Zoom', 'b-blocks'), value: 'zoom' },
							{ label: __('Grayscale to colour', 'b-blocks'), value: 'grayscale' },
							{ label: __('None', 'b-blocks'), value: 'none' },
							{ label: __('Caption at bottom (always shown)', 'b-blocks'), value: 'bottom' }
						]} __next40pxDefaultSize __nextHasNoMarginBottom />
					</PanelBody>


					<LinkLightbox {...settings} />


					<Filter {...settings} />

					{/* Per image: categories (with the filter on). */}
					{0 < images.length && <Images {...settings} filterImages={filterImages} />}

					{/* Carousel and Slider show every image (their saved pagination stays, unused). */}
					{('carousel' === layout || 'slider' === layout) ? <Carousel {...settings} /> : <Pagination {...settings} />}
				</>}


				{'style' === tab.name && <>
					<PanelBody className='bPlPanelBody' title={__('Image Settings', 'b-blocks')}>
						<SpaceControl label={__('Padding:', 'b-blocks')} value={imgPadding} onChange={val => setAttributes({ imgPadding: val })} />

						<BorderControl label={__('Border:', 'b-blocks')} value={imgBorder} onChange={val => setAttributes({ imgBorder: val })} />

						<ShadowControl label={__('Shadow:', 'b-blocks')} value={imgShadow} onChange={val => setAttributes({ imgShadow: val })} defaults={{ type: 'text' }} type='text' />

						{/* New (imgStyle): its own corner radius (over the Border control's), the hover and keyboard-focus look, and the
							time of every image change (hover look, Zoom, Grayscale). */}
						<BoxControl className='bPlMT20' label={__('Border Radius', 'b-blocks')} values={imgStyle?.radius} onChange={val => setAttributes({ imgStyle: { ...imgStyle, radius: val } })} />

						<p className='bPlMT20 bPlMB5'><strong>{__('Hover', 'b-blocks')}</strong></p>
						<RangeControl label={__('Opacity', 'b-blocks')} value={imgStyle?.hover?.opacity} onChange={val => setAttributes({ imgStyle: { ...imgStyle, hover: { ...imgStyle?.hover, opacity: val } } })} min={0} max={1} step={0.05} allowReset initialPosition={1} __next40pxDefaultSize __nextHasNoMarginBottom />
						<BorderBoxControl className='bPlMT10' __next40pxDefaultSize label={__('Border', 'b-blocks')} value={imgStyle?.hover?.border} onChange={val => setAttributes({ imgStyle: { ...imgStyle, hover: { ...imgStyle?.hover, border: val } } })} />
						<BoxShadowControl className='bPlMT10' label={__('Shadow', 'b-blocks')} value={imgStyle?.hover?.shadow} onChange={val => setAttributes({ imgStyle: { ...imgStyle, hover: { ...imgStyle?.hover, shadow: val } } })} />
						<RangeControl className='bPlMT20' label={__('Transition (ms)', 'b-blocks')} value={imgStyle?.transition} onChange={val => setAttributes({ imgStyle: { ...imgStyle, transition: val } })} min={0} max={2000} step={50} allowReset initialPosition={300} __next40pxDefaultSize __nextHasNoMarginBottom />
					</PanelBody>


					<PanelBody className='bPlPanelBody' title={__('Caption Settings', 'b-blocks')} initialOpen={false}>
						<PanelRow>
							<Label className=''>{__('Text Align:', 'b-blocks')}</Label>
							<BtnGroup value={capAlign} onChange={val => setAttributes({ capAlign: val })} options={aligns} isIcon={true} />
						</PanelRow>

						<ColorControl label={__('Color:', 'b-blocks')} value={capColor} onChange={val => setAttributes({ capColor: val })} defaultColor='#333' />

						<Typography label={__('Title Typography:', 'b-blocks')} value={capTitleTypo} onChange={val => setAttributes({ capTitleTypo: val })} defaults={{ fontSize: { desktop: 18, tablet: 17, mobile: 16 } }} />

						<Typography label={__('Description Typography:', 'b-blocks')} value={capDescTypo} onChange={val => setAttributes({ capDescTypo: val })} defaults={{ fontSize: { desktop: 18, tablet: 17, mobile: 16 } }} />

						{/* New (overlayStyle): the overlay behind the caption, a colour or a gradient. */}
						<Background className='bPlMT10' label={__('Overlay Background:', 'b-blocks')} value={overlayStyle?.bg} isImage={false} onChange={val => setAttributes({ overlayStyle: { ...overlayStyle, bg: val } })} />
					</PanelBody>

					{isFilter && <FilterStyle {...settings} device={device} />}

					{isLoadMore && <LoadMoreStyle {...settings} device={device} />}

					{isSwiper && <CarouselStyle {...settings} />}

					{isLightbox && <LightboxStyle {...settings} />}
				</>}

				{'advanced' === tab.name && <Advanced advanced={advanced} onChange={val => setAttributes({ advanced: val })} />}

			</>}</TabPanel>
		</InspectorControls>

		{0 < images.length && <BlockControls>
			<MediaEditControl label={__('Edit Gallery', 'b-blocks')} icon='format-gallery' value={images} onChange={val => setAttributes({ images: filterImages(val) })} isMultiple={true} />
		</BlockControls>}
	</>;
};
export default withSelect((select) => {
	return {
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop'
	}
})(Settings);
