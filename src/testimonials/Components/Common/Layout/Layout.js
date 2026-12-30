
import Default from '../Themes/Default';
import ThemeOne from '../Themes/ThemeOne';
import ThemeTwo from '../Themes/ThemeTwo';
import ThemeThree from '../Themes/ThemeThree';
import ThemeFour from '../Themes/ThemeFour';
import ThemeFive from '../Themes/ThemeFive';
import ThemeSix from '../Themes/ThemeSix';
import Slider from './Slider';
import WindowMasonry from '../../../../utils/WindowMasonry';
import oldClass from '../../../../utils/oldClass';

const Layout = ({ itemsEls, ToolbarButton, MediaUpload, MediaUploadCheck, attributes, setActiveIndex, activeIndex, updateItem, isBackend = false, __, RichText }) => {
    const { items, layout, theme, columns } = attributes;
    const { desktop, tablet, mobile } = columns;

    const itemProps = { attributes, setActiveIndex, activeIndex, updateItem, isBackend, __, RichText, MediaUpload, MediaUploadCheck, ToolbarButton }

    const themeSelect = (item, index) => {
        const itemProp = { item, index, itemEls: itemsEls[index], ...itemProps }

        switch (theme) {
            case 'default':
                return <Default {...itemProp} />;
            case 'theme_1':
                return <ThemeOne {...itemProp} />;
            case 'theme_2':
                return <ThemeTwo {...itemProp} />;
            case 'theme_3':
                return <ThemeThree {...itemProp} />;
            case 'theme_4':
                return <ThemeFour {...itemProp} />;
            case 'theme_5':
                return <ThemeFive {...itemProp} />;
            case 'theme_6':
                return <ThemeSix {...itemProp} />;
            default:
                return null;
        }
    }

    return (
        <div className={`bBlocksTestimonialsLayout bBlocksTestimonialsLayout-${layout} bBlocksTestimonialsTheme-${theme}${oldClass(`layoutSection ${layout}-layout ${theme}`)} bBlocksColumns-${desktop} bBlocksColumnsTablet-${tablet} bBlocksColumnsMobile-${mobile}${oldClass(`columns-${desktop} columns-tablet-${tablet} columns-mobile-${mobile}`)}`}>
            {(() => {
                switch (layout) {
                    case 'masonry':
                        return (
                            <WindowMasonry columns={columns}>
                                {items.map((item, index) => {
                                    return themeSelect(item, index);
                                })}
                            </WindowMasonry>
                        );
                    case 'slider':

                        return <Slider attributes={attributes} itemsEls={itemsEls} itemProps={itemProps} />
                    case 'default':
                        return items.map((item, index) => {
                            return themeSelect(item, index);
                        })
                    default:
                        return null;
                }
            })()}
        </div>
    );

}
export default Layout;